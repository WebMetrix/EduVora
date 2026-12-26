-- =========================================================================================
-- Author:      Indrasish Biswas
-- Create Date: 26-12-2026
-- Description: Powers Admin Wallet Overview (1), User Wallet Management (2),
--              Single User Wallet Details & Sub-Tabs (3), Wallet Transactions Ledger (4),
--              Wallet Adjustments List (5), Create Wallet Adjustment (6),
--              Complete Pending Adjustment (7), and Wallet Audit History (8).
--              Run this script manually against your SQL Server database (QADevEduvora).
-- =========================================================================================
CREATE OR ALTER PROCEDURE [dbo].[EV_AdminManageWallets]
    @ActionType        INT            = 1,      -- 1..8 action selector
    @StartDate         DATETIME       = NULL,
    @EndDate           DATETIME       = NULL,
    @PackageId         INT            = NULL,
    @WalletStatusId    INT            = NULL,   -- 1=Active, 2=Restricted, 3=Inactive
    @TypeId            INT            = NULL,   -- 1=Credit, 2=Debit, 3=Hold
    @StatusId          INT            = NULL,   -- Action 4: 1=Success, 2=On Hold, 3=Reversed | Action 5: 1=Completed, 2=Pending
    @SourceFilter      VARCHAR(50)    = NULL,   -- 'Admin', 'Campaign', 'Support', 'Commission', 'Payout', 'Adjustment'
    @PerformedByFilter NVARCHAR(100)  = NULL,
    @SearchQuery       NVARCHAR(150)  = NULL,
    @MinAmount         DECIMAL(18, 2) = NULL,
    @MaxAmount         DECIMAL(18, 2) = NULL,
    @SortColumn        INT            = 1,      -- 1=Date, 2=Amount, 3=BalanceAfter, 4=MemberName
    @SortDirection     INT            = 2,      -- 1=ASC, 2=DESC
    @PageNumber        INT            = 1,
    @PageSize          INT            = 10,
    @TargetUUID        VARCHAR(36)    = NULL,
    @UserIdentifier    VARCHAR(100)   = NULL,   -- Lookup by UserID or UUID
    @SubTabId          INT            = 1,      -- Action 3 scope: 1=Transactions, 2=Adjustments, 3=Payouts, 4=Audit History
    @Amount            DECIMAL(18, 2) = NULL,   -- Adjustment INR amount for Action 6
    @Remarks           NVARCHAR(255)  = NULL,   -- Adjustment reason / remarks for Action 6
    @ReferenceId       NVARCHAR(60)   = NULL,   -- Optional reference ID for Action 6
    @AttachmentName    NVARCHAR(80)   = NULL,   -- Optional attachment name for Action 6
    @AdminUUID         VARCHAR(36)    = NULL,   -- Actor UUID from JWT
    @AdjustmentTxId    INT            = NULL    -- TransactionId for Action 7 completion
AS
BEGIN
    SET NOCOUNT ON;

    -- Normalize pagination and inclusive end-of-day boundary
    IF @PageNumber IS NULL OR @PageNumber < 1 SET @PageNumber = 1;
    IF @PageSize IS NULL OR @PageSize < 1 SET @PageSize = 10;
    IF @PageSize > 5000 SET @PageSize = 5000;

    DECLARE @StartBound DATETIME = CASE
        WHEN @StartDate IS NOT NULL THEN CAST(CAST(@StartDate AS DATE) AS DATETIME)
        ELSE NULL
    END;

    DECLARE @EndBound DATETIME = CASE
        WHEN @EndDate IS NOT NULL THEN DATEADD(MILLISECOND, -3, DATEADD(DAY, 1, CAST(CAST(@EndDate AS DATE) AS DATETIME)))
        ELSE NULL
    END;

    DECLARE @SearchClean NVARCHAR(150) = NULLIF(LTRIM(RTRIM(@SearchQuery)), N'');
    DECLARE @SourceClean VARCHAR(50)   = NULLIF(LTRIM(RTRIM(@SourceFilter)), '');
    DECLARE @ActorClean  NVARCHAR(100) = NULLIF(LTRIM(RTRIM(@PerformedByFilter)), N'');
    IF LOWER(@SourceClean) = 'all' SET @SourceClean = NULL;
    IF LOWER(@ActorClean)  = N'all' SET @ActorClean = NULL;

    -- =========================================================================
    -- ACTION 1: WALLET OVERVIEW
    -- =========================================================================
    IF @ActionType = 1
    BEGIN
        DECLARE @Now DATETIME = GETDATE();
        DECLARE @Cut30 DATETIME = DATEADD(DAY, -30, @Now);
        DECLARE @Cut60 DATETIME = DATEADD(DAY, -60, @Now);

        DECLARE
            @AvailableBalance     DECIMAL(18,2) = 0.00,
            @OnHoldBalance        DECIMAL(18,2) = 0.00,
            @TotalBalance         DECIMAL(18,2) = 0.00,
            @TotalTransactions    INT           = 0,
            @TxLast30             INT           = 0,
            @TxPrev30             INT           = 0,
            @PrevAvailable        DECIMAL(18,2) = 0.00,
            @PrevOnHold           DECIMAL(18,2) = 0.00,
            @PrevTotalBalance     DECIMAL(18,2) = 0.00;

        SELECT @AvailableBalance = ISNULL(SUM(CurrentBalance), 0.00)
        FROM dbo.Tb_Wallet WITH (NOLOCK)
        WHERE IsActive = 1;

        SELECT @OnHoldBalance = ISNULL(SUM(CommissionAmount), 0.00)
        FROM dbo.Tb_CommissionLedger WITH (NOLOCK)
        WHERE LedgerStatusId = 1;

        SET @TotalBalance = @AvailableBalance + @OnHoldBalance;

        SELECT
            @TotalTransactions = COUNT(*),
            @TxLast30 = ISNULL(SUM(CASE WHEN TransactionDate >= @Cut30 AND TransactionDate <= @Now THEN 1 ELSE 0 END), 0),
            @TxPrev30 = ISNULL(SUM(CASE WHEN TransactionDate >= @Cut60 AND TransactionDate < @Cut30 THEN 1 ELSE 0 END), 0)
        FROM dbo.Tb_WalletTransaction WITH (NOLOCK);

        -- Snapshot available balance 30 days ago from latest wallet transaction <= @Cut30 per wallet
        SELECT @PrevAvailable = ISNULL(SUM(ISNULL(hist.ClosingBalance, 0.00)), 0.00)
        FROM dbo.Tb_Wallet W WITH (NOLOCK)
        OUTER APPLY (
            SELECT TOP 1 WT.ClosingBalance
            FROM dbo.Tb_WalletTransaction WT WITH (NOLOCK)
            WHERE WT.WalletId = W.Id AND WT.TransactionDate <= @Cut30
            ORDER BY WT.TransactionDate DESC, WT.TransactionId DESC
        ) hist
        WHERE W.IsActive = 1 AND W.CreatedDate <= @Cut30;

        SELECT @PrevOnHold = ISNULL(SUM(CommissionAmount), 0.00)
        FROM dbo.Tb_CommissionLedger WITH (NOLOCK)
        WHERE LedgerStatusId = 1 AND CreatedDate <= @Cut30;

        SET @PrevTotalBalance = @PrevAvailable + @PrevOnHold;

        -- Result Set 1: KPI Totals & 30-day Deltas
        SELECT
            @TotalBalance AS TotalBalance,
            @AvailableBalance AS AvailableBalance,
            @OnHoldBalance AS OnHoldBalance,
            @TotalTransactions AS TotalTransactions,
            CASE
                WHEN @PrevTotalBalance > 0 THEN CAST(((@TotalBalance - @PrevTotalBalance) * 100.0) / @PrevTotalBalance AS DECIMAL(10,1))
                WHEN @TotalBalance > 0 THEN 100.0
                ELSE 0.0
            END AS TotalBalanceChangePct,
            CASE
                WHEN @PrevAvailable > 0 THEN CAST(((@AvailableBalance - @PrevAvailable) * 100.0) / @PrevAvailable AS DECIMAL(10,1))
                WHEN @AvailableBalance > 0 THEN 100.0
                ELSE 0.0
            END AS AvailableBalanceChangePct,
            CASE
                WHEN @PrevOnHold > 0 THEN CAST(((@OnHoldBalance - @PrevOnHold) * 100.0) / @PrevOnHold AS DECIMAL(10,1))
                WHEN @OnHoldBalance > 0 THEN 100.0
                ELSE 0.0
            END AS OnHoldBalanceChangePct,
            CASE
                WHEN @TxPrev30 > 0 THEN CAST(((@TxLast30 - @TxPrev30) * 100.0) / @TxPrev30 AS DECIMAL(10,1))
                WHEN @TxLast30 > 0 THEN 100.0
                ELSE 0.0
            END AS TransactionsChangePct;

        -- Result Set 2: Wallet Balance Trend (distinct activity dates + current live day)
        ;WITH ActivityDates AS (
            SELECT CAST(TransactionDate AS DATE) AS PtDate FROM dbo.Tb_WalletTransaction WITH (NOLOCK)
            UNION
            SELECT CAST(CreatedDate AS DATE) AS PtDate FROM dbo.Tb_CommissionLedger WITH (NOLOCK) WHERE LedgerStatusId = 1
            UNION
            SELECT CAST(@Now AS DATE) AS PtDate
        ),
        OrderedDates AS (
            SELECT TOP 12 PtDate
            FROM ActivityDates
            ORDER BY PtDate DESC
        )
        SELECT
            CONVERT(VARCHAR(10), OD.PtDate, 23) AS RawDate,
            FORMAT(OD.PtDate, 'MMM d') AS DateLabel,
            (CASE WHEN OD.PtDate = CAST(@Now AS DATE) THEN @AvailableBalance ELSE ISNULL(avail.AvailSum, 0.00) END)
              + ISNULL(hold.HoldSum, 0.00) AS TotalBalance,
            CASE WHEN OD.PtDate = CAST(@Now AS DATE) THEN @AvailableBalance ELSE ISNULL(avail.AvailSum, 0.00) END AS AvailableBalance,
            ISNULL(hold.HoldSum, 0.00) AS OnHoldBalance
        FROM OrderedDates OD
        OUTER APPLY (
            SELECT ISNULL(SUM(ISNULL(snap.ClosingBalance, 0.00)), 0.00) AS AvailSum
            FROM dbo.Tb_Wallet W WITH (NOLOCK)
            OUTER APPLY (
                SELECT TOP 1 WT.ClosingBalance
                FROM dbo.Tb_WalletTransaction WT WITH (NOLOCK)
                WHERE WT.WalletId = W.Id
                  AND WT.TransactionDate < DATEADD(DAY, 1, CAST(OD.PtDate AS DATETIME))
                ORDER BY WT.TransactionDate DESC, WT.TransactionId DESC
            ) snap
            WHERE W.IsActive = 1
              AND CAST(W.CreatedDate AS DATE) <= OD.PtDate
        ) avail
        OUTER APPLY (
            SELECT ISNULL(SUM(CL.CommissionAmount), 0.00) AS HoldSum
            FROM dbo.Tb_CommissionLedger CL WITH (NOLOCK)
            WHERE CL.LedgerStatusId = 1
              AND CL.CreatedDate < DATEADD(DAY, 1, CAST(OD.PtDate AS DATETIME))
        ) hold
        ORDER BY OD.PtDate ASC;

        -- Result Set 3: Recent Wallet Transactions (Top 8)
        ;WITH UnifiedRecent AS (
            SELECT
                WT.TransactionId AS RawId,
                'TXN' AS RecordKind,
                WT.UUID,
                ISNULL(UD.UserID, WT.UUID) AS MemberId,
                ISNULL(U.FullName, ISNULL(UD.FullName, 'Member')) AS MemberName,
                U.EmailAddress AS Email,
                ISNULL(pkg.PackageName, 'No Package') AS PackageName,
                WT.TransactionTypeId AS TypeId,
                WT.Amount,
                WT.ClosingBalance AS BalanceAfter,
                WT.Description AS RawDescription,
                WT.TransactionDate AS TxDate,
                CAST(0 AS BIT) AS IsHold
            FROM dbo.Tb_WalletTransaction WT WITH (NOLOCK)
            LEFT JOIN dbo.Tb_User U WITH (NOLOCK) ON WT.UUID = U.UUID
            LEFT JOIN dbo.Tb_UserDesc UD WITH (NOLOCK) ON WT.UUID = UD.UUID
            OUTER APPLY (
                SELECT TOP 1 p.PackageName
                FROM dbo.Tb_UserPackage up WITH (NOLOCK)
                INNER JOIN dbo.Tb_Package p WITH (NOLOCK) ON up.PackageId = p.PackageId
                WHERE up.UUID = WT.UUID
                ORDER BY up.IsActive DESC, p.Price DESC, up.PurchaseDate DESC
            ) pkg

            UNION ALL

            SELECT
                CL.Id AS RawId,
                'HOLD' AS RecordKind,
                CL.UUID,
                ISNULL(UD.UserID, CL.UUID) AS MemberId,
                ISNULL(U.FullName, ISNULL(UD.FullName, 'Member')) AS MemberName,
                U.EmailAddress AS Email,
                ISNULL(pkg.PackageName, 'No Package') AS PackageName,
                3 AS TypeId,
                CL.CommissionAmount AS Amount,
                ISNULL(W.CurrentBalance, 0.00) AS BalanceAfter,
                N'Commission Hold – Level ' + CAST(CL.LevelNumber AS NVARCHAR(10)) + N' (' + ISNULL(O.OrderNumber, N'Order #' + CAST(CL.OrderId AS NVARCHAR(20))) + N')' AS RawDescription,
                CL.CreatedDate AS TxDate,
                CAST(1 AS BIT) AS IsHold
            FROM dbo.Tb_CommissionLedger CL WITH (NOLOCK)
            LEFT JOIN dbo.Tb_User U WITH (NOLOCK) ON CL.UUID = U.UUID
            LEFT JOIN dbo.Tb_UserDesc UD WITH (NOLOCK) ON CL.UUID = UD.UUID
            LEFT JOIN dbo.Tb_Wallet W WITH (NOLOCK) ON CL.UUID = W.UUID AND W.IsActive = 1
            LEFT JOIN dbo.Tb_Order O WITH (NOLOCK) ON CL.OrderId = O.OrderId
            OUTER APPLY (
                SELECT TOP 1 p.PackageName
                FROM dbo.Tb_UserPackage up WITH (NOLOCK)
                INNER JOIN dbo.Tb_Package p WITH (NOLOCK) ON up.PackageId = p.PackageId
                WHERE up.UUID = CL.UUID
                ORDER BY up.IsActive DESC, p.Price DESC, up.PurchaseDate DESC
            ) pkg
            WHERE CL.LedgerStatusId = 1
        )
        SELECT TOP 8 *
        FROM UnifiedRecent
        ORDER BY TxDate DESC, RawId DESC;

        RETURN;
    END

    -- =========================================================================
    -- ACTION 2: USER WALLET MANAGEMENT LIST
    -- =========================================================================
    ELSE IF @ActionType = 2
    BEGIN
        SELECT
            U.UUID,
            W.Id AS WalletId,
            W.WalletNumber,
            ISNULL(UD.UserID, U.UUID) AS MemberId,
            ISNULL(U.FullName, ISNULL(UD.FullName, 'User')) AS FullName,
            U.EmailAddress,
            U.MobileNumber,
            UD.ProfilePicturePath,
            pkg.PackageId,
            ISNULL(pkg.PackageName, 'No Package') AS PackageName,
            ISNULL(W.TotalEarned, 0.00) AS TotalEarned,
            ISNULL(W.CurrentBalance, 0.00) AS AvailableBalance,
            ISNULL(hold.OnHoldBalance, 0.00) AS OnHoldBalance,
            ISNULL(W.CurrentBalance, 0.00) + ISNULL(hold.OnHoldBalance, 0.00) AS TotalBalance,
            ISNULL(W.TotalWithdrawn, 0.00) AS TotalWithdrawn,
            CASE
                WHEN ISNULL(U.IsActive, 1) = 0 OR (W.Id IS NOT NULL AND ISNULL(W.IsActive, 1) = 0) THEN 3 -- Inactive
                WHEN U.IsKYCVerified = 3 THEN 2 -- Restricted
                ELSE 1 -- Active
            END AS WalletStatusId,
            U.CreatedDate AS JoinedDate,
            lastTx.LastTransactionDate
        INTO #UserWalletBase
        FROM dbo.Tb_User U WITH (NOLOCK)
        LEFT JOIN dbo.Tb_UserDesc UD WITH (NOLOCK) ON U.UUID = UD.UUID
        LEFT JOIN dbo.Tb_Wallet W WITH (NOLOCK) ON U.UUID = W.UUID
        OUTER APPLY (
            SELECT TOP 1 up.PackageId, p.PackageName, p.Price
            FROM dbo.Tb_UserPackage up WITH (NOLOCK)
            INNER JOIN dbo.Tb_Package p WITH (NOLOCK) ON up.PackageId = p.PackageId
            WHERE up.UUID = U.UUID
            ORDER BY up.IsActive DESC, p.Price DESC, up.PurchaseDate DESC
        ) pkg
        OUTER APPLY (
            SELECT ISNULL(SUM(CL.CommissionAmount), 0.00) AS OnHoldBalance
            FROM dbo.Tb_CommissionLedger CL WITH (NOLOCK)
            WHERE CL.UUID = U.UUID AND CL.LedgerStatusId = 1
        ) hold
        OUTER APPLY (
            SELECT MAX(WT.TransactionDate) AS LastTransactionDate
            FROM dbo.Tb_WalletTransaction WT WITH (NOLOCK)
            WHERE WT.UUID = U.UUID
        ) lastTx;

        -- Result Set 1: Global Summary KPIs + Filtered Count
        SELECT
            (SELECT COUNT(*) FROM #UserWalletBase) AS TotalUsers,
            (SELECT ISNULL(SUM(TotalBalance), 0.00) FROM #UserWalletBase) AS TotalWalletBalance,
            (SELECT ISNULL(SUM(AvailableBalance), 0.00) FROM #UserWalletBase) AS TotalAvailableBalance,
            (SELECT ISNULL(SUM(OnHoldBalance), 0.00) FROM #UserWalletBase) AS TotalOnHoldBalance;

        -- Result Set 2: Filtered, Sorted & Paginated User Wallets
        SELECT *, COUNT(*) OVER() AS FilteredCount
        FROM #UserWalletBase
        WHERE (@WalletStatusId IS NULL OR WalletStatusId = @WalletStatusId)
          AND (@PackageId IS NULL OR PackageId = @PackageId)
          AND (@StartBound IS NULL OR JoinedDate >= @StartBound)
          AND (@EndBound IS NULL OR JoinedDate <= @EndBound)
          AND (
              @SearchClean IS NULL
              OR MemberId LIKE N'%' + @SearchClean + N'%'
              OR FullName LIKE N'%' + @SearchClean + N'%'
              OR EmailAddress LIKE N'%' + @SearchClean + N'%'
              OR ISNULL(MobileNumber, '') LIKE N'%' + @SearchClean + N'%'
              OR ISNULL(WalletNumber, '') LIKE N'%' + @SearchClean + N'%'
          )
        ORDER BY
            CASE WHEN @SortColumn = 4 AND @SortDirection = 1 THEN FullName END ASC,
            CASE WHEN @SortColumn = 4 AND @SortDirection = 2 THEN FullName END DESC,
            CASE WHEN @SortColumn <> 4 THEN ISNULL(LastTransactionDate, JoinedDate) END DESC,
            JoinedDate DESC
        OFFSET (@PageNumber - 1) * @PageSize ROWS
        FETCH NEXT @PageSize ROWS ONLY;

        -- Result Set 3: Active Package Options
        SELECT PackageId, PackageName, Price
        FROM dbo.Tb_Package WITH (NOLOCK)
        WHERE IsActive = 1
        ORDER BY Price ASC;

        DROP TABLE #UserWalletBase;
        RETURN;
    END

    -- =========================================================================
    -- ACTION 3: SINGLE USER WALLET DETAILS & SUB-TAB LEDGER
    -- =========================================================================
    ELSE IF @ActionType = 3
    BEGIN
        DECLARE @ResolvedUUID VARCHAR(36) = NULL;
        SELECT TOP 1 @ResolvedUUID = U.UUID
        FROM dbo.Tb_User U WITH (NOLOCK)
        LEFT JOIN dbo.Tb_UserDesc UD WITH (NOLOCK) ON U.UUID = UD.UUID
        WHERE (@TargetUUID IS NOT NULL AND U.UUID = @TargetUUID)
           OR (@UserIdentifier IS NOT NULL AND (UD.UserID = @UserIdentifier OR U.UUID = @UserIdentifier));

        IF @ResolvedUUID IS NULL
        BEGIN
            SELECT 0 AS Found;
            RETURN;
        END

        -- Result Set 1: Member Profile & Balance KPIs
        SELECT
            1 AS Found,
            U.UUID,
            ISNULL(UD.UserID, U.UUID) AS MemberId,
            ISNULL(U.FullName, ISNULL(UD.FullName, 'User')) AS FullName,
            U.EmailAddress,
            U.MobileNumber,
            UD.ProfilePicturePath,
            ISNULL(pkg.PackageName, 'No Package') AS PackageName,
            U.CreatedDate AS JoinedDate,
            W.Id AS WalletId,
            W.WalletNumber,
            CASE
                WHEN ISNULL(U.IsActive, 1) = 0 OR (W.Id IS NOT NULL AND ISNULL(W.IsActive, 1) = 0) THEN 3
                WHEN U.IsKYCVerified = 3 THEN 2
                ELSE 1
            END AS WalletStatusId,
            ISNULL(W.TotalEarned, 0.00) AS TotalEarned,
            ISNULL(W.CurrentBalance, 0.00) AS AvailableBalance,
            ISNULL(hold.OnHoldBalance, 0.00) AS OnHoldBalance,
            ISNULL(W.CurrentBalance, 0.00) + ISNULL(hold.OnHoldBalance, 0.00) AS TotalBalance,
            ISNULL(W.TotalWithdrawn, 0.00) AS TotalWithdrawn
        FROM dbo.Tb_User U WITH (NOLOCK)
        LEFT JOIN dbo.Tb_UserDesc UD WITH (NOLOCK) ON U.UUID = UD.UUID
        LEFT JOIN dbo.Tb_Wallet W WITH (NOLOCK) ON U.UUID = W.UUID
        OUTER APPLY (
            SELECT TOP 1 p.PackageName, p.Price
            FROM dbo.Tb_UserPackage up WITH (NOLOCK)
            INNER JOIN dbo.Tb_Package p WITH (NOLOCK) ON up.PackageId = p.PackageId
            WHERE up.UUID = U.UUID
            ORDER BY up.IsActive DESC, p.Price DESC, up.PurchaseDate DESC
        ) pkg
        OUTER APPLY (
            SELECT ISNULL(SUM(CL.CommissionAmount), 0.00) AS OnHoldBalance
            FROM dbo.Tb_CommissionLedger CL WITH (NOLOCK)
            WHERE CL.UUID = U.UUID AND CL.LedgerStatusId = 1
        ) hold
        WHERE U.UUID = @ResolvedUUID;

        -- Build Sub-Tab Rows
        CREATE TABLE #MemberSubTabRows (
            RawId          INT,
            RecordKind     VARCHAR(16),
            TypeId         INT,
            Amount         DECIMAL(18,2),
            BalanceBefore  DECIMAL(18,2),
            BalanceAfter   DECIMAL(18,2),
            RawDescription NVARCHAR(255),
            TxDate         DATETIME
        );

        IF @SubTabId = 1 -- Transaction History (Wallet Transactions + Commission Holds)
        BEGIN
            INSERT INTO #MemberSubTabRows
            SELECT
                WT.TransactionId,
                CASE
                    WHEN WT.Description LIKE N'%![WADJ|%' ESCAPE N'!' OR WT.Description LIKE N'%![ADJ|%' ESCAPE N'!' THEN 'ADJ'
                    ELSE 'TXN'
                END,
                WT.TransactionTypeId,
                WT.Amount,
                CASE WHEN WT.TransactionTypeId = 1 THEN WT.ClosingBalance - WT.Amount ELSE WT.ClosingBalance + WT.Amount END,
                WT.ClosingBalance,
                WT.Description,
                WT.TransactionDate
            FROM dbo.Tb_WalletTransaction WT WITH (NOLOCK)
            WHERE WT.UUID = @ResolvedUUID
            UNION ALL
            SELECT
                CL.Id,
                'HOLD',
                3,
                CL.CommissionAmount,
                ISNULL(W.CurrentBalance, 0.00),
                ISNULL(W.CurrentBalance, 0.00),
                N'Commission - Level ' + CAST(CL.LevelNumber AS NVARCHAR(10)) + N' (' + ISNULL(O.OrderNumber, N'Order #' + CAST(CL.OrderId AS NVARCHAR(20))) + N')',
                CL.CreatedDate
            FROM dbo.Tb_CommissionLedger CL WITH (NOLOCK)
            LEFT JOIN dbo.Tb_Wallet W WITH (NOLOCK) ON CL.UUID = W.UUID AND W.IsActive = 1
            LEFT JOIN dbo.Tb_Order O WITH (NOLOCK) ON CL.OrderId = O.OrderId
            WHERE CL.UUID = @ResolvedUUID AND CL.LedgerStatusId = 1;
        END
        ELSE IF @SubTabId = 2 -- Adjustments
        BEGIN
            INSERT INTO #MemberSubTabRows
            SELECT
                WT.TransactionId,
                'ADJ',
                WT.TransactionTypeId,
                WT.Amount,
                CASE WHEN WT.TransactionTypeId = 1 THEN WT.ClosingBalance - WT.Amount ELSE WT.ClosingBalance + WT.Amount END,
                WT.ClosingBalance,
                WT.Description,
                WT.TransactionDate
            FROM dbo.Tb_WalletTransaction WT WITH (NOLOCK)
            WHERE WT.UUID = @ResolvedUUID
              AND (
                  WT.Description LIKE N'%![WADJ|%' ESCAPE N'!'
                  OR WT.Description LIKE N'%![ADJ|%' ESCAPE N'!'
                  OR WT.Description LIKE N'%Adjustment%'
              );
        END
        ELSE IF @SubTabId = 3 -- Payouts
        BEGIN
            INSERT INTO #MemberSubTabRows
            SELECT
                WT.TransactionId,
                'PAY',
                WT.TransactionTypeId,
                WT.Amount,
                CASE WHEN WT.TransactionTypeId = 1 THEN WT.ClosingBalance - WT.Amount ELSE WT.ClosingBalance + WT.Amount END,
                WT.ClosingBalance,
                WT.Description,
                WT.TransactionDate
            FROM dbo.Tb_WalletTransaction WT WITH (NOLOCK)
            WHERE WT.UUID = @ResolvedUUID
              AND WT.TransactionTypeId = 2
              AND WT.Description NOT LIKE N'%![WADJ|%' ESCAPE N'!'
              AND WT.Description NOT LIKE N'%![ADJ|%' ESCAPE N'!';
        END
        ELSE -- @SubTabId = 4: Audit History
        BEGIN
            INSERT INTO #MemberSubTabRows
            SELECT
                WT.TransactionId,
                'AUD',
                WT.TransactionTypeId,
                WT.Amount,
                CASE WHEN WT.TransactionTypeId = 1 THEN WT.ClosingBalance - WT.Amount ELSE WT.ClosingBalance + WT.Amount END,
                WT.ClosingBalance,
                WT.Description,
                WT.TransactionDate
            FROM dbo.Tb_WalletTransaction WT WITH (NOLOCK)
            WHERE WT.UUID = @ResolvedUUID;
        END

        -- Result Set 2: Filtered, Sorted & Paginated Member Ledger Rows
        SELECT *, COUNT(*) OVER() AS FilteredCount
        FROM #MemberSubTabRows
        WHERE (@TypeId IS NULL OR TypeId = @TypeId)
          AND (@StartBound IS NULL OR TxDate >= @StartBound)
          AND (@EndBound IS NULL OR TxDate <= @EndBound)
        ORDER BY
            CASE WHEN @SortColumn = 2 AND @SortDirection = 1 THEN CASE WHEN TypeId = 1 THEN Amount ELSE -Amount END END ASC,
            CASE WHEN @SortColumn = 2 AND @SortDirection = 2 THEN CASE WHEN TypeId = 1 THEN Amount ELSE -Amount END END DESC,
            CASE WHEN @SortColumn = 3 AND @SortDirection = 1 THEN BalanceAfter END ASC,
            CASE WHEN @SortColumn = 3 AND @SortDirection = 2 THEN BalanceAfter END DESC,
            CASE WHEN @SortColumn = 1 AND @SortDirection = 1 THEN TxDate END ASC,
            CASE WHEN NOT (@SortColumn = 1 AND @SortDirection = 1) AND @SortColumn NOT IN (2, 3) THEN TxDate END DESC,
            TxDate DESC, RawId DESC
        OFFSET (@PageNumber - 1) * @PageSize ROWS
        FETCH NEXT @PageSize ROWS ONLY;

        DROP TABLE #MemberSubTabRows;
        RETURN;
    END

    -- =========================================================================
    -- ACTION 4: WALLET TRANSACTIONS LEDGER
    -- =========================================================================
    ELSE IF @ActionType = 4
    BEGIN
        ;WITH LedgerCTE AS (
            SELECT
                WT.TransactionId AS RawId,
                'TXN' AS RecordKind,
                WT.UUID,
                ISNULL(UD.UserID, WT.UUID) AS MemberId,
                ISNULL(U.FullName, ISNULL(UD.FullName, 'Member')) AS FullName,
                U.EmailAddress,
                UD.ProfilePicturePath,
                pkg.PackageId,
                ISNULL(pkg.PackageName, 'No Package') AS PackageName,
                WT.TransactionTypeId AS TypeId,
                WT.Amount,
                WT.ClosingBalance AS BalanceAfter,
                WT.Description AS RawDescription,
                WT.TransactionDate AS TxDate,
                CASE
                    WHEN WT.Description LIKE N'%Refunded%' OR WT.Description LIKE N'%Reversed%' OR WT.Description LIKE N'%![ADJ|Reversal|%' ESCAPE N'!' THEN 3 -- Reversed
                    WHEN WT.Description LIKE N'%Pending%' THEN 2 -- On Hold / Pending
                    ELSE 1 -- Success
                END AS TxStatusId,
                CASE
                    WHEN WT.Description LIKE N'%![WADJ|Campaign|%' ESCAPE N'!' THEN 'Campaign'
                    WHEN WT.Description LIKE N'%![WADJ|Support|%' ESCAPE N'!' THEN 'Support'
                    WHEN WT.Description LIKE N'%![WADJ|System Correction|%' ESCAPE N'!' THEN 'System Correction'
                    WHEN WT.Description LIKE N'%![WADJ|%' ESCAPE N'!' OR WT.Description LIKE N'%![ADJ|%' ESCAPE N'!' OR WT.Description LIKE N'%Adjustment%' THEN 'Adjustment'
                    WHEN WT.Description LIKE N'%Referral%' THEN 'Referral Bonus'
                    WHEN WT.Description LIKE N'%Commission%' THEN 'Commission'
                    WHEN WT.Description LIKE N'%Payout%' OR WT.Description LIKE N'%Withdraw%' THEN 'Payout'
                    ELSE 'Admin'
                END AS WalletSource
            FROM dbo.Tb_WalletTransaction WT WITH (NOLOCK)
            LEFT JOIN dbo.Tb_User U WITH (NOLOCK) ON WT.UUID = U.UUID
            LEFT JOIN dbo.Tb_UserDesc UD WITH (NOLOCK) ON WT.UUID = UD.UUID
            OUTER APPLY (
                SELECT TOP 1 up.PackageId, p.PackageName, p.Price
                FROM dbo.Tb_UserPackage up WITH (NOLOCK)
                INNER JOIN dbo.Tb_Package p WITH (NOLOCK) ON up.PackageId = p.PackageId
                WHERE up.UUID = WT.UUID
                ORDER BY up.IsActive DESC, p.Price DESC, up.PurchaseDate DESC
            ) pkg

            UNION ALL

            SELECT
                CL.Id AS RawId,
                'HOLD' AS RecordKind,
                CL.UUID,
                ISNULL(UD.UserID, CL.UUID) AS MemberId,
                ISNULL(U.FullName, ISNULL(UD.FullName, 'Member')) AS FullName,
                U.EmailAddress,
                UD.ProfilePicturePath,
                pkg.PackageId,
                ISNULL(pkg.PackageName, 'No Package') AS PackageName,
                3 AS TypeId,
                CL.CommissionAmount AS Amount,
                ISNULL(W.CurrentBalance, 0.00) AS BalanceAfter,
                N'Commission Hold – Level ' + CAST(CL.LevelNumber AS NVARCHAR(10)) + N' (' + ISNULL(O.OrderNumber, N'Order #' + CAST(CL.OrderId AS NVARCHAR(20))) + N')' AS RawDescription,
                CL.CreatedDate AS TxDate,
                2 AS TxStatusId, -- On Hold
                'Commission' AS WalletSource
            FROM dbo.Tb_CommissionLedger CL WITH (NOLOCK)
            LEFT JOIN dbo.Tb_User U WITH (NOLOCK) ON CL.UUID = U.UUID
            LEFT JOIN dbo.Tb_UserDesc UD WITH (NOLOCK) ON CL.UUID = UD.UUID
            LEFT JOIN dbo.Tb_Wallet W WITH (NOLOCK) ON CL.UUID = W.UUID AND W.IsActive = 1
            LEFT JOIN dbo.Tb_Order O WITH (NOLOCK) ON CL.OrderId = O.OrderId
            OUTER APPLY (
                SELECT TOP 1 up.PackageId, p.PackageName, p.Price
                FROM dbo.Tb_UserPackage up WITH (NOLOCK)
                INNER JOIN dbo.Tb_Package p WITH (NOLOCK) ON up.PackageId = p.PackageId
                WHERE up.UUID = CL.UUID
                ORDER BY up.IsActive DESC, p.Price DESC, up.PurchaseDate DESC
            ) pkg
            WHERE CL.LedgerStatusId = 1
        )
        SELECT *
        INTO #TxBase
        FROM LedgerCTE;

        -- Result Set 1: Global Summary KPIs
        SELECT
            COUNT(*) AS TotalTransactions,
            ISNULL(SUM(CASE WHEN TypeId = 1 THEN Amount ELSE 0.00 END), 0.00) AS TotalCredits,
            ISNULL(SUM(CASE WHEN TypeId = 2 THEN Amount ELSE 0.00 END), 0.00) AS TotalDebits,
            ISNULL(SUM(CASE WHEN TypeId = 1 THEN Amount ELSE 0.00 END), 0.00)
              - ISNULL(SUM(CASE WHEN TypeId = 2 THEN Amount ELSE 0.00 END), 0.00) AS NetWalletChange
        FROM #TxBase;

        -- Result Set 2: Filtered, Sorted & Paginated Ledger Rows
        SELECT *, COUNT(*) OVER() AS FilteredCount
        FROM #TxBase
        WHERE (@TypeId IS NULL OR TypeId = @TypeId)
          AND (@StatusId IS NULL OR TxStatusId = @StatusId)
          AND (@PackageId IS NULL OR PackageId = @PackageId)
          AND (@SourceClean IS NULL OR WalletSource = @SourceClean)
          AND (@StartBound IS NULL OR TxDate >= @StartBound)
          AND (@EndBound IS NULL OR TxDate <= @EndBound)
          AND (
              @SearchClean IS NULL
              OR (CASE WHEN RecordKind = 'HOLD' THEN 'HOLD' ELSE 'TXN' END + RIGHT('000000' + CAST(RawId AS VARCHAR(20)), 6)) LIKE N'%' + @SearchClean + N'%'
              OR CAST(RawId AS NVARCHAR(20)) LIKE N'%' + @SearchClean + N'%'
              OR MemberId LIKE N'%' + @SearchClean + N'%'
              OR FullName LIKE N'%' + @SearchClean + N'%'
              OR ISNULL(EmailAddress, '') LIKE N'%' + @SearchClean + N'%'
              OR RawDescription LIKE N'%' + @SearchClean + N'%'
          )
        ORDER BY
            CASE WHEN @SortColumn = 2 AND @SortDirection = 1 THEN CASE WHEN TypeId = 1 THEN Amount ELSE -Amount END END ASC,
            CASE WHEN @SortColumn = 2 AND @SortDirection = 2 THEN CASE WHEN TypeId = 1 THEN Amount ELSE -Amount END END DESC,
            CASE WHEN @SortColumn = 3 AND @SortDirection = 1 THEN BalanceAfter END ASC,
            CASE WHEN @SortColumn = 3 AND @SortDirection = 2 THEN BalanceAfter END DESC,
            CASE WHEN @SortColumn = 1 AND @SortDirection = 1 THEN TxDate END ASC,
            CASE WHEN NOT (@SortColumn = 1 AND @SortDirection = 1) AND @SortColumn NOT IN (2, 3) THEN TxDate END DESC,
            TxDate DESC, RawId DESC
        OFFSET (@PageNumber - 1) * @PageSize ROWS
        FETCH NEXT @PageSize ROWS ONLY;

        -- Result Set 3: Active Packages
        SELECT PackageId, PackageName, Price
        FROM dbo.Tb_Package WITH (NOLOCK)
        WHERE IsActive = 1
        ORDER BY Price ASC;

        -- Result Set 4: Distinct Sources
        SELECT DISTINCT WalletSource AS SourceName
        FROM #TxBase
        ORDER BY WalletSource ASC;

        DROP TABLE #TxBase;
        RETURN;
    END

    -- =========================================================================
    -- ACTION 5: WALLET ADJUSTMENTS LIST + MEMBER PICKER DATA
    -- =========================================================================
    ELSE IF @ActionType = 5
    BEGIN
        SELECT
            WT.TransactionId AS RawId,
            WT.UUID,
            ISNULL(UD.UserID, WT.UUID) AS MemberId,
            ISNULL(U.FullName, ISNULL(UD.FullName, 'Member')) AS FullName,
            U.EmailAddress,
            UD.ProfilePicturePath,
            WT.TransactionTypeId AS TypeId,
            WT.Amount,
            WT.ClosingBalance,
            WT.Description AS RawDescription,
            WT.TransactionDate AS AdjustedOn,
            CASE
                WHEN WT.Description LIKE N'%|Pending|%' THEN 2 -- Pending
                ELSE 1 -- Completed
            END AS AdjStatusId,
            CASE
                WHEN WT.Description LIKE N'%![WADJ|Campaign|%' ESCAPE N'!' THEN 'Campaign'
                WHEN WT.Description LIKE N'%![WADJ|Support|%' ESCAPE N'!' THEN 'Support'
                WHEN WT.Description LIKE N'%![WADJ|System Correction|%' ESCAPE N'!' THEN 'System Correction'
                ELSE 'Admin'
            END AS WalletSource
        INTO #WalletAdjBase
        FROM dbo.Tb_WalletTransaction WT WITH (NOLOCK)
        LEFT JOIN dbo.Tb_User U WITH (NOLOCK) ON WT.UUID = U.UUID
        LEFT JOIN dbo.Tb_UserDesc UD WITH (NOLOCK) ON WT.UUID = UD.UUID
        WHERE (
            WT.Description LIKE N'%![WADJ|%' ESCAPE N'!'
            OR WT.Description LIKE N'%![ADJ|%' ESCAPE N'!'
            OR WT.Description LIKE N'%Adjustment%'
        );

        -- Result Set 1: Global Adjustment KPIs
        SELECT
            COUNT(*) AS TotalAdjustments,
            ISNULL(SUM(CASE WHEN TypeId = 1 THEN Amount ELSE 0.00 END), 0.00) AS TotalCreditAdjustments,
            ISNULL(SUM(CASE WHEN TypeId = 2 THEN Amount ELSE 0.00 END), 0.00) AS TotalDebitAdjustments,
            ISNULL(SUM(CASE WHEN TypeId = 1 THEN Amount ELSE 0.00 END), 0.00)
              - ISNULL(SUM(CASE WHEN TypeId = 2 THEN Amount ELSE 0.00 END), 0.00) AS NetAdjustment
        FROM #WalletAdjBase;

        -- Result Set 2: Filtered & Paginated Adjustments
        SELECT *, COUNT(*) OVER() AS FilteredCount
        FROM #WalletAdjBase
        WHERE (@TypeId IS NULL OR TypeId = @TypeId)
          AND (@StatusId IS NULL OR AdjStatusId = @StatusId)
          AND (@SourceClean IS NULL OR WalletSource = @SourceClean)
          AND (@ActorClean IS NULL OR RawDescription LIKE N'%|' + @ActorClean + N'|%' OR RawDescription LIKE N'%|' + @ActorClean + N']%')
          AND (@StartBound IS NULL OR AdjustedOn >= @StartBound)
          AND (@EndBound IS NULL OR AdjustedOn <= @EndBound)
          AND (
              @SearchClean IS NULL
              OR ('ADJ' + RIGHT('000000' + CAST(RawId AS VARCHAR(20)), 6)) LIKE N'%' + @SearchClean + N'%'
              OR ('ADJ' + CAST(RawId AS VARCHAR(20))) LIKE N'%' + @SearchClean + N'%'
              OR MemberId LIKE N'%' + @SearchClean + N'%'
              OR FullName LIKE N'%' + @SearchClean + N'%'
              OR ISNULL(EmailAddress, '') LIKE N'%' + @SearchClean + N'%'
              OR RawDescription LIKE N'%' + @SearchClean + N'%'
          )
        ORDER BY AdjustedOn DESC, RawId DESC
        OFFSET (@PageNumber - 1) * @PageSize ROWS
        FETCH NEXT @PageSize ROWS ONLY;

        -- Result Set 3: Active Members Picker List for Create Wallet Adjustment Modal
        SELECT
            U.UUID,
            ISNULL(UD.UserID, U.UUID) AS MemberId,
            ISNULL(U.FullName, ISNULL(UD.FullName, 'User')) AS FullName,
            U.EmailAddress,
            UD.ProfilePicturePath,
            ISNULL(pkg.PackageName, 'No Package') AS PackageName,
            U.CreatedDate AS JoinedDate,
            ISNULL(W.CurrentBalance, 0.00) AS AvailableBalance,
            ISNULL(hold.OnHoldBalance, 0.00) AS OnHoldBalance
        FROM dbo.Tb_User U WITH (NOLOCK)
        LEFT JOIN dbo.Tb_UserDesc UD WITH (NOLOCK) ON U.UUID = UD.UUID
        LEFT JOIN dbo.Tb_Wallet W WITH (NOLOCK) ON U.UUID = W.UUID AND W.IsActive = 1
        OUTER APPLY (
            SELECT TOP 1 p.PackageName, p.Price
            FROM dbo.Tb_UserPackage up WITH (NOLOCK)
            INNER JOIN dbo.Tb_Package p WITH (NOLOCK) ON up.PackageId = p.PackageId
            WHERE up.UUID = U.UUID
            ORDER BY up.IsActive DESC, p.Price DESC, up.PurchaseDate DESC
        ) pkg
        OUTER APPLY (
            SELECT ISNULL(SUM(CL.CommissionAmount), 0.00) AS OnHoldBalance
            FROM dbo.Tb_CommissionLedger CL WITH (NOLOCK)
            WHERE CL.UUID = U.UUID AND CL.LedgerStatusId = 1
        ) hold
        WHERE ISNULL(U.IsActive, 1) = 1
        ORDER BY FullName ASC;

        -- Result Set 4: Admin Actor Options
        SELECT DISTINCT ISNULL(NULLIF(LTRIM(RTRIM(FullName)), N''), N'Admin User') AS ActorName
        FROM dbo.Tb_UserDesc WITH (NOLOCK)
        WHERE RoleID = 1
        ORDER BY ActorName ASC;

        DROP TABLE #WalletAdjBase;
        RETURN;
    END

    -- =========================================================================
    -- ACTION 6: CREATE WALLET ADJUSTMENT
    -- =========================================================================
    ELSE IF @ActionType = 6
    BEGIN
        IF @UserIdentifier IS NULL OR LTRIM(RTRIM(@UserIdentifier)) = '' OR @Amount IS NULL OR @Amount <= 0
        BEGIN
            SELECT 0 AS Success, N'Valid member and positive adjustment amount are required.' AS Message;
            RETURN;
        END

        IF @TypeId NOT IN (1, 2)
        BEGIN
            SELECT 0 AS Success, N'Invalid adjustment type. Expected Credit (1) or Debit (2).' AS Message;
            RETURN;
        END

        IF @Remarks IS NULL OR LTRIM(RTRIM(@Remarks)) = N''
        BEGIN
            SELECT 0 AS Success, N'Reason / remarks are required.' AS Message;
            RETURN;
        END

        DECLARE @ResolvedAdjUUID VARCHAR(36) = NULL;
        SELECT TOP 1 @ResolvedAdjUUID = U.UUID
        FROM dbo.Tb_User U WITH (NOLOCK)
        LEFT JOIN dbo.Tb_UserDesc UD WITH (NOLOCK) ON U.UUID = UD.UUID
        WHERE UD.UserID = @UserIdentifier OR U.UUID = @UserIdentifier;

        IF @ResolvedAdjUUID IS NULL
        BEGIN
            SELECT 0 AS Success, N'Target member not found.' AS Message;
            RETURN;
        END

        DECLARE @AdminDisplayName NVARCHAR(80) = N'Admin User';
        IF @AdminUUID IS NOT NULL
        BEGIN
            SELECT TOP 1 @AdminDisplayName = ISNULL(NULLIF(LTRIM(RTRIM(FullName)), N''), N'Admin User')
            FROM dbo.Tb_UserDesc WITH (NOLOCK)
            WHERE UUID = @AdminUUID;
        END

        -- Sanitize pipe characters inside metadata segments
        SET @AdminDisplayName = REPLACE(@AdminDisplayName, N'|', N'-');
        DECLARE @CleanSource NVARCHAR(40) = REPLACE(ISNULL(NULLIF(LTRIM(RTRIM(@SourceFilter)), ''), N'Admin'), N'|', N'-');
        DECLARE @CleanRef    NVARCHAR(50) = REPLACE(ISNULL(NULLIF(LTRIM(RTRIM(@ReferenceId)), N''), N''), N'|', N'-');
        DECLARE @CleanRemarks NVARCHAR(255) = LTRIM(RTRIM(@Remarks));

        BEGIN TRY
            BEGIN TRANSACTION;

            DECLARE @AdjWalletId INT = NULL;
            DECLARE @CurBal DECIMAL(18,2) = 0.00;

            SELECT TOP 1 @AdjWalletId = Id, @CurBal = CurrentBalance
            FROM dbo.Tb_Wallet WITH (UPDLOCK, HOLDLOCK)
            WHERE UUID = @ResolvedAdjUUID AND IsActive = 1;

            IF @AdjWalletId IS NULL
            BEGIN
                IF @TypeId = 2
                BEGIN
                    ROLLBACK TRANSACTION;
                    SELECT 0 AS Success, N'Member does not have an active wallet with balance for Debit.' AS Message;
                    RETURN;
                END

                DECLARE @InsW TABLE (WalletId INT);
                INSERT INTO dbo.Tb_Wallet (UUID, CurrentBalance, TotalEarned, TotalWithdrawn, IsActive, CreatedDate, ModifiedDate)
                OUTPUT INSERTED.Id INTO @InsW
                VALUES (@ResolvedAdjUUID, 0.00, 0.00, 0.00, 1, GETDATE(), GETDATE());

                SELECT TOP 1 @AdjWalletId = WalletId FROM @InsW;
                DECLARE @WNum VARCHAR(100) = 'EV_WLT_' + RIGHT('00' + CAST(@AdjWalletId AS VARCHAR(10)), 2) + '_' + FORMAT(GETDATE(), 'ddMMyyyy');
                UPDATE dbo.Tb_Wallet SET WalletNumber = @WNum WHERE Id = @AdjWalletId;
                SET @CurBal = 0.00;
            END

            IF @TypeId = 2 AND @CurBal < @Amount
            BEGIN
                ROLLBACK TRANSACTION;
                SELECT 0 AS Success, N'Debit amount exceeds the member''s current available wallet balance.' AS Message;
                RETURN;
            END

            UPDATE dbo.Tb_Wallet
            SET CurrentBalance = CASE WHEN @TypeId = 1 THEN CurrentBalance + @Amount ELSE CurrentBalance - @Amount END,
                TotalEarned    = CASE WHEN @TypeId = 1 THEN TotalEarned + @Amount ELSE TotalEarned END,
                ModifiedDate   = GETDATE()
            WHERE Id = @AdjWalletId;

            DECLARE @NextBal DECIMAL(18,2) = (SELECT CurrentBalance FROM dbo.Tb_Wallet WHERE Id = @AdjWalletId);

            -- Structured tag kept within NVARCHAR(255):
            -- [WADJ|Source|Completed|AdminName|RefId] Remarks
            DECLARE @MetaHeader NVARCHAR(160) =
                N'[WADJ|' + @CleanSource + N'|Completed|' + @AdminDisplayName
                + CASE WHEN @CleanRef <> N'' THEN N'|' + @CleanRef ELSE N'' END
                + N'] ';
            DECLARE @FinalDesc NVARCHAR(255) = LEFT(@MetaHeader + @CleanRemarks, 255);

            DECLARE @InsWT TABLE (TransactionId INT);
            INSERT INTO dbo.Tb_WalletTransaction (WalletId, UUID, TransactionTypeId, Amount, ClosingBalance, Description, TransactionDate)
            OUTPUT INSERTED.TransactionId INTO @InsWT
            VALUES (@AdjWalletId, @ResolvedAdjUUID, @TypeId, @Amount, @NextBal, @FinalDesc, GETDATE());

            DECLARE @CreatedTxId INT = (SELECT TOP 1 TransactionId FROM @InsWT);

            COMMIT TRANSACTION;

            SELECT
                1 AS Success,
                N'Wallet adjustment applied successfully.' AS Message,
                @CreatedTxId AS TransactionId,
                @NextBal AS NewAvailableBalance;
        END TRY
        BEGIN CATCH
            IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
            SELECT 0 AS Success, ERROR_MESSAGE() AS Message;
        END CATCH

        RETURN;
    END

    -- =========================================================================
    -- ACTION 7: COMPLETE PENDING WALLET ADJUSTMENT
    -- =========================================================================
    ELSE IF @ActionType = 7
    BEGIN
        IF @AdjustmentTxId IS NULL OR @AdjustmentTxId <= 0
        BEGIN
            SELECT 0 AS Success, N'Valid adjustment ID is required.' AS Message;
            RETURN;
        END

        BEGIN TRY
            BEGIN TRANSACTION;

            DECLARE
                @PendUUID     VARCHAR(36),
                @PendWalletId INT,
                @PendTypeId   INT,
                @PendAmount   DECIMAL(18,2),
                @PendDesc     NVARCHAR(255);

            SELECT TOP 1
                @PendUUID = UUID,
                @PendWalletId = WalletId,
                @PendTypeId = TransactionTypeId,
                @PendAmount = Amount,
                @PendDesc = Description
            FROM dbo.Tb_WalletTransaction WITH (UPDLOCK, HOLDLOCK)
            WHERE TransactionId = @AdjustmentTxId;

            IF @PendUUID IS NULL
            BEGIN
                ROLLBACK TRANSACTION;
                SELECT 0 AS Success, N'Adjustment record not found.' AS Message;
                RETURN;
            END

            IF @PendDesc NOT LIKE N'%|Pending|%'
            BEGIN
                ROLLBACK TRANSACTION;
                SELECT 1 AS Success, N'Adjustment is already completed.' AS Message;
                RETURN;
            END

            DECLARE @CurrAvail DECIMAL(18,2) = ISNULL((SELECT CurrentBalance FROM dbo.Tb_Wallet WHERE Id = @PendWalletId), 0.00);
            IF @PendTypeId = 2 AND @CurrAvail < @PendAmount
            BEGIN
                ROLLBACK TRANSACTION;
                SELECT 0 AS Success, N'Insufficient available balance to complete this debit adjustment.' AS Message;
                RETURN;
            END

            UPDATE dbo.Tb_Wallet
            SET CurrentBalance = CASE WHEN @PendTypeId = 1 THEN CurrentBalance + @PendAmount ELSE CurrentBalance - @PendAmount END,
                TotalEarned    = CASE WHEN @PendTypeId = 1 THEN TotalEarned + @PendAmount ELSE TotalEarned END,
                ModifiedDate   = GETDATE()
            WHERE Id = @PendWalletId;

            DECLARE @UpdatedBal DECIMAL(18,2) = (SELECT CurrentBalance FROM dbo.Tb_Wallet WHERE Id = @PendWalletId);

            UPDATE dbo.Tb_WalletTransaction
            SET Description = LEFT(REPLACE(@PendDesc, N'|Pending|', N'|Completed|'), 255),
                ClosingBalance = @UpdatedBal
            WHERE TransactionId = @AdjustmentTxId;

            COMMIT TRANSACTION;
            SELECT 1 AS Success, N'Adjustment marked as Completed.' AS Message;
        END TRY
        BEGIN CATCH
            IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
            SELECT 0 AS Success, ERROR_MESSAGE() AS Message;
        END CATCH

        RETURN;
    END

    -- =========================================================================
    -- ACTION 8: WALLET AUDIT HISTORY
    -- =========================================================================
    ELSE IF @ActionType = 8
    BEGIN
        SELECT
            WT.TransactionId AS RawId,
            WT.UUID,
            ISNULL(UD.UserID, WT.UUID) AS MemberId,
            ISNULL(U.FullName, ISNULL(UD.FullName, 'Member')) AS FullName,
            U.EmailAddress,
            UD.ProfilePicturePath,
            WT.TransactionTypeId AS TypeId,
            WT.Amount,
            CASE
                WHEN WT.TransactionTypeId = 1 THEN WT.ClosingBalance - WT.Amount
                ELSE WT.ClosingBalance + WT.Amount
            END AS BalanceBefore,
            WT.ClosingBalance AS BalanceAfter,
            WT.Description AS RawDescription,
            WT.TransactionDate AS LogDate,
            CASE
                WHEN WT.Description LIKE N'%![WADJ|Campaign|%' ESCAPE N'!' THEN 'Campaign'
                WHEN WT.Description LIKE N'%![WADJ|Support|%' ESCAPE N'!' THEN 'Support'
                WHEN WT.Description LIKE N'%![WADJ|System Correction|%' ESCAPE N'!' THEN 'System Correction'
                WHEN WT.Description LIKE N'%![WADJ|%' ESCAPE N'!' OR WT.Description LIKE N'%![ADJ|%' ESCAPE N'!' OR WT.Description LIKE N'%Adjustment%' THEN 'Admin'
                WHEN WT.Description LIKE N'%Commission%' OR WT.Description LIKE N'%Referral%' THEN 'Commission Engine'
                WHEN WT.Description LIKE N'%Payout%' OR WT.Description LIKE N'%Withdraw%' THEN 'Payout System'
                ELSE 'System Engine'
            END AS WalletSource
        INTO #WalletAuditBase
        FROM dbo.Tb_WalletTransaction WT WITH (NOLOCK)
        LEFT JOIN dbo.Tb_User U WITH (NOLOCK) ON WT.UUID = U.UUID
        LEFT JOIN dbo.Tb_UserDesc UD WITH (NOLOCK) ON WT.UUID = UD.UUID;

        -- Result Set 1: Global Audit Summary KPIs
        SELECT
            COUNT(*) AS TotalAuditLogs,
            ISNULL(SUM(CASE WHEN TypeId = 1 THEN 1 ELSE 0 END), 0) AS CreditLogs,
            ISNULL(SUM(CASE WHEN TypeId = 2 THEN 1 ELSE 0 END), 0) AS DebitLogs,
            COUNT(DISTINCT UUID) AS UniqueUsers
        FROM #WalletAuditBase;

        -- Result Set 2: Filtered & Paginated Audit Logs
        SELECT *, COUNT(*) OVER() AS FilteredCount
        FROM #WalletAuditBase
        WHERE (@TypeId IS NULL OR TypeId = @TypeId)
          AND (@SourceClean IS NULL OR WalletSource = @SourceClean)
          AND (
              @ActorClean IS NULL
              OR RawDescription LIKE N'%|' + @ActorClean + N'|%'
              OR RawDescription LIKE N'%|' + @ActorClean + N']%'
              OR (
                  @ActorClean = N'System'
                  AND RawDescription NOT LIKE N'%![WADJ|%' ESCAPE N'!'
                  AND RawDescription NOT LIKE N'%![ADJ|%' ESCAPE N'!'
              )
              OR (
                  @ActorClean = N'Admin User'
                  AND (RawDescription LIKE N'%![ADJ|%' ESCAPE N'!' OR RawDescription LIKE N'%|Admin User|%')
              )
          )
          AND (@StartBound IS NULL OR LogDate >= @StartBound)
          AND (@EndBound IS NULL OR LogDate <= @EndBound)
          AND (@MinAmount IS NULL OR Amount >= @MinAmount)
          AND (@MaxAmount IS NULL OR Amount <= @MaxAmount)
          AND (
              @SearchClean IS NULL
              OR ('WA' + RIGHT('00000000' + CAST(RawId AS VARCHAR(20)), 8)) LIKE N'%' + @SearchClean + N'%'
              OR MemberId LIKE N'%' + @SearchClean + N'%'
              OR FullName LIKE N'%' + @SearchClean + N'%'
              OR ISNULL(EmailAddress, '') LIKE N'%' + @SearchClean + N'%'
              OR RawDescription LIKE N'%' + @SearchClean + N'%'
          )
        ORDER BY LogDate DESC, RawId DESC
        OFFSET (@PageNumber - 1) * @PageSize ROWS
        FETCH NEXT @PageSize ROWS ONLY;

        -- Result Set 3: Distinct Wallet Sources
        SELECT DISTINCT WalletSource AS SourceName
        FROM #WalletAuditBase
        ORDER BY WalletSource ASC;

        -- Result Set 4: Actor Options
        SELECT DISTINCT ISNULL(NULLIF(LTRIM(RTRIM(FullName)), N''), N'Admin User') AS ActorName
        FROM dbo.Tb_UserDesc WITH (NOLOCK)
        WHERE RoleID = 1
        ORDER BY ActorName ASC;

        DROP TABLE #WalletAuditBase;
        RETURN;
    END
END
GO
