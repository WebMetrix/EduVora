-- =========================================================================================
-- Author:      Indrasish Biswas
-- Create Date: 23-12-2026
-- Description: Razorpay payment initiation (@ActionType=1) and completion/failure sync
--              (@ActionType=2) with 2-level referral commission distribution via
--              Tb_CommissionRuleMaster & Tb_UserRelationship.
-- =========================================================================================
CREATE OR ALTER PROCEDURE [dbo].[EV_ProcessRazorpayPayment]
    @ActionType      INT,                     -- 1 = INITIATE, 2 = VERIFY / WEBHOOK / SYNC
    @UUID            VARCHAR(36),             -- Buyer UUID
    @PackageId       INT = NULL,              -- Package being purchased
    @Amount          DECIMAL(18,2) = NULL,    -- Total price paid
    @OrderNumber     VARCHAR(50) = NULL,      -- Internal OrderNumber
    @GatewayOrderId  VARCHAR(100) = NULL,     -- Razorpay payment_id (pay_...) or order_id (order_...)
    @PaymentStatus   VARCHAR(50) = NULL,      -- 'SUCCESS' or 'FAILED'
    @PaymentMethod   VARCHAR(50) = NULL,      -- UPI, CARD, NETBANKING, WALLET, EMI
    @GatewayResponse NVARCHAR(MAX) = NULL     -- Raw gateway JSON payload
AS
BEGIN
    SET NOCOUNT ON;

    -- =====================================================================================
    -- ACTION TYPE 1: INITIATE ORDER & PAYMENT RECORDS
    -- =====================================================================================
    IF @ActionType = 1
    BEGIN
        DECLARE @NewOrderNumber VARCHAR(50) = 'ORD-' + FORMAT(GETDATE(), 'yyyyMMddHHmmss') + '-' + RIGHT(CAST(RAND() AS VARCHAR), 4);

        DECLARE @NewOrderId INT;
        DECLARE @InsertedOrder TABLE (OrderId INT);

        INSERT INTO dbo.Tb_Order (OrderNumber, UUID, TotalAmount, GSTAmount, OrderStatusId, OrderDate)
        OUTPUT INSERTED.OrderId INTO @InsertedOrder
        VALUES (@NewOrderNumber, @UUID, @Amount, (@Amount - (@Amount / 1.18)), 1, GETDATE());

        SELECT TOP 1 @NewOrderId = OrderId FROM @InsertedOrder;

        INSERT INTO dbo.Tb_OrderItem (OrderId, PackageId, ItemPrice)
        VALUES (@NewOrderId, @PackageId, @Amount);

        INSERT INTO dbo.Tb_Payment (OrderId, PaymentAmount, PaymentStatusId, PaymentDate)
        VALUES (@NewOrderId, @Amount, 1, GETDATE());

        SELECT @NewOrderNumber AS OrderNumber;
        RETURN;
    END

    -- =====================================================================================
    -- ACTION TYPE 2: PROCESS PAYMENT RESULT & DISTRIBUTE REFERRAL COMMISSIONS
    -- =====================================================================================
    ELSE IF @ActionType = 2
    BEGIN
        DECLARE @OrderId INT;
        DECLARE @RealPackageId INT;
        DECLARE @BuyerUUID VARCHAR(36) = @UUID;

        SELECT
            @OrderId = OrderId,
            @BuyerUUID = COALESCE(@BuyerUUID, UUID)
        FROM dbo.Tb_Order
        WHERE OrderNumber = @OrderNumber;

        IF @OrderId IS NOT NULL
        BEGIN
            SELECT TOP 1 @RealPackageId = PackageId FROM dbo.Tb_OrderItem WHERE OrderId = @OrderId;

            DECLARE @NewOrderStatus INT = CASE WHEN @PaymentStatus = 'SUCCESS' THEN 2 ELSE 3 END;
            DECLARE @NewPaymentStatus INT = CASE WHEN @PaymentStatus = 'SUCCESS' THEN 2 ELSE 3 END;

            DECLARE @RealGatewayId VARCHAR(100) = NULLIF(LTRIM(RTRIM(@GatewayOrderId)), '');
            IF @RealGatewayId = 'undefined' OR @RealGatewayId IS NULL
            BEGIN
                IF @GatewayResponse IS NOT NULL AND ISJSON(@GatewayResponse) > 0
                BEGIN
                    SET @RealGatewayId = COALESCE(
                        NULLIF(JSON_VALUE(@GatewayResponse, '$.razorpay_payment_id'), ''),
                        NULLIF(JSON_VALUE(@GatewayResponse, '$.payload.payment.entity.id'), ''),
                        CASE WHEN LEFT(ISNULL(JSON_VALUE(@GatewayResponse, '$.id'), ''), 4) IN ('pay_', 'ord_')
                             THEN JSON_VALUE(@GatewayResponse, '$.id') ELSE NULL END
                    );
                END
            END

            -- Update Order
            UPDATE dbo.Tb_Order
            SET OrderStatusId = @NewOrderStatus,
                TransactionId = COALESCE(@RealGatewayId, TransactionId),
                PaymentMethod = ISNULL(@PaymentMethod, PaymentMethod)
            WHERE OrderId = @OrderId;

            -- Update Payment
            UPDATE dbo.Tb_Payment
            SET PaymentStatusId = @NewPaymentStatus,
                TransactionId = COALESCE(@RealGatewayId, TransactionId),
                GatewayResponse = COALESCE(@GatewayResponse, GatewayResponse),
                PaymentMethod = ISNULL(@PaymentMethod, PaymentMethod)
            WHERE OrderId = @OrderId;

            -- Grant package entitlement only on SUCCESS if not already active
            IF @PaymentStatus = 'SUCCESS' AND @RealPackageId IS NOT NULL AND @BuyerUUID IS NOT NULL
            BEGIN
                IF NOT EXISTS (SELECT 1 FROM dbo.Tb_UserPackage WHERE UUID = @BuyerUUID AND PackageId = @RealPackageId AND IsActive = 1)
                BEGIN
                    INSERT INTO dbo.Tb_UserPackage (UUID, PackageId, PurchaseDate, IsActive)
                    VALUES (@BuyerUUID, @RealPackageId, GETDATE(), 1);
                END
            END

            -- Isolated TRY/CATCH for 2-level referral commissions so Order/Package never rolls back
            DECLARE @L1CommAmount DECIMAL(18,2) = 0.00;
            DECLARE @L1CommStatus VARCHAR(50) = 'None';
            DECLARE @L2CommAmount DECIMAL(18,2) = 0.00;

            IF @PaymentStatus = 'SUCCESS' AND @RealPackageId IS NOT NULL AND @BuyerUUID IS NOT NULL
            BEGIN
                BEGIN TRY
                    BEGIN TRANSACTION;

                    IF NOT EXISTS (SELECT 1 FROM dbo.Tb_CommissionLedger WHERE OrderId = @OrderId)
                    BEGIN
                        DECLARE @PackagePrice DECIMAL(18,2) = 0.00;
                        SELECT @PackagePrice = ISNULL(Price, 0.00)
                        FROM dbo.Tb_Package
                        WHERE PackageId = @RealPackageId;

                        DECLARE @BuyerUserId VARCHAR(100);
                        SELECT @BuyerUserId = UserID FROM dbo.Tb_UserDesc WHERE UUID = @BuyerUUID;

                        DECLARE @L1SponsorUserId VARCHAR(100) = NULL;
                        DECLARE @L2SponsorUserId VARCHAR(100) = NULL;

                        IF @BuyerUserId IS NOT NULL
                        BEGIN
                            SELECT TOP 1 @L1SponsorUserId = ParentUserId
                            FROM dbo.Tb_UserRelationship
                            WHERE ChildUserId = @BuyerUserId AND Level = 1
                            ORDER BY RelationshipId DESC;

                            IF @L1SponsorUserId IS NOT NULL
                            BEGIN
                                SELECT TOP 1 @L2SponsorUserId = ParentUserId
                                FROM dbo.Tb_UserRelationship
                                WHERE ChildUserId = @L1SponsorUserId AND Level = 1
                                ORDER BY RelationshipId DESC;
                            END
                        END

                        DECLARE @InsertedLedger TABLE (LedgerId INT);
                        DECLARE @InsWallet TABLE (WalletId INT);
                        DECLARE @Lvl INT = 1;
                        WHILE @Lvl <= 2
                        BEGIN
                            DECLARE @TargetSponsorUserId VARCHAR(100) = CASE WHEN @Lvl = 1 THEN @L1SponsorUserId ELSE @L2SponsorUserId END;

                            IF @TargetSponsorUserId IS NOT NULL
                            BEGIN
                                DECLARE @SponsorUUID VARCHAR(36) = NULL;
                                DECLARE @SponsorActive BIT = 0;
                                DECLARE @SponsorKYC INT = 0;

                                SELECT TOP 1
                                    @SponsorUUID = u.UUID,
                                    @SponsorActive = ISNULL(u.IsActive, 0),
                                    @SponsorKYC = ISNULL(u.IsKYCVerified, 0)
                                FROM dbo.Tb_UserDesc ud
                                INNER JOIN dbo.Tb_User u ON ud.UUID = u.UUID
                                WHERE ud.UserID = @TargetSponsorUserId;

                                IF @SponsorUUID IS NOT NULL AND @SponsorUUID <> @BuyerUUID
                                BEGIN
                                    DECLARE @RulePct DECIMAL(5,2) = NULL;
                                    DECLARE @RuleFlat DECIMAL(18,2) = NULL;

                                    SELECT TOP 1
                                        @RulePct = CommissionPercentage,
                                        @RuleFlat = CommissionFlatAmount
                                    FROM dbo.Tb_CommissionRuleMaster
                                    WHERE PackageId = @RealPackageId
                                      AND LevelNumber = @Lvl
                                      AND IsActive = 1
                                    ORDER BY RuleId DESC;

                                    DECLARE @CalcAmount DECIMAL(18,2) = 0.00;
                                    IF @RuleFlat IS NOT NULL AND @RuleFlat > 0
                                        SET @CalcAmount = @RuleFlat;
                                    ELSE IF @RulePct IS NOT NULL AND @RulePct > 0
                                        SET @CalcAmount = ROUND((@PackagePrice * @RulePct) / 100.0, 2);

                                    IF @CalcAmount > 0
                                    BEGIN
                                        DECLARE @LedgerStatus INT = CASE WHEN @SponsorActive = 1 AND @SponsorKYC = 2 THEN 2 ELSE 1 END;
                                        DELETE FROM @InsertedLedger;

                                        INSERT INTO dbo.Tb_CommissionLedger (UUID, FromUUID, OrderId, LevelNumber, CommissionAmount, LedgerStatusId, CreatedDate)
                                        OUTPUT INSERTED.Id INTO @InsertedLedger
                                        VALUES (@SponsorUUID, @BuyerUUID, @OrderId, @Lvl, @CalcAmount, @LedgerStatus, GETDATE());

                                        DECLARE @NewLedgerId INT;
                                        SELECT TOP 1 @NewLedgerId = LedgerId FROM @InsertedLedger;

                                        DECLARE @InitRemark NVARCHAR(255) = CASE
                                            WHEN @LedgerStatus = 2 THEN N'[VERIFIED] Auto-credited on payment success for order ' + ISNULL(@OrderNumber, '') + N' (Level ' + CAST(@Lvl AS NVARCHAR(5)) + N')'
                                            ELSE N'Held as Pending on payment success for order ' + ISNULL(@OrderNumber, '') + N' (Sponsor KYC unverified or inactive)'
                                        END;

                                        INSERT INTO dbo.Tb_CommissionStatusHistory (LedgerId, PrevStatusId, NewStatusId, Remarks, ModifiedBy, ModifiedDate)
                                        VALUES (@NewLedgerId, NULL, @LedgerStatus, @InitRemark, @BuyerUUID, GETDATE());

                                        IF @LedgerStatus = 2
                                        BEGIN
                                            DECLARE @WalletId INT = NULL;
                                            DECLARE @NewBalance DECIMAL(18,2) = 0.00;

                                            SELECT TOP 1 @WalletId = Id FROM dbo.Tb_Wallet WHERE UUID = @SponsorUUID AND IsActive = 1;

                                            IF @WalletId IS NULL
                                            BEGIN
                                                DELETE FROM @InsWallet;

                                                INSERT INTO dbo.Tb_Wallet (UUID, CurrentBalance, TotalEarned, TotalWithdrawn, IsActive, CreatedDate, ModifiedDate)
                                                OUTPUT INSERTED.Id INTO @InsWallet
                                                VALUES (@SponsorUUID, 0.00, 0.00, 0.00, 1, GETDATE(), GETDATE());

                                                SELECT TOP 1 @WalletId = WalletId FROM @InsWallet;

                                                DECLARE @WalletNumber VARCHAR(100) =
                                                    'EV_WLT_' + RIGHT('00' + CAST(@WalletId AS VARCHAR(10)), 2) + '_' + FORMAT(GETDATE(), 'ddMMyyyy');

                                                UPDATE dbo.Tb_Wallet SET WalletNumber = @WalletNumber WHERE Id = @WalletId;
                                            END

                                            UPDATE dbo.Tb_Wallet
                                            SET CurrentBalance = CurrentBalance + @CalcAmount,
                                                TotalEarned = TotalEarned + @CalcAmount,
                                                ModifiedDate = GETDATE()
                                            WHERE Id = @WalletId;

                                            SELECT @NewBalance = CurrentBalance FROM dbo.Tb_Wallet WHERE Id = @WalletId;

                                            INSERT INTO dbo.Tb_WalletTransaction (WalletId, UUID, TransactionTypeId, Amount, ClosingBalance, Description, TransactionDate)
                                            VALUES (
                                                @WalletId,
                                                @SponsorUUID,
                                                1,
                                                @CalcAmount,
                                                @NewBalance,
                                                N'L' + CAST(@Lvl AS NVARCHAR(5)) + N' Commission Credited (Ledger #' + CAST(@NewLedgerId AS NVARCHAR(20)) + N' / ' + ISNULL(@OrderNumber, '') + N')',
                                                GETDATE()
                                            );
                                        END

                                        IF @Lvl = 1
                                        BEGIN
                                            SET @L1CommAmount = @CalcAmount;
                                            SET @L1CommStatus = CASE WHEN @LedgerStatus = 2 THEN 'Credited' ELSE 'Pending' END;
                                        END
                                        ELSE
                                            SET @L2CommAmount = @CalcAmount;
                                    END
                                END
                            END

                            SET @Lvl = @Lvl + 1;
                        END
                    END

                    COMMIT TRANSACTION;
                END TRY
                BEGIN CATCH
                    IF @@TRANCOUNT > 0
                        ROLLBACK TRANSACTION;
                END CATCH
            END

            SELECT 1 AS Success, @L1CommAmount AS L1CommissionAmount, @L1CommStatus AS L1CommissionStatus, @L2CommAmount AS L2CommissionAmount;
        END
        ELSE
        BEGIN
            SELECT 0 AS Success;
        END
    END
END
GO

-- =========================================================================================
-- Author:      Indrasish Biswas
-- Create Date: 23-12-2026
-- Description: Fetches payment session metadata by SessionId or OrderId, including
--              remaining checkout seconds, expiry status, and current Tb_Order state.
-- =========================================================================================
CREATE OR ALTER PROCEDURE [dbo].[EV_GetPaymentSession]
    @SessionId VARCHAR(64) = NULL,
    @OrderId   VARCHAR(50) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT TOP 1
        ps.SessionId                                           AS sessionId,
        ps.OrderId                                             AS orderId,
        ps.PaymentSessionId                                    AS paymentSessionId,
        ps.UserId                                              AS userId,
        ps.PackageId                                           AS packageId,
        ps.PackageName                                         AS packageName,
        ps.Amount                                              AS amount,
        ps.CustomerName                                        AS customerName,
        ps.CustomerEmail                                       AS customerEmail,
        ps.CustomerPhone                                       AS customerPhone,
        ps.Status                                              AS status,
        ps.GatewayResponse                                     AS gatewayResponse,
        ps.CreatedAt                                           AS createdAt,
        ps.UpdatedAt                                           AS updatedAt,
        ps.ExpiresAt                                           AS expiresAt,
        DATEDIFF(SECOND, SYSDATETIME(), ps.ExpiresAt)          AS remainingSeconds,
        CASE WHEN ps.ExpiresAt <= SYSDATETIME() THEN 1 ELSE 0 END AS isExpired,
        o.OrderStatusId                                        AS orderStatusId,
        o.TransactionId                                        AS orderTransactionId,
        o.PaymentMethod                                        AS orderPaymentMethod
    FROM [dbo].[Tb_PaymentSessions] ps WITH (NOLOCK)
    LEFT JOIN [dbo].[Tb_Order] o WITH (NOLOCK)
        ON ps.OrderId = o.OrderNumber
    WHERE (@SessionId IS NOT NULL AND ps.SessionId = @SessionId)
       OR (@SessionId IS NULL AND @OrderId IS NOT NULL AND ps.OrderId = @OrderId)
    ORDER BY ps.CreatedAt DESC, ps.Id DESC;
END
GO

-- =========================================================================================
-- Author:      Indrasish Biswas
-- Create Date: 23-12-2026
-- Description: Updates Tb_PaymentSessions and synchronizes Tb_Order, Tb_Payment,
--              Tb_UserPackage, and commissions via EV_ProcessRazorpayPayment while
--              preventing Failed/Pending states from overwriting already Completed orders.
-- =========================================================================================
CREATE OR ALTER PROCEDURE [dbo].[EV_UpdatePaymentSessionStatus]
    @OrderId         VARCHAR(50),
    @Status          VARCHAR(20),
    @GatewayResponse NVARCHAR(MAX) = NULL,
    @TransactionId   VARCHAR(100) = NULL,
    @PaymentMethod   VARCHAR(50) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @OrderUUID VARCHAR(36) = NULL;
    DECLARE @PackageId INT = NULL;
    DECLARE @CurrentOrderStatusId NVARCHAR(50) = NULL;
    DECLARE @ExistingOrderTxnId NVARCHAR(100) = NULL;
    DECLARE @ExistingSessionGatewayId NVARCHAR(255) = NULL;

    SELECT TOP 1
        @OrderUUID = o.UUID,
        @CurrentOrderStatusId = CAST(o.OrderStatusId AS NVARCHAR(50)),
        @ExistingOrderTxnId = NULLIF(LTRIM(RTRIM(o.TransactionId)), ''),
        @PackageId = oi.PackageId
    FROM [dbo].[Tb_Order] o WITH (NOLOCK)
    LEFT JOIN [dbo].[Tb_OrderItem] oi WITH (NOLOCK) ON o.OrderId = oi.OrderId
    WHERE o.OrderNumber = @OrderId
    ORDER BY oi.OrderItemId DESC;

    SELECT TOP 1
        @ExistingSessionGatewayId = NULLIF(LTRIM(RTRIM(PaymentSessionId)), '')
    FROM [dbo].[Tb_PaymentSessions] WITH (NOLOCK)
    WHERE OrderId = @OrderId
    ORDER BY CreatedAt DESC, Id DESC;

    -- Guard: never downgrade an already Completed ('2') order back to Pending or Failed
    DECLARE @EffectiveStatus VARCHAR(20) = @Status;
    IF TRY_CAST(@CurrentOrderStatusId AS INT) = 2 AND @EffectiveStatus <> 'TXN_SUCCESS'
    BEGIN
        SET @EffectiveStatus = 'TXN_SUCCESS';
    END

    UPDATE [dbo].[Tb_PaymentSessions]
    SET Status          = @EffectiveStatus,
        GatewayResponse = COALESCE(@GatewayResponse, GatewayResponse),
        UpdatedAt       = SYSDATETIME()
    WHERE OrderId = @OrderId;

    -- Extract Razorpay payment gateway ID and method cleanly when GatewayResponse JSON is provided
    DECLARE @ResolvedTxnId VARCHAR(100) = NULLIF(LTRIM(RTRIM(@TransactionId)), '');
    DECLARE @ResolvedMethod VARCHAR(50) = NULLIF(LTRIM(RTRIM(@PaymentMethod)), '');

    IF @GatewayResponse IS NOT NULL AND ISJSON(@GatewayResponse) > 0
    BEGIN
        IF @ResolvedTxnId IS NULL
            SET @ResolvedTxnId = COALESCE(
                NULLIF(JSON_VALUE(@GatewayResponse, '$.razorpay_payment_id'), ''),
                NULLIF(JSON_VALUE(@GatewayResponse, '$.payload.payment.entity.id'), ''),
                CASE WHEN LEFT(ISNULL(JSON_VALUE(@GatewayResponse, '$.id'), ''), 4) IN ('pay_', 'ord_')
                     THEN JSON_VALUE(@GatewayResponse, '$.id') ELSE NULL END
            );

        IF @ResolvedMethod IS NULL
            SET @ResolvedMethod = UPPER(COALESCE(
                NULLIF(JSON_VALUE(@GatewayResponse, '$.method'), ''),
                NULLIF(JSON_VALUE(@GatewayResponse, '$.payload.payment.entity.method'), '')
            ));
    END

    DECLARE @FinalTxnId VARCHAR(100) = COALESCE(@ResolvedTxnId, @ExistingOrderTxnId, @ExistingSessionGatewayId);

    IF @EffectiveStatus IN ('TXN_SUCCESS', 'TXN_FAILURE') AND @OrderUUID IS NOT NULL
    BEGIN
        DECLARE @MappedStatus VARCHAR(20) = CASE WHEN @EffectiveStatus = 'TXN_SUCCESS' THEN 'SUCCESS' ELSE 'FAILED' END;

        -- Only run failure sync if order is not already Failed ('3') or Completed ('2')
        IF @EffectiveStatus = 'TXN_SUCCESS' OR TRY_CAST(@CurrentOrderStatusId AS INT) NOT IN (2, 3)
        BEGIN
            EXEC [dbo].[EV_ProcessRazorpayPayment]
                @ActionType      = 2,
                @UUID            = @OrderUUID,
                @PackageId       = @PackageId,
                @OrderNumber     = @OrderId,
                @GatewayOrderId  = @FinalTxnId,
                @PaymentStatus   = @MappedStatus,
                @PaymentMethod   = @ResolvedMethod,
                @GatewayResponse = @GatewayResponse;
        END
    END

    SELECT
        @EffectiveStatus      AS Status,
        @CurrentOrderStatusId AS PrevOrderStatusId,
        @FinalTxnId           AS TransactionId;
END
GO

-- =========================================================================================
-- Author:      Indrasish Biswas
-- Create Date: 23-12-2026
-- Description: Manages pending/failed order checkout resumption (ActionType 1), attaching
--              a gateway order ID without replacing existing OrderNumber/TransactionId
--              (ActionType 2), and fetching pending orders for timeout reconciliation (3).
-- =========================================================================================
CREATE OR ALTER PROCEDURE [dbo].[EV_ManagePendingPaymentOrder]
    @ActionType     INT = 1,               -- 1=Get Order to Resume, 2=Attach TxnId if Missing, 3=List Pending Orders for Sync
    @UUID           VARCHAR(36) = NULL,
    @OrderNumber    VARCHAR(50) = NULL,
    @TransactionId  VARCHAR(100) = NULL,
    @PaymentMethod  VARCHAR(50) = NULL,
    @ResetToPending BIT = 0
AS
BEGIN
    SET NOCOUNT ON;

    -- ACTION 1: Fetch single order & latest checkout session to resume/retry payment
    IF @ActionType = 1
    BEGIN
        IF @ResetToPending = 1
        BEGIN
            UPDATE o
            SET o.OrderStatusId = '1'
            FROM [dbo].[Tb_Order] o
            WHERE o.OrderNumber = @OrderNumber
              AND (@UUID IS NULL OR o.UUID = @UUID)
              AND TRY_CAST(o.OrderStatusId AS INT) = 3;

            UPDATE p
            SET p.PaymentStatusId = 1
            FROM [dbo].[Tb_Payment] p
            INNER JOIN [dbo].[Tb_Order] o ON p.OrderId = o.OrderId
            WHERE o.OrderNumber = @OrderNumber
              AND (@UUID IS NULL OR o.UUID = @UUID)
              AND p.PaymentStatusId = 3;
        END

        SELECT TOP 1
            o.OrderId,
            o.OrderNumber,
            o.UUID,
            o.TotalAmount,
            o.GSTAmount,
            CAST(o.OrderStatusId AS NVARCHAR(50))                    AS OrderStatusId,
            NULLIF(LTRIM(RTRIM(o.TransactionId)), '')                AS TransactionId,
            o.PaymentMethod,
            o.OrderDate,
            oi.PackageId,
            COALESCE(pkg.PackageName, ps.PackageName, 'Course Package') AS PackageName,
            COALESCE(ud.FullName, u.FullName)                        AS CustomerName,
            COALESCE(u.EmailAddress, ud.EmailAddress)                AS CustomerEmail,
            COALESCE(u.MobileNumber, ud.MobileNumber)                AS CustomerPhone,
            ps.SessionId                                             AS LatestSessionId,
            NULLIF(LTRIM(RTRIM(ps.PaymentSessionId)), '')            AS LatestGatewayOrderId,
            ps.Status                                                AS LatestSessionStatus,
            ps.ExpiresAt                                             AS LatestExpiresAt,
            DATEDIFF(SECOND, SYSDATETIME(), ps.ExpiresAt)            AS RemainingSeconds
        FROM [dbo].[Tb_Order] o WITH (NOLOCK)
        INNER JOIN [dbo].[Tb_User] u WITH (NOLOCK) ON o.UUID = u.UUID
        LEFT JOIN [dbo].[Tb_UserDesc] ud WITH (NOLOCK) ON o.UUID = ud.UUID
        OUTER APPLY (
            SELECT TOP 1 oi2.PackageId
            FROM [dbo].[Tb_OrderItem] oi2 WITH (NOLOCK)
            WHERE oi2.OrderId = o.OrderId
            ORDER BY oi2.OrderItemId DESC
        ) oi
        LEFT JOIN [dbo].[Tb_Package] pkg WITH (NOLOCK) ON oi.PackageId = pkg.PackageId
        OUTER APPLY (
            SELECT TOP 1 ps2.SessionId, ps2.PaymentSessionId, ps2.PackageName, ps2.Status, ps2.ExpiresAt
            FROM [dbo].[Tb_PaymentSessions] ps2 WITH (NOLOCK)
            WHERE ps2.OrderId = o.OrderNumber
            ORDER BY ps2.CreatedAt DESC, ps2.Id DESC
        ) ps
        WHERE o.OrderNumber = @OrderNumber
          AND (@UUID IS NULL OR o.UUID = @UUID);
        RETURN;
    END

    -- ACTION 2: Save gateway order/transaction ID on existing order ONLY if not yet populated
    ELSE IF @ActionType = 2
    BEGIN
        UPDATE o
        SET o.TransactionId = COALESCE(NULLIF(LTRIM(RTRIM(o.TransactionId)), ''), NULLIF(LTRIM(RTRIM(@TransactionId)), '')),
            o.PaymentMethod = COALESCE(NULLIF(LTRIM(RTRIM(@PaymentMethod)), ''), o.PaymentMethod)
        FROM [dbo].[Tb_Order] o
        WHERE o.OrderNumber = @OrderNumber
          AND (@UUID IS NULL OR o.UUID = @UUID);

        UPDATE p
        SET p.TransactionId = COALESCE(NULLIF(LTRIM(RTRIM(p.TransactionId)), ''), NULLIF(LTRIM(RTRIM(@TransactionId)), '')),
            p.PaymentMethod = COALESCE(NULLIF(LTRIM(RTRIM(@PaymentMethod)), ''), p.PaymentMethod)
        FROM [dbo].[Tb_Payment] p
        INNER JOIN [dbo].[Tb_Order] o ON p.OrderId = o.OrderId
        WHERE o.OrderNumber = @OrderNumber
          AND (@UUID IS NULL OR o.UUID = @UUID);

        SELECT 1 AS Success;
        RETURN;
    END

    -- ACTION 3: List pending orders for user to reconcile Razorpay status & expired sessions
    ELSE IF @ActionType = 3
    BEGIN
        SELECT TOP 25
            o.OrderId,
            o.OrderNumber,
            o.UUID,
            o.TotalAmount,
            NULLIF(LTRIM(RTRIM(o.TransactionId)), '')     AS TransactionId,
            o.OrderDate,
            DATEDIFF(MINUTE, o.OrderDate, GETDATE())      AS OrderAgeMinutes,
            oi.PackageId,
            ps.SessionId                                  AS LatestSessionId,
            NULLIF(LTRIM(RTRIM(ps.PaymentSessionId)), '') AS LatestGatewayOrderId,
            ps.Status                                     AS LatestSessionStatus,
            ps.ExpiresAt                                  AS LatestExpiresAt,
            DATEDIFF(SECOND, SYSDATETIME(), ps.ExpiresAt) AS RemainingSeconds
        FROM [dbo].[Tb_Order] o WITH (NOLOCK)
        OUTER APPLY (
            SELECT TOP 1 oi2.PackageId
            FROM [dbo].[Tb_OrderItem] oi2 WITH (NOLOCK)
            WHERE oi2.OrderId = o.OrderId
            ORDER BY oi2.OrderItemId DESC
        ) oi
        OUTER APPLY (
            SELECT TOP 1 ps2.SessionId, ps2.PaymentSessionId, ps2.Status, ps2.ExpiresAt
            FROM [dbo].[Tb_PaymentSessions] ps2 WITH (NOLOCK)
            WHERE ps2.OrderId = o.OrderNumber
            ORDER BY ps2.CreatedAt DESC, ps2.Id DESC
        ) ps
        WHERE o.UUID = @UUID
          AND TRY_CAST(o.OrderStatusId AS INT) = 1
        ORDER BY o.OrderDate DESC;
        RETURN;
    END
END
GO
