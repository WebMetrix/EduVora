/*
===============================================================================
  EduVora Admin Panel - Reports & Analytics Stored Procedure
  Target Database : QADevEduvora (SQL Server)
  Notes           : Run manually in SSMS. Read-only analytics across existing tables.
  Action Types    :
    1  = Business Overview (KPIs, Platform Overview Trend, User Distribution)
    2  = User Distribution Modal & User Details Report Modal
    3  = User & Growth Reports
    4  = Sales & Revenue Reports
    5  = Network & Referral Reports
    6  = Commission Reports
    7  = Wallet & Payout Reports
    8  = Payment & Refund Reports
    9  = KYC & Compliance Reports
    10 = Rank & Achievement Reports
    11 = Product & Engagement Reports
===============================================================================
*/

CREATE OR ALTER PROCEDURE dbo.EV_AdminManageReports
    @ActionType       INT,
    @DateRange        INT           = 0,    -- 0=All Time, 1=Last 7 Days, 2=Last 30 Days, 3=Last 90 Days
    @StartDate        DATETIME      = NULL,
    @EndDate          DATETIME      = NULL,
    @Granularity      INT           = 3,    -- 1=Daily, 2=Weekly, 3=Monthly
    @Search           NVARCHAR(200) = NULL,
    @PackageId        INT           = NULL,
    @RankId           INT           = NULL,
    @AchievementId    INT           = NULL,
    @StatusId         INT           = NULL,
    @StatusName       NVARCHAR(64)  = NULL,
    @Level            INT           = NULL,
    @PaymentMethod    NVARCHAR(64)  = NULL,
    @TransactionType  NVARCHAR(64)  = NULL,
    @IdentityTypeId   INT           = NULL,
    @ProductType      NVARCHAR(64)  = NULL,
    @UserUUID         VARCHAR(36)   = NULL,
    @PageNumber       INT           = 1,
    @PageSize         INT           = 10
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @NowUtc      DATETIME = SYSUTCDATETIME();
    DECLARE @StartBound  DATETIME = @StartDate;
    DECLARE @EndBound    DATETIME = ISNULL(@EndDate, @NowUtc);
    DECLARE @PrevStart   DATETIME = NULL;
    DECLARE @PrevEnd     DATETIME = NULL;

    IF @StartBound IS NULL
    BEGIN
        IF @DateRange = 1 SET @StartBound = DATEADD(DAY, -7, @EndBound);
        ELSE IF @DateRange = 2 SET @StartBound = DATEADD(DAY, -30, @EndBound);
        ELSE IF @DateRange = 3 SET @StartBound = DATEADD(DAY, -90, @EndBound);
    END;

    IF @StartBound IS NOT NULL
    BEGIN
        DECLARE @SpanDays INT = DATEDIFF(DAY, @StartBound, @EndBound);
        IF @SpanDays < 1 SET @SpanDays = 1;
        SET @PrevEnd = @StartBound;
        SET @PrevStart = DATEADD(DAY, -@SpanDays, @PrevEnd);
    END;

    DECLARE @CleanSearch NVARCHAR(200) = NULLIF(LTRIM(RTRIM(ISNULL(@Search, N''))), N'');
    DECLARE @CleanStatus NVARCHAR(64)  = NULLIF(LTRIM(RTRIM(ISNULL(@StatusName, N''))), N'');
    DECLARE @CleanMethod NVARCHAR(64)  = NULLIF(LTRIM(RTRIM(ISNULL(@PaymentMethod, N''))), N'');
    DECLARE @CleanTxType NVARCHAR(64)  = NULLIF(LTRIM(RTRIM(ISNULL(@TransactionType, N''))), N'');
    DECLARE @CleanPType  NVARCHAR(64)  = NULLIF(LTRIM(RTRIM(ISNULL(@ProductType, N''))), N'');
    IF @CleanStatus = N'all' SET @CleanStatus = NULL;
    IF @CleanMethod = N'all' SET @CleanMethod = NULL;
    IF @CleanTxType = N'all' SET @CleanTxType = NULL;
    IF @CleanPType  = N'all' SET @CleanPType  = NULL;

    IF @PageNumber < 1 SET @PageNumber = 1;
    IF @PageSize < 1 SET @PageSize = 10;
    DECLARE @Offset INT = (@PageNumber - 1) * @PageSize;

    -- =========================================================================
    -- ACTION 1: BUSINESS OVERVIEW
    -- =========================================================================
    IF @ActionType = 1
    BEGIN
        DECLARE @TotalUsers     INT = 0, @PrevUsers     INT = 0;
        DECLARE @TotalOrders    INT = 0, @PrevOrders    INT = 0;
        DECLARE @TotalRevenue   DECIMAL(18, 2) = 0, @PrevRevenue DECIMAL(18, 2) = 0;
        DECLARE @TotalReferrals INT = 0, @PrevReferrals INT = 0;

        SELECT @TotalUsers = COUNT(*)
        FROM dbo.Tb_User WITH (NOLOCK)
        WHERE (@StartBound IS NULL OR (CreatedDate >= @StartBound AND CreatedDate <= @EndBound));

        SELECT @TotalOrders = COUNT(*),
               @TotalRevenue = ISNULL(SUM(CASE WHEN TRY_CAST(OrderStatusId AS INT) = 2 THEN TotalAmount ELSE 0 END), 0)
        FROM dbo.Tb_Order WITH (NOLOCK)
        WHERE (@StartBound IS NULL OR (OrderDate >= @StartBound AND OrderDate <= @EndBound));

        SELECT @TotalReferrals = COUNT(*)
        FROM dbo.Tb_Referral WITH (NOLOCK)
        WHERE (@StartBound IS NULL OR (RegistrationDate >= @StartBound AND RegistrationDate <= @EndBound));

        IF @PrevStart IS NOT NULL
        BEGIN
            SELECT @PrevUsers = COUNT(*)
            FROM dbo.Tb_User WITH (NOLOCK)
            WHERE CreatedDate >= @PrevStart AND CreatedDate < @PrevEnd;

            SELECT @PrevOrders = COUNT(*),
                   @PrevRevenue = ISNULL(SUM(CASE WHEN TRY_CAST(OrderStatusId AS INT) = 2 THEN TotalAmount ELSE 0 END), 0)
            FROM dbo.Tb_Order WITH (NOLOCK)
            WHERE OrderDate >= @PrevStart AND OrderDate < @PrevEnd;

            SELECT @PrevReferrals = COUNT(*)
            FROM dbo.Tb_Referral WITH (NOLOCK)
            WHERE RegistrationDate >= @PrevStart AND RegistrationDate < @PrevEnd;
        END;

        -- Result Set 1: KPIs
        SELECT
            @TotalUsers     AS TotalUsers,
            @PrevUsers      AS PrevUsers,
            @TotalOrders    AS TotalOrders,
            @PrevOrders     AS PrevOrders,
            @TotalRevenue   AS TotalRevenue,
            @PrevRevenue    AS PrevRevenue,
            @TotalReferrals AS TotalReferrals,
            @PrevReferrals  AS PrevReferrals,
            @StartBound     AS RangeStart,
            @EndBound       AS RangeEnd;

        -- Result Set 2: Platform Overview Trend (Daily for 7/30d, Weekly for 90d, Monthly for All Time)
        IF @DateRange IN (1, 2)
        BEGIN
            ;WITH RegDaily AS (
                SELECT CAST(CreatedDate AS DATE) AS BucketDate, COUNT(*) AS RegCount
                FROM dbo.Tb_User WITH (NOLOCK)
                WHERE CreatedDate >= @StartBound AND CreatedDate <= @EndBound
                GROUP BY CAST(CreatedDate AS DATE)
            ),
            OrdDaily AS (
                SELECT
                    CAST(OrderDate AS DATE) AS BucketDate,
                    SUM(CASE WHEN TRY_CAST(OrderStatusId AS INT) = 2 THEN 1 ELSE 0 END) AS PurchaseCount,
                    SUM(CASE WHEN TRY_CAST(OrderStatusId AS INT) = 2 THEN TotalAmount ELSE 0 END) AS RevAmount
                FROM dbo.Tb_Order WITH (NOLOCK)
                WHERE OrderDate >= @StartBound AND OrderDate <= @EndBound
                GROUP BY CAST(OrderDate AS DATE)
            ),
            AllDates AS (
                SELECT BucketDate FROM RegDaily
                UNION
                SELECT BucketDate FROM OrdDaily
            )
            SELECT
                CONVERT(VARCHAR(10), A.BucketDate, 120) AS BucketKey,
                FORMAT(A.BucketDate, 'dd MMM') AS Label,
                ISNULL(R.RegCount, 0) AS Registrations,
                ISNULL(O.PurchaseCount, 0) AS Purchases,
                ISNULL(O.RevAmount, 0) AS Revenue
            FROM AllDates A
            LEFT JOIN RegDaily R ON R.BucketDate = A.BucketDate
            LEFT JOIN OrdDaily O ON O.BucketDate = A.BucketDate
            ORDER BY A.BucketDate ASC;
        END
        ELSE IF @DateRange = 3
        BEGIN
            ;WITH RegWeekly AS (
                SELECT DATEADD(DAY, 1 - DATEPART(WEEKDAY, CreatedDate), CAST(CreatedDate AS DATE)) AS WeekStart, COUNT(*) AS RegCount
                FROM dbo.Tb_User WITH (NOLOCK)
                WHERE CreatedDate >= @StartBound AND CreatedDate <= @EndBound
                GROUP BY DATEADD(DAY, 1 - DATEPART(WEEKDAY, CreatedDate), CAST(CreatedDate AS DATE))
            ),
            OrdWeekly AS (
                SELECT
                    DATEADD(DAY, 1 - DATEPART(WEEKDAY, OrderDate), CAST(OrderDate AS DATE)) AS WeekStart,
                    SUM(CASE WHEN TRY_CAST(OrderStatusId AS INT) = 2 THEN 1 ELSE 0 END) AS PurchaseCount,
                    SUM(CASE WHEN TRY_CAST(OrderStatusId AS INT) = 2 THEN TotalAmount ELSE 0 END) AS RevAmount
                FROM dbo.Tb_Order WITH (NOLOCK)
                WHERE OrderDate >= @StartBound AND OrderDate <= @EndBound
                GROUP BY DATEADD(DAY, 1 - DATEPART(WEEKDAY, OrderDate), CAST(OrderDate AS DATE))
            ),
            AllWeeks AS (
                SELECT WeekStart FROM RegWeekly
                UNION
                SELECT WeekStart FROM OrdWeekly
            )
            SELECT
                CONVERT(VARCHAR(10), A.WeekStart, 120) AS BucketKey,
                FORMAT(A.WeekStart, 'dd MMM') AS Label,
                ISNULL(R.RegCount, 0) AS Registrations,
                ISNULL(O.PurchaseCount, 0) AS Purchases,
                ISNULL(O.RevAmount, 0) AS Revenue
            FROM AllWeeks A
            LEFT JOIN RegWeekly R ON R.WeekStart = A.WeekStart
            LEFT JOIN OrdWeekly O ON O.WeekStart = A.WeekStart
            ORDER BY A.WeekStart ASC;
        END
        ELSE
        BEGIN
            ;WITH RegMonthly AS (
                SELECT DATEFROMPARTS(YEAR(CreatedDate), MONTH(CreatedDate), 1) AS MonthStart, COUNT(*) AS RegCount
                FROM dbo.Tb_User WITH (NOLOCK)
                GROUP BY DATEFROMPARTS(YEAR(CreatedDate), MONTH(CreatedDate), 1)
            ),
            OrdMonthly AS (
                SELECT
                    DATEFROMPARTS(YEAR(OrderDate), MONTH(OrderDate), 1) AS MonthStart,
                    SUM(CASE WHEN TRY_CAST(OrderStatusId AS INT) = 2 THEN 1 ELSE 0 END) AS PurchaseCount,
                    SUM(CASE WHEN TRY_CAST(OrderStatusId AS INT) = 2 THEN TotalAmount ELSE 0 END) AS RevAmount
                FROM dbo.Tb_Order WITH (NOLOCK)
                GROUP BY DATEFROMPARTS(YEAR(OrderDate), MONTH(OrderDate), 1)
            ),
            AllMonths AS (
                SELECT MonthStart FROM RegMonthly
                UNION
                SELECT MonthStart FROM OrdMonthly
            )
            SELECT
                CONVERT(VARCHAR(7), A.MonthStart, 120) AS BucketKey,
                FORMAT(A.MonthStart, 'MMM yyyy') AS Label,
                ISNULL(R.RegCount, 0) AS Registrations,
                ISNULL(O.PurchaseCount, 0) AS Purchases,
                ISNULL(O.RevAmount, 0) AS Revenue
            FROM AllMonths A
            LEFT JOIN RegMonthly R ON R.MonthStart = A.MonthStart
            LEFT JOIN OrdMonthly O ON O.MonthStart = A.MonthStart
            ORDER BY A.MonthStart ASC;
        END;

        -- Result Set 3: User Distribution Donut (strictly DB-driven status buckets)
        SELECT
            U.UUID,
            CASE
                WHEN U.IsActive = 0 THEN N'Inactive Users'
                WHEN ISNULL(U.IsKYCVerified, 0) = 1 OR K.KYCStatusId = 2 THEN N'Active Users'
                ELSE N'Pending (KYC)'
            END AS BucketName
        INTO #OverviewUserDist
        FROM dbo.Tb_User U WITH (NOLOCK)
        OUTER APPLY (
            SELECT TOP 1 KYCStatusId
            FROM dbo.Tb_UserKYC UK WITH (NOLOCK)
            WHERE UK.UUID = U.UUID
            ORDER BY UK.SubmittedDate DESC, UK.KYCId DESC
        ) K
        WHERE (@StartBound IS NULL OR (U.CreatedDate >= @StartBound AND U.CreatedDate <= @EndBound));

        SELECT
            BucketName AS StatusLabel,
            COUNT(*) AS UserCount
        FROM #OverviewUserDist
        GROUP BY BucketName
        ORDER BY UserCount DESC, BucketName ASC;

        DROP TABLE #OverviewUserDist;
        RETURN;
    END;

    -- =========================================================================
    -- ACTION 2: USER DISTRIBUTION MODAL & USER DETAILS REPORT MODAL
    -- =========================================================================
    IF @ActionType = 2
    BEGIN
        IF @UserUUID IS NOT NULL AND LTRIM(RTRIM(@UserUUID)) <> ''
        BEGIN
            DECLARE @TargetUUID VARCHAR(36) = LTRIM(RTRIM(@UserUUID));

            -- Result Set 1: User Profile + KYC + Wallet + Bank + Sponsor + Rank + Package
            SELECT TOP 1
                U.UUID,
                ISNULL(UD.UserID, U.UUID) AS UserID,
                ISNULL(NULLIF(LTRIM(RTRIM(U.FullName)), ''), UD.FullName) AS FullName,
                U.EmailAddress,
                ISNULL(U.MobileNumber, UD.MobileNumber) AS MobileNumber,
                UD.Gender,
                UD.DateOfBirth,
                UD.ProfilePicturePath,
                U.CreatedDate,
                U.IsActive,
                U.IsEmailVerified,
                U.SignupMethod,
                U.ReferralCode,
                UD.AddressLine1,
                UD.City,
                UD.State,
                UD.Country,
                UD.Pincode,
                ISNULL(KS.StatusName, CASE WHEN ISNULL(U.IsKYCVerified, 0) = 1 THEN N'Verified' ELSE N'Not Submitted' END) AS KYCStatusName,
                IT.IdentityTypeName,
                UK.IdentityProofNumber,
                UK.PanNumber,
                UK.ApplicationId AS KYCApplicationId,
                UK.SubmittedDate AS KYCSubmittedDate,
                UK.ModifiedDate AS KYCModifiedDate,
                ISNULL(W.CurrentBalance, 0) AS CurrentBalance,
                ISNULL(W.TotalEarned, 0) AS TotalEarned,
                ISNULL(W.TotalWithdrawn, 0) AS TotalWithdrawn,
                W.WalletNumber,
                B.BankName,
                B.AccountHolderName,
                B.AccountNumber,
                B.IFSCCode,
                P.PackageName,
                RM.RankName,
                SP.FullName AS SponsorName,
                SP.UserID AS SponsorUserID,
                (SELECT COUNT(*) FROM dbo.Tb_Referral R1 WITH (NOLOCK) WHERE R1.SponsorUUId = U.UUID AND R1.ReferralLevel = 1) AS Level1Count,
                (SELECT COUNT(*) FROM dbo.Tb_Referral R2 WITH (NOLOCK) WHERE R2.SponsorUUId = U.UUID AND R2.ReferralLevel = 2) AS Level2Count
            FROM dbo.Tb_User U WITH (NOLOCK)
            LEFT JOIN dbo.Tb_UserDesc UD WITH (NOLOCK) ON UD.UUID = U.UUID
            OUTER APPLY (
                SELECT TOP 1 KYCStatusId, IdentityTypeId, IdentityProofNumber, PanNumber, ApplicationId, SubmittedDate, ModifiedDate
                FROM dbo.Tb_UserKYC UK1 WITH (NOLOCK)
                WHERE UK1.UUID = U.UUID
                ORDER BY UK1.SubmittedDate DESC, UK1.KYCId DESC
            ) UK
            LEFT JOIN dbo.Tb_KYCStatusMaster KS WITH (NOLOCK) ON KS.KYCStatusId = UK.KYCStatusId
            LEFT JOIN dbo.Tb_IdentityTypeMaster IT WITH (NOLOCK) ON IT.IdentityTypeId = UK.IdentityTypeId
            LEFT JOIN dbo.Tb_Wallet W WITH (NOLOCK) ON W.UUID = U.UUID AND W.IsActive = 1
            OUTER APPLY (
                SELECT TOP 1 BankName, AccountHolderName, AccountNumber, IFSCCode
                FROM dbo.Tb_BankInfo BI WITH (NOLOCK)
                WHERE BI.UUID = U.UUID
                ORDER BY BI.ModifiedDate DESC, BI.CreatedDate DESC
            ) B
            OUTER APPLY (
                SELECT TOP 1 PK.PackageName
                FROM dbo.Tb_UserPackage UP WITH (NOLOCK)
                JOIN dbo.Tb_Package PK WITH (NOLOCK) ON PK.PackageId = UP.PackageId
                WHERE UP.UUID = U.UUID AND UP.IsActive = 1
                ORDER BY UP.PurchaseDate DESC, UP.UserPackageId DESC
            ) P
            OUTER APPLY (
                SELECT TOP 1 RM1.RankName
                FROM dbo.Tb_UserRank UR WITH (NOLOCK)
                JOIN dbo.Tb_RankMaster RM1 WITH (NOLOCK) ON RM1.RankId = UR.RankId
                WHERE UR.UserId = U.UUID OR (UD.UserID IS NOT NULL AND UR.UserId = UD.UserID)
                ORDER BY UR.AchievedDate DESC, UR.UserRankId DESC
            ) RM
            OUTER APPLY (
                SELECT TOP 1 SU.FullName, SUD.UserID
                FROM dbo.Tb_Referral RF WITH (NOLOCK)
                JOIN dbo.Tb_User SU WITH (NOLOCK) ON SU.UUID = RF.SponsorUUId
                LEFT JOIN dbo.Tb_UserDesc SUD WITH (NOLOCK) ON SUD.UUID = SU.UUID
                WHERE RF.ReferredUserId = U.UUID
                ORDER BY RF.ReferralId DESC
            ) SP
            WHERE U.UUID = @TargetUUID;

            -- Result Set 2: Orders
            SELECT TOP 25
                O.OrderId,
                O.OrderNumber,
                ISNULL(PK.PackageName, N'Package') AS PackageName,
                O.TotalAmount,
                O.GSTAmount,
                O.PaymentMethod,
                O.OrderDate,
                ISNULL(OS.StatusName, N'Unknown') AS StatusName
            FROM dbo.Tb_Order O WITH (NOLOCK)
            LEFT JOIN dbo.Tb_OrderStatus OS WITH (NOLOCK) ON OS.OrderStatusId = TRY_CAST(O.OrderStatusId AS INT)
            OUTER APPLY (
                SELECT TOP 1 P.PackageName
                FROM dbo.Tb_OrderItem OI WITH (NOLOCK)
                JOIN dbo.Tb_Package P WITH (NOLOCK) ON P.PackageId = OI.PackageId
                WHERE OI.OrderId = O.OrderId
            ) PK
            WHERE O.UUID = @TargetUUID
            ORDER BY O.OrderDate DESC, O.OrderId DESC;

            -- Result Set 3: Wallet Transactions
            SELECT TOP 25
                WT.TransactionId,
                ISNULL(TTM.TransactionTypeName, N'Transaction') AS TransactionTypeName,
                WT.TransactionTypeId,
                WT.Amount,
                WT.ClosingBalance,
                WT.Description,
                WT.TransactionDate
            FROM dbo.Tb_WalletTransaction WT WITH (NOLOCK)
            LEFT JOIN dbo.Tb_TransactionTypeMaster TTM WITH (NOLOCK) ON TTM.TransactionTypeId = WT.TransactionTypeId
            WHERE WT.UUID = @TargetUUID
            ORDER BY WT.TransactionDate DESC, WT.TransactionId DESC;

            -- Result Set 4: Referrals Made
            SELECT TOP 25
                RF.ReferralId,
                ISNULL(RU.FullName, N'Member') AS ReferredName,
                ISNULL(RUD.UserID, RF.ReferredUserId) AS ReferredUserID,
                RF.ReferralLevel,
                ISNULL(RSM.StatusName, N'Pending') AS StatusName,
                RF.RegistrationDate
            FROM dbo.Tb_Referral RF WITH (NOLOCK)
            LEFT JOIN dbo.Tb_User RU WITH (NOLOCK) ON RU.UUID = RF.ReferredUserId
            LEFT JOIN dbo.Tb_UserDesc RUD WITH (NOLOCK) ON RUD.UUID = RF.ReferredUserId
            LEFT JOIN dbo.Tb_ReferralStatusMaster RSM WITH (NOLOCK) ON RSM.StatusId = RF.StatusId
            WHERE RF.SponsorUUId = @TargetUUID
            ORDER BY RF.RegistrationDate DESC, RF.ReferralId DESC;

            -- Result Set 5: Activity Logs
            SELECT TOP 25
                ID,
                SessionId,
                MacID,
                LogInAt,
                LogOutAt
            FROM dbo.Tb_AuditLogInfo WITH (NOLOCK)
            WHERE UUID = @TargetUUID
            ORDER BY LogInAt DESC, ID DESC;

            RETURN;
        END;

        -- Build scoped User Distribution Base
        SELECT
            U.UUID,
            ISNULL(UD.UserID, U.UUID) AS UserID,
            ISNULL(NULLIF(LTRIM(RTRIM(U.FullName)), ''), UD.FullName) AS FullName,
            U.EmailAddress,
            ISNULL(U.MobileNumber, UD.MobileNumber) AS MobileNumber,
            UD.Gender,
            UD.DateOfBirth,
            UD.ProfilePicturePath,
            U.CreatedDate,
            U.IsActive,
            PKG.PackageId,
            ISNULL(PKG.PackageName, N'No Package') AS PackageName,
            RNK.RankId,
            ISNULL(RNK.RankName, N'No Rank') AS RankName,
            ISNULL(KS.StatusName, CASE WHEN ISNULL(U.IsKYCVerified, 0) = 1 THEN N'Verified' ELSE N'Not Submitted' END) AS KYCStatus,
            CASE
                WHEN U.IsActive = 0 THEN N'Inactive'
                WHEN ISNULL(U.IsKYCVerified, 0) = 1 OR UK.KYCStatusId = 2 THEN N'Active'
                ELSE N'Pending'
            END AS AccountStatus,
            SP.UserID AS SponsorUserID,
            ISNULL(W.CurrentBalance, 0) AS WalletBalance
        INTO #UserDistBase
        FROM dbo.Tb_User U WITH (NOLOCK)
        LEFT JOIN dbo.Tb_UserDesc UD WITH (NOLOCK) ON UD.UUID = U.UUID
        OUTER APPLY (
            SELECT TOP 1 UK1.KYCStatusId
            FROM dbo.Tb_UserKYC UK1 WITH (NOLOCK)
            WHERE UK1.UUID = U.UUID
            ORDER BY UK1.SubmittedDate DESC, UK1.KYCId DESC
        ) UK
        LEFT JOIN dbo.Tb_KYCStatusMaster KS WITH (NOLOCK) ON KS.KYCStatusId = UK.KYCStatusId
        OUTER APPLY (
            SELECT TOP 1 UP.PackageId, P.PackageName
            FROM dbo.Tb_UserPackage UP WITH (NOLOCK)
            JOIN dbo.Tb_Package P WITH (NOLOCK) ON P.PackageId = UP.PackageId
            WHERE UP.UUID = U.UUID AND UP.IsActive = 1
            ORDER BY UP.PurchaseDate DESC, UP.UserPackageId DESC
        ) PKG
        OUTER APPLY (
            SELECT TOP 1 UR.RankId, RM.RankName
            FROM dbo.Tb_UserRank UR WITH (NOLOCK)
            JOIN dbo.Tb_RankMaster RM WITH (NOLOCK) ON RM.RankId = UR.RankId
            WHERE UR.UserId = U.UUID OR (UD.UserID IS NOT NULL AND UR.UserId = UD.UserID)
            ORDER BY UR.AchievedDate DESC, UR.UserRankId DESC
        ) RNK
        OUTER APPLY (
            SELECT TOP 1 ISNULL(SUD.UserID, RF.SponsorUUId) AS UserID
            FROM dbo.Tb_Referral RF WITH (NOLOCK)
            LEFT JOIN dbo.Tb_UserDesc SUD WITH (NOLOCK) ON SUD.UUID = RF.SponsorUUId
            WHERE RF.ReferredUserId = U.UUID
            ORDER BY RF.ReferralId DESC
        ) SP
        LEFT JOIN dbo.Tb_Wallet W WITH (NOLOCK) ON W.UUID = U.UUID AND W.IsActive = 1
        WHERE (@StartBound IS NULL OR (U.CreatedDate >= @StartBound AND U.CreatedDate <= @EndBound));

        SELECT *
        INTO #UserDistFiltered
        FROM #UserDistBase
        WHERE (@PackageId IS NULL OR PackageId = @PackageId)
          AND (@RankId IS NULL OR RankId = @RankId)
          AND (@CleanStatus IS NULL OR AccountStatus = @CleanStatus)
          AND (@CleanSearch IS NULL
              OR FullName LIKE N'%' + @CleanSearch + N'%'
              OR EmailAddress LIKE N'%' + @CleanSearch + N'%'
              OR UserID LIKE N'%' + @CleanSearch + N'%');

        -- Result Set 1: Stats
        SELECT
            COUNT(*) AS TotalUsers,
            ISNULL(SUM(CASE WHEN AccountStatus = N'Active' THEN 1 ELSE 0 END), 0) AS ActiveUsers,
            ISNULL(SUM(CASE WHEN AccountStatus = N'Inactive' THEN 1 ELSE 0 END), 0) AS InactiveUsers,
            ISNULL(SUM(CASE WHEN AccountStatus = N'Pending' THEN 1 ELSE 0 END), 0) AS PendingUsers
        FROM #UserDistFiltered;

        -- Result Set 2: Status Trend (grouped by Month for All Time, Day for bounded)
        IF @StartBound IS NULL
        BEGIN
            SELECT
                FORMAT(DATEFROMPARTS(YEAR(CreatedDate), MONTH(CreatedDate), 1), 'MMM yyyy') AS Label,
                ISNULL(SUM(CASE WHEN AccountStatus = N'Active' THEN 1 ELSE 0 END), 0) AS ActiveCount,
                ISNULL(SUM(CASE WHEN AccountStatus = N'Inactive' THEN 1 ELSE 0 END), 0) AS InactiveCount,
                ISNULL(SUM(CASE WHEN AccountStatus = N'Pending' THEN 1 ELSE 0 END), 0) AS PendingCount
            FROM #UserDistFiltered
            GROUP BY DATEFROMPARTS(YEAR(CreatedDate), MONTH(CreatedDate), 1)
            ORDER BY DATEFROMPARTS(YEAR(CreatedDate), MONTH(CreatedDate), 1) ASC;
        END
        ELSE
        BEGIN
            SELECT
                FORMAT(CAST(CreatedDate AS DATE), 'dd MMM') AS Label,
                ISNULL(SUM(CASE WHEN AccountStatus = N'Active' THEN 1 ELSE 0 END), 0) AS ActiveCount,
                ISNULL(SUM(CASE WHEN AccountStatus = N'Inactive' THEN 1 ELSE 0 END), 0) AS InactiveCount,
                ISNULL(SUM(CASE WHEN AccountStatus = N'Pending' THEN 1 ELSE 0 END), 0) AS PendingCount
            FROM #UserDistFiltered
            GROUP BY CAST(CreatedDate AS DATE)
            ORDER BY CAST(CreatedDate AS DATE) ASC;
        END;

        -- Result Set 3: Paginated User Rows
        SELECT
            *,
            (SELECT COUNT(*) FROM #UserDistFiltered) AS TotalRecords
        FROM #UserDistFiltered
        ORDER BY CreatedDate DESC
        OFFSET @Offset ROWS FETCH NEXT @PageSize ROWS ONLY;

        -- Result Set 4: DB Filter Options - Packages
        SELECT PackageId, PackageName FROM dbo.Tb_Package WITH (NOLOCK) WHERE IsActive = 1 ORDER BY Price ASC;
        -- Result Set 5: DB Filter Options - Ranks
        SELECT RankId, RankName FROM dbo.Tb_RankMaster WITH (NOLOCK) WHERE IsActive = 1 ORDER BY MinimumBusiness ASC;
        -- Result Set 6: DB Filter Options - Statuses present
        SELECT AccountStatus AS StatusName, COUNT(*) AS Cnt FROM #UserDistBase GROUP BY AccountStatus ORDER BY Cnt DESC;

        DROP TABLE #UserDistBase, #UserDistFiltered;
        RETURN;
    END;

    -- =========================================================================
    -- ACTION 3: USER & GROWTH REPORTS
    -- =========================================================================
    IF @ActionType = 3
    BEGIN
        SELECT
            U.UUID,
            U.CreatedDate,
            U.IsActive,
            PKG.PackageId,
            RNK.RankId,
            CASE
                WHEN U.IsActive = 0 THEN N'Inactive'
                WHEN ISNULL(U.IsKYCVerified, 0) = 1 OR UK.KYCStatusId = 2 THEN N'Active'
                ELSE N'Pending KYC'
            END AS AccountStatus
        INTO #GrowthBase
        FROM dbo.Tb_User U WITH (NOLOCK)
        LEFT JOIN dbo.Tb_UserDesc UD WITH (NOLOCK) ON UD.UUID = U.UUID
        OUTER APPLY (
            SELECT TOP 1 KYCStatusId FROM dbo.Tb_UserKYC UK1 WITH (NOLOCK) WHERE UK1.UUID = U.UUID ORDER BY UK1.SubmittedDate DESC, UK1.KYCId DESC
        ) UK
        OUTER APPLY (
            SELECT TOP 1 UP.PackageId FROM dbo.Tb_UserPackage UP WITH (NOLOCK) WHERE UP.UUID = U.UUID AND UP.IsActive = 1 ORDER BY UP.PurchaseDate DESC
        ) PKG
        OUTER APPLY (
            SELECT TOP 1 UR.RankId FROM dbo.Tb_UserRank UR WITH (NOLOCK) WHERE UR.UserId = U.UUID OR (UD.UserID IS NOT NULL AND UR.UserId = UD.UserID) ORDER BY UR.AchievedDate DESC
        ) RNK;

        SELECT *
        INTO #GrowthScoped
        FROM #GrowthBase
        WHERE (@PackageId IS NULL OR PackageId = @PackageId)
          AND (@RankId IS NULL OR RankId = @RankId)
          AND (@CleanStatus IS NULL OR AccountStatus = @CleanStatus);

        DECLARE @PeriodRegs INT = 0, @PrevPeriodRegs INT = 0;
        DECLARE @PeriodActs INT = 0, @PrevPeriodActs INT = 0;

        SELECT
            @PeriodRegs = COUNT(*),
            @PeriodActs = ISNULL(SUM(CASE WHEN IsActive = 1 THEN 1 ELSE 0 END), 0)
        FROM #GrowthScoped
        WHERE (@StartBound IS NULL OR (CreatedDate >= @StartBound AND CreatedDate <= @EndBound));

        IF @PrevStart IS NOT NULL
        BEGIN
            SELECT
                @PrevPeriodRegs = COUNT(*),
                @PrevPeriodActs = ISNULL(SUM(CASE WHEN IsActive = 1 THEN 1 ELSE 0 END), 0)
            FROM #GrowthScoped
            WHERE CreatedDate >= @PrevStart AND CreatedDate < @PrevEnd;
        END;

        -- Result Set 1: KPIs
        SELECT
            COUNT(*) AS TotalUsers,
            @PeriodRegs AS NewRegistrations,
            @PrevPeriodRegs AS PrevRegistrations,
            ISNULL(SUM(CASE WHEN AccountStatus = N'Active' THEN 1 ELSE 0 END), 0) AS ActiveUsers,
            ISNULL(SUM(CASE WHEN AccountStatus = N'Inactive' THEN 1 ELSE 0 END), 0) AS InactiveUsers,
            ISNULL(SUM(CASE WHEN AccountStatus = N'Pending KYC' THEN 1 ELSE 0 END), 0) AS PendingKycUsers,
            @PeriodActs AS PeriodActivations,
            @PrevPeriodActs AS PrevPeriodActivations,
            CASE WHEN @StartBound IS NOT NULL THEN DATEDIFF(DAY, @StartBound, @EndBound)
                 ELSE ISNULL(NULLIF(DATEDIFF(DAY, MIN(CreatedDate), MAX(CreatedDate)), 0), 1)
            END AS SpanDays
        FROM #GrowthScoped;

        -- Result Set 2: Distribution
        SELECT
            AccountStatus AS StatusLabel,
            COUNT(*) AS UserCount
        FROM #GrowthScoped
        WHERE (@StartBound IS NULL OR (CreatedDate >= @StartBound AND CreatedDate <= @EndBound))
        GROUP BY AccountStatus
        ORDER BY UserCount DESC;

        -- Result Set 3: Trend by Granularity (1=Daily, 2=Weekly, 3=Monthly)
        IF @Granularity = 1
        BEGIN
            SELECT
                FORMAT(CAST(CreatedDate AS DATE), 'dd MMM') AS Label,
                COUNT(*) AS Registrations,
                ISNULL(SUM(CASE WHEN IsActive = 1 THEN 1 ELSE 0 END), 0) AS Activations
            FROM #GrowthScoped
            WHERE (@StartBound IS NULL OR (CreatedDate >= @StartBound AND CreatedDate <= @EndBound))
            GROUP BY CAST(CreatedDate AS DATE)
            ORDER BY CAST(CreatedDate AS DATE) ASC;
        END
        ELSE IF @Granularity = 2
        BEGIN
            SELECT
                FORMAT(DATEADD(DAY, 1 - DATEPART(WEEKDAY, CreatedDate), CAST(CreatedDate AS DATE)), 'dd MMM yyyy') AS Label,
                COUNT(*) AS Registrations,
                ISNULL(SUM(CASE WHEN IsActive = 1 THEN 1 ELSE 0 END), 0) AS Activations
            FROM #GrowthScoped
            WHERE (@StartBound IS NULL OR (CreatedDate >= @StartBound AND CreatedDate <= @EndBound))
            GROUP BY DATEADD(DAY, 1 - DATEPART(WEEKDAY, CreatedDate), CAST(CreatedDate AS DATE))
            ORDER BY DATEADD(DAY, 1 - DATEPART(WEEKDAY, CreatedDate), CAST(CreatedDate AS DATE)) ASC;
        END
        ELSE
        BEGIN
            SELECT
                FORMAT(DATEFROMPARTS(YEAR(CreatedDate), MONTH(CreatedDate), 1), 'MMM yyyy') AS Label,
                COUNT(*) AS Registrations,
                ISNULL(SUM(CASE WHEN IsActive = 1 THEN 1 ELSE 0 END), 0) AS Activations
            FROM #GrowthScoped
            WHERE (@StartBound IS NULL OR (CreatedDate >= @StartBound AND CreatedDate <= @EndBound))
            GROUP BY DATEFROMPARTS(YEAR(CreatedDate), MONTH(CreatedDate), 1)
            ORDER BY DATEFROMPARTS(YEAR(CreatedDate), MONTH(CreatedDate), 1) ASC;
        END;

        -- Result Set 4: Daily Snapshot Table Rows
        SELECT
            CAST(CreatedDate AS DATE) AS RawDate,
            FORMAT(CAST(CreatedDate AS DATE), 'dd MMM yyyy') AS DateLabel,
            COUNT(*) AS NewRegistrations,
            ISNULL(SUM(CASE WHEN IsActive = 1 THEN 1 ELSE 0 END), 0) AS Activations,
            ISNULL(SUM(CASE WHEN AccountStatus = N'Active' THEN 1 ELSE 0 END), 0) AS ActiveUsers,
            ISNULL(SUM(CASE WHEN AccountStatus = N'Inactive' THEN 1 ELSE 0 END), 0) AS InactiveUsers,
            ISNULL(SUM(CASE WHEN AccountStatus = N'Pending KYC' THEN 1 ELSE 0 END), 0) AS PendingKyc
        FROM #GrowthScoped
        WHERE (@StartBound IS NULL OR (CreatedDate >= @StartBound AND CreatedDate <= @EndBound))
        GROUP BY CAST(CreatedDate AS DATE)
        ORDER BY CAST(CreatedDate AS DATE) DESC;

        -- Result Set 5, 6, 7: DB Filter Options
        SELECT PackageId, PackageName FROM dbo.Tb_Package WITH (NOLOCK) WHERE IsActive = 1 ORDER BY Price ASC;
        SELECT RankId, RankName FROM dbo.Tb_RankMaster WITH (NOLOCK) WHERE IsActive = 1 ORDER BY MinimumBusiness ASC;
        SELECT AccountStatus AS StatusName, COUNT(*) AS Cnt FROM #GrowthBase GROUP BY AccountStatus ORDER BY Cnt DESC;

        DROP TABLE #GrowthBase, #GrowthScoped;
        RETURN;
    END;

    -- =========================================================================
    -- ACTION 4: SALES & REVENUE REPORTS
    -- =========================================================================
    IF @ActionType = 4
    BEGIN
        SELECT
            O.OrderId,
            O.OrderNumber,
            O.UUID,
            ISNULL(UD.UserID, O.UUID) AS UserID,
            ISNULL(U.FullName, N'User') AS FullName,
            ISNULL(U.EmailAddress, N'-') AS EmailAddress,
            OI.PackageId,
            ISNULL(P.PackageName, N'Package') AS PackageName,
            O.TotalAmount,
            ISNULL(O.GSTAmount, 0) AS GSTAmount,
            TRY_CAST(O.OrderStatusId AS INT) AS OrderStatusId,
            ISNULL(OS.StatusName, N'Unknown') AS StatusName,
            O.OrderDate,
            CASE
                WHEN EXISTS (
                    SELECT 1 FROM dbo.Tb_Order O2 WITH (NOLOCK)
                    WHERE O2.UUID = O.UUID AND TRY_CAST(O2.OrderStatusId AS INT) = 2 AND O2.OrderDate < O.OrderDate
                ) THEN N'Upgrade'
                ELSE N'New Purchase'
            END AS OrderType,
            ACT.ActivationDate
        INTO #SalesBase
        FROM dbo.Tb_Order O WITH (NOLOCK)
        LEFT JOIN dbo.Tb_User U WITH (NOLOCK) ON U.UUID = O.UUID
        LEFT JOIN dbo.Tb_UserDesc UD WITH (NOLOCK) ON UD.UUID = O.UUID
        LEFT JOIN dbo.Tb_OrderStatus OS WITH (NOLOCK) ON OS.OrderStatusId = TRY_CAST(O.OrderStatusId AS INT)
        OUTER APPLY (
            SELECT TOP 1 OI1.PackageId
            FROM dbo.Tb_OrderItem OI1 WITH (NOLOCK)
            WHERE OI1.OrderId = O.OrderId
            ORDER BY OI1.OrderItemId ASC
        ) OI
        LEFT JOIN dbo.Tb_Package P WITH (NOLOCK) ON P.PackageId = OI.PackageId
        OUTER APPLY (
            SELECT TOP 1 T.ModifiedDate AS ActivationDate
            FROM dbo.Tb_OrderStatusTrail T WITH (NOLOCK)
            WHERE T.OrderId = O.OrderId AND T.NextStatusId = 2
            ORDER BY T.TrailId DESC
        ) ACT
        WHERE (@StartBound IS NULL OR (O.OrderDate >= @StartBound AND O.OrderDate <= @EndBound));

        SELECT *
        INTO #SalesFiltered
        FROM #SalesBase
        WHERE (@PackageId IS NULL OR PackageId = @PackageId)
          AND (@StatusId IS NULL OR OrderStatusId = @StatusId)
          AND (@CleanStatus IS NULL OR StatusName = @CleanStatus)
          AND (@CleanTxType IS NULL OR OrderType = @CleanTxType)
          AND (@CleanSearch IS NULL
              OR OrderNumber LIKE N'%' + @CleanSearch + N'%'
              OR FullName LIKE N'%' + @CleanSearch + N'%'
              OR EmailAddress LIKE N'%' + @CleanSearch + N'%'
              OR UserID LIKE N'%' + @CleanSearch + N'%');

        DECLARE @PrevSalesOrders INT = 0;
        DECLARE @PrevSalesRevenue DECIMAL(18, 2) = 0;
        IF @PrevStart IS NOT NULL
        BEGIN
            SELECT
                @PrevSalesOrders = COUNT(*),
                @PrevSalesRevenue = ISNULL(SUM(TotalAmount), 0)
            FROM dbo.Tb_Order WITH (NOLOCK)
            WHERE OrderDate >= @PrevStart AND OrderDate < @PrevEnd;
        END;

        -- Result Set 1: KPIs
        SELECT
            COUNT(*) AS TotalOrders,
            @PrevSalesOrders AS PrevOrders,
            ISNULL(SUM(TotalAmount), 0) AS TotalRevenue,
            @PrevSalesRevenue AS PrevRevenue
        FROM #SalesFiltered;

        -- Result Set 2: Status Breakdown strictly from DB OrderStatus
        SELECT
            OrderStatusId AS StatusId,
            StatusName,
            COUNT(*) AS OrderCount,
            ISNULL(SUM(TotalAmount), 0) AS RevenueAmount
        FROM #SalesFiltered
        GROUP BY OrderStatusId, StatusName
        ORDER BY OrderCount DESC;

        -- Result Set 3: Package Breakdown
        SELECT
            ISNULL(PackageId, 0) AS PackageId,
            PackageName,
            COUNT(*) AS OrderCount,
            ISNULL(SUM(TotalAmount), 0) AS RevenueAmount
        FROM #SalesFiltered
        GROUP BY PackageId, PackageName
        ORDER BY RevenueAmount DESC;

        -- Result Set 4: Revenue Trend
        IF @Granularity = 1
        BEGIN
            SELECT FORMAT(CAST(OrderDate AS DATE), 'dd MMM') AS Label, ISNULL(SUM(TotalAmount), 0) AS Revenue
            FROM #SalesFiltered GROUP BY CAST(OrderDate AS DATE) ORDER BY CAST(OrderDate AS DATE) ASC;
        END
        ELSE IF @Granularity = 2
        BEGIN
            SELECT FORMAT(DATEADD(DAY, 1 - DATEPART(WEEKDAY, OrderDate), CAST(OrderDate AS DATE)), 'dd MMM yyyy') AS Label, ISNULL(SUM(TotalAmount), 0) AS Revenue
            FROM #SalesFiltered GROUP BY DATEADD(DAY, 1 - DATEPART(WEEKDAY, OrderDate), CAST(OrderDate AS DATE))
            ORDER BY DATEADD(DAY, 1 - DATEPART(WEEKDAY, OrderDate), CAST(OrderDate AS DATE)) ASC;
        END
        ELSE
        BEGIN
            SELECT FORMAT(DATEFROMPARTS(YEAR(OrderDate), MONTH(OrderDate), 1), 'MMM yyyy') AS Label, ISNULL(SUM(TotalAmount), 0) AS Revenue
            FROM #SalesFiltered GROUP BY DATEFROMPARTS(YEAR(OrderDate), MONTH(OrderDate), 1)
            ORDER BY DATEFROMPARTS(YEAR(OrderDate), MONTH(OrderDate), 1) ASC;
        END;

        -- Result Set 5: Order Transactions
        SELECT *
        FROM #SalesFiltered
        ORDER BY OrderDate DESC, OrderId DESC;

        -- Result Set 6, 7, 8: DB Filter Options (Packages, OrderStatuses, OrderTypes present)
        SELECT PackageId, PackageName FROM dbo.Tb_Package WITH (NOLOCK) WHERE IsActive = 1 ORDER BY Price ASC;
        SELECT OrderStatusId AS StatusId, StatusName FROM dbo.Tb_OrderStatus WITH (NOLOCK) WHERE IsActive = 1 ORDER BY OrderStatusId ASC;
        SELECT DISTINCT OrderType FROM #SalesBase ORDER BY OrderType ASC;

        DROP TABLE #SalesBase, #SalesFiltered;
        RETURN;
    END;

    -- =========================================================================
    -- ACTION 5: NETWORK & REFERRAL REPORTS
    -- =========================================================================
    IF @ActionType = 5
    BEGIN
        SELECT
            RF.ReferralId,
            RF.SponsorUUId,
            ISNULL(SUD.UserID, RF.SponsorUUId) AS SponsorUserID,
            ISNULL(SU.FullName, N'Sponsor') AS SponsorName,
            RF.ReferredUserId AS ReferredUUID,
            ISNULL(RUD.UserID, RF.ReferredUserId) AS ReferredUserID,
            ISNULL(RU.FullName, N'Member') AS ReferredName,
            ISNULL(RU.EmailAddress, N'-') AS ReferredEmail,
            RF.ReferralLevel,
            CONCAT(N'Level ', RF.ReferralLevel) AS LevelLabel,
            RF.StatusId,
            ISNULL(RSM.StatusName, N'Pending') AS StatusName,
            RF.RegistrationDate,
            PKG.PackageId,
            ISNULL(PKG.PackageName, N'No Package') AS PackageName
        INTO #NetBase
        FROM dbo.Tb_Referral RF WITH (NOLOCK)
        LEFT JOIN dbo.Tb_User RU WITH (NOLOCK) ON RU.UUID = RF.ReferredUserId
        LEFT JOIN dbo.Tb_UserDesc RUD WITH (NOLOCK) ON RUD.UUID = RF.ReferredUserId
        LEFT JOIN dbo.Tb_User SU WITH (NOLOCK) ON SU.UUID = RF.SponsorUUId
        LEFT JOIN dbo.Tb_UserDesc SUD WITH (NOLOCK) ON SUD.UUID = RF.SponsorUUId
        LEFT JOIN dbo.Tb_ReferralStatusMaster RSM WITH (NOLOCK) ON RSM.StatusId = RF.StatusId
        OUTER APPLY (
            SELECT TOP 1 UP.PackageId, P.PackageName
            FROM dbo.Tb_UserPackage UP WITH (NOLOCK)
            JOIN dbo.Tb_Package P WITH (NOLOCK) ON P.PackageId = UP.PackageId
            WHERE UP.UUID = RF.ReferredUserId AND UP.IsActive = 1
            ORDER BY UP.PurchaseDate DESC
        ) PKG
        WHERE (@StartBound IS NULL OR (RF.RegistrationDate >= @StartBound AND RF.RegistrationDate <= @EndBound));

        SELECT *
        INTO #NetFiltered
        FROM #NetBase
        WHERE (@PackageId IS NULL OR PackageId = @PackageId)
          AND (@Level IS NULL OR ReferralLevel = @Level)
          AND (@StatusId IS NULL OR StatusId = @StatusId)
          AND (@CleanStatus IS NULL OR StatusName = @CleanStatus)
          AND (@CleanSearch IS NULL
              OR ReferredName LIKE N'%' + @CleanSearch + N'%'
              OR ReferredEmail LIKE N'%' + @CleanSearch + N'%'
              OR ReferredUserID LIKE N'%' + @CleanSearch + N'%'
              OR SponsorUserID LIKE N'%' + @CleanSearch + N'%'
              OR SponsorName LIKE N'%' + @CleanSearch + N'%');

        DECLARE @PrevNetCount INT = 0;
        IF @PrevStart IS NOT NULL
        BEGIN
            SELECT @PrevNetCount = COUNT(*) FROM dbo.Tb_Referral WITH (NOLOCK) WHERE RegistrationDate >= @PrevStart AND RegistrationDate < @PrevEnd;
        END;

        DECLARE @TopSponsorID VARCHAR(100) = N'-', @TopSponsorNm NVARCHAR(200) = N'-', @TopSponsorCnt INT = 0;
        SELECT TOP 1
            @TopSponsorID = SponsorUserID,
            @TopSponsorNm = SponsorName,
            @TopSponsorCnt = COUNT(*)
        FROM #NetFiltered
        GROUP BY SponsorUUId, SponsorUserID, SponsorName
        ORDER BY COUNT(*) DESC;

        -- Result Set 1: KPIs
        SELECT
            COUNT(*) AS TotalReferrals,
            @PrevNetCount AS PrevReferrals,
            ISNULL(SUM(CASE WHEN ReferralLevel = 1 THEN 1 ELSE 0 END), 0) AS Level1Referrals,
            ISNULL(SUM(CASE WHEN ReferralLevel = 2 THEN 1 ELSE 0 END), 0) AS Level2Referrals,
            ISNULL(SUM(CASE WHEN StatusName = N'Active' THEN 1 ELSE 0 END), 0) AS ActiveReferrals,
            ISNULL(SUM(CASE WHEN StatusName = N'Pending' THEN 1 ELSE 0 END), 0) AS PendingReferrals,
            COUNT(DISTINCT SponsorUUId) AS UniqueSponsors,
            @TopSponsorID AS TopSponsorId,
            @TopSponsorNm AS TopSponsorName,
            @TopSponsorCnt AS TopSponsorCount
        FROM #NetFiltered;

        -- Result Set 2: Status Breakdown strictly from DB ReferralStatusMaster
        SELECT StatusId, StatusName, COUNT(*) AS Cnt FROM #NetFiltered GROUP BY StatusId, StatusName ORDER BY Cnt DESC;

        -- Result Set 3: Level Distribution
        SELECT LevelLabel AS Name, COUNT(*) AS Cnt FROM #NetFiltered GROUP BY ReferralLevel, LevelLabel ORDER BY ReferralLevel ASC;

        -- Result Set 4: Package Referrals
        SELECT PackageName AS Name, COUNT(*) AS Cnt FROM #NetFiltered WHERE PackageId IS NOT NULL GROUP BY PackageName ORDER BY Cnt DESC;

        -- Result Set 5: Trend Series
        IF @Granularity = 1
        BEGIN
            SELECT FORMAT(CAST(RegistrationDate AS DATE), 'dd MMM') AS Label,
                ISNULL(SUM(CASE WHEN ReferralLevel = 1 THEN 1 ELSE 0 END), 0) AS Level1Count,
                ISNULL(SUM(CASE WHEN ReferralLevel = 2 THEN 1 ELSE 0 END), 0) AS Level2Count
            FROM #NetFiltered GROUP BY CAST(RegistrationDate AS DATE) ORDER BY CAST(RegistrationDate AS DATE) ASC;
        END
        ELSE IF @Granularity = 2
        BEGIN
            SELECT FORMAT(DATEADD(DAY, 1 - DATEPART(WEEKDAY, RegistrationDate), CAST(RegistrationDate AS DATE)), 'dd MMM yyyy') AS Label,
                ISNULL(SUM(CASE WHEN ReferralLevel = 1 THEN 1 ELSE 0 END), 0) AS Level1Count,
                ISNULL(SUM(CASE WHEN ReferralLevel = 2 THEN 1 ELSE 0 END), 0) AS Level2Count
            FROM #NetFiltered GROUP BY DATEADD(DAY, 1 - DATEPART(WEEKDAY, RegistrationDate), CAST(RegistrationDate AS DATE))
            ORDER BY DATEADD(DAY, 1 - DATEPART(WEEKDAY, RegistrationDate), CAST(RegistrationDate AS DATE)) ASC;
        END
        ELSE
        BEGIN
            SELECT FORMAT(DATEFROMPARTS(YEAR(RegistrationDate), MONTH(RegistrationDate), 1), 'MMM yyyy') AS Label,
                ISNULL(SUM(CASE WHEN ReferralLevel = 1 THEN 1 ELSE 0 END), 0) AS Level1Count,
                ISNULL(SUM(CASE WHEN ReferralLevel = 2 THEN 1 ELSE 0 END), 0) AS Level2Count
            FROM #NetFiltered GROUP BY DATEFROMPARTS(YEAR(RegistrationDate), MONTH(RegistrationDate), 1)
            ORDER BY DATEFROMPARTS(YEAR(RegistrationDate), MONTH(RegistrationDate), 1) ASC;
        END;

        -- Result Set 6: Referrals Table Rows (with referred member's own downline totals)
        SELECT
            NF.*,
            ISNULL(DL.TotalDownline, 0) AS MemberTotalReferrals,
            ISNULL(DL.ActiveDownline, 0) AS MemberActiveReferrals,
            ISNULL(DL.PendingDownline, 0) AS MemberPendingReferrals
        FROM #NetFiltered NF
        OUTER APPLY (
            SELECT
                COUNT(*) AS TotalDownline,
                ISNULL(SUM(CASE WHEN RF2.StatusId = 3 THEN 1 ELSE 0 END), 0) AS ActiveDownline,
                ISNULL(SUM(CASE WHEN RF2.StatusId = 1 THEN 1 ELSE 0 END), 0) AS PendingDownline
            FROM dbo.Tb_Referral RF2 WITH (NOLOCK)
            WHERE RF2.SponsorUUId = NF.ReferredUUID
        ) DL
        ORDER BY NF.RegistrationDate DESC, NF.ReferralId DESC;

        -- Result Set 7, 8, 9: DB Filter Options
        SELECT PackageId, PackageName FROM dbo.Tb_Package WITH (NOLOCK) WHERE IsActive = 1 ORDER BY Price ASC;
        SELECT StatusId, StatusName FROM dbo.Tb_ReferralStatusMaster WITH (NOLOCK) WHERE IsActive = 1 ORDER BY StatusId ASC;
        SELECT DISTINCT ReferralLevel, CONCAT(N'Level ', ReferralLevel) AS LevelLabel FROM dbo.Tb_Referral WITH (NOLOCK) ORDER BY ReferralLevel ASC;

        DROP TABLE #NetBase, #NetFiltered;
        RETURN;
    END;

    -- =========================================================================
    -- ACTION 6: COMMISSION REPORTS
    -- =========================================================================
    IF @ActionType = 6
    BEGIN
        SELECT
            CL.Id AS LedgerId,
            CONCAT('CMN-', RIGHT('0000000' + CAST(CL.Id AS VARCHAR(20)), 7)) AS TransactionId,
            CL.UUID,
            ISNULL(UD.UserID, CL.UUID) AS UserID,
            ISNULL(U.FullName, N'Member') AS UserName,
            ISNULL(SU.UserID, CL.FromUUID) AS FromUserID,
            CL.LevelNumber,
            CONCAT(N'Level ', CL.LevelNumber) AS LevelLabel,
            OI.PackageId,
            ISNULL(P.PackageName, N'Package') AS PackageName,
            CL.CommissionAmount,
            CL.LedgerStatusId,
            ISNULL(CLS.StatusName, N'Pending') AS StatusName,
            N'Credit' AS TransactionType,
            CL.CreatedDate
        INTO #CommBase
        FROM dbo.Tb_CommissionLedger CL WITH (NOLOCK)
        LEFT JOIN dbo.Tb_User U WITH (NOLOCK) ON U.UUID = CL.UUID
        LEFT JOIN dbo.Tb_UserDesc UD WITH (NOLOCK) ON UD.UUID = CL.UUID
        LEFT JOIN dbo.Tb_UserDesc SU WITH (NOLOCK) ON SU.UUID = CL.FromUUID
        LEFT JOIN dbo.Tb_CommissionLedgerStatusMaster CLS WITH (NOLOCK) ON CLS.LedgerStatusId = CL.LedgerStatusId
        OUTER APPLY (
            SELECT TOP 1 OI1.PackageId
            FROM dbo.Tb_OrderItem OI1 WITH (NOLOCK)
            WHERE OI1.OrderId = CL.OrderId
            ORDER BY OI1.OrderItemId ASC
        ) OI
        LEFT JOIN dbo.Tb_Package P WITH (NOLOCK) ON P.PackageId = OI.PackageId
        WHERE (@StartBound IS NULL OR (CL.CreatedDate >= @StartBound AND CL.CreatedDate <= @EndBound));

        SELECT *
        INTO #CommFiltered
        FROM #CommBase
        WHERE (@PackageId IS NULL OR PackageId = @PackageId)
          AND (@Level IS NULL OR LevelNumber = @Level)
          AND (@StatusId IS NULL OR LedgerStatusId = @StatusId)
          AND (@CleanStatus IS NULL OR StatusName = @CleanStatus)
          AND (@CleanSearch IS NULL
              OR TransactionId LIKE N'%' + @CleanSearch + N'%'
              OR UserName LIKE N'%' + @CleanSearch + N'%'
              OR UserID LIKE N'%' + @CleanSearch + N'%'
              OR FromUserID LIKE N'%' + @CleanSearch + N'%');

        DECLARE @PrevCommAmt DECIMAL(18, 2) = 0;
        IF @PrevStart IS NOT NULL
        BEGIN
            SELECT @PrevCommAmt = ISNULL(SUM(CommissionAmount), 0)
            FROM dbo.Tb_CommissionLedger WITH (NOLOCK)
            WHERE CreatedDate >= @PrevStart AND CreatedDate < @PrevEnd;
        END;

        -- Result Set 1: KPIs
        SELECT
            ISNULL(SUM(CommissionAmount), 0) AS TotalCommission,
            @PrevCommAmt AS PrevCommission,
            ISNULL(SUM(CASE WHEN LevelNumber = 1 THEN CommissionAmount ELSE 0 END), 0) AS Level1Commission,
            ISNULL(SUM(CASE WHEN LevelNumber = 2 THEN CommissionAmount ELSE 0 END), 0) AS Level2Commission
        FROM #CommFiltered;

        -- Result Set 2: Status Breakdown strictly from DB LedgerStatusMaster
        SELECT LedgerStatusId AS StatusId, StatusName, COUNT(*) AS Cnt, ISNULL(SUM(CommissionAmount), 0) AS Amount
        FROM #CommFiltered
        GROUP BY LedgerStatusId, StatusName
        ORDER BY Amount DESC;

        -- Result Set 3: Level Distribution
        SELECT LevelLabel AS Name, ISNULL(SUM(CommissionAmount), 0) AS Amount
        FROM #CommFiltered
        GROUP BY LevelNumber, LevelLabel
        ORDER BY LevelNumber ASC;

        -- Result Set 4: Package Commissions
        SELECT PackageName AS Name, ISNULL(SUM(CommissionAmount), 0) AS Amount
        FROM #CommFiltered
        GROUP BY PackageName
        ORDER BY Amount DESC;

        -- Result Set 5: Trend
        IF @Granularity = 1
        BEGIN
            SELECT FORMAT(CAST(CreatedDate AS DATE), 'dd MMM') AS Label, ISNULL(SUM(CommissionAmount), 0) AS Commission
            FROM #CommFiltered GROUP BY CAST(CreatedDate AS DATE) ORDER BY CAST(CreatedDate AS DATE) ASC;
        END
        ELSE IF @Granularity = 2
        BEGIN
            SELECT FORMAT(DATEADD(DAY, 1 - DATEPART(WEEKDAY, CreatedDate), CAST(CreatedDate AS DATE)), 'dd MMM yyyy') AS Label, ISNULL(SUM(CommissionAmount), 0) AS Commission
            FROM #CommFiltered GROUP BY DATEADD(DAY, 1 - DATEPART(WEEKDAY, CreatedDate), CAST(CreatedDate AS DATE))
            ORDER BY DATEADD(DAY, 1 - DATEPART(WEEKDAY, CreatedDate), CAST(CreatedDate AS DATE)) ASC;
        END
        ELSE
        BEGIN
            SELECT FORMAT(DATEFROMPARTS(YEAR(CreatedDate), MONTH(CreatedDate), 1), 'MMM yyyy') AS Label, ISNULL(SUM(CommissionAmount), 0) AS Commission
            FROM #CommFiltered GROUP BY DATEFROMPARTS(YEAR(CreatedDate), MONTH(CreatedDate), 1)
            ORDER BY DATEFROMPARTS(YEAR(CreatedDate), MONTH(CreatedDate), 1) ASC;
        END;

        -- Result Set 6: Transactions
        SELECT * FROM #CommFiltered ORDER BY CreatedDate DESC, LedgerId DESC;

        -- Result Set 7, 8, 9: DB Filter Options
        SELECT PackageId, PackageName FROM dbo.Tb_Package WITH (NOLOCK) WHERE IsActive = 1 ORDER BY Price ASC;
        SELECT LedgerStatusId AS StatusId, StatusName FROM dbo.Tb_CommissionLedgerStatusMaster WITH (NOLOCK) WHERE IsActive = 1 ORDER BY LedgerStatusId ASC;
        SELECT DISTINCT LevelNumber, CONCAT(N'Level ', LevelNumber) AS LevelLabel FROM dbo.Tb_CommissionLedger WITH (NOLOCK) ORDER BY LevelNumber ASC;

        DROP TABLE #CommBase, #CommFiltered;
        RETURN;
    END;

    -- =========================================================================
    -- ACTION 7: WALLET & PAYOUT REPORTS
    -- =========================================================================
    IF @ActionType = 7
    BEGIN
        SELECT
            WT.TransactionId,
            CONCAT('WLT-', RIGHT('0000000' + CAST(WT.TransactionId AS VARCHAR(20)), 7)) AS TxDisplayId,
            WT.UUID,
            ISNULL(UD.UserID, WT.UUID) AS UserID,
            ISNULL(U.FullName, N'User') AS UserName,
            ISNULL(U.EmailAddress, N'-') AS EmailAddress,
            WT.TransactionTypeId,
            WT.Amount,
            WT.ClosingBalance,
            WT.Description,
            WT.TransactionDate,
            CASE
                WHEN WT.Description LIKE N'%![WADJ|%' ESCAPE N'!' OR WT.Description LIKE N'%![ADJ|%' ESCAPE N'!' OR WT.Description LIKE N'%Adjustment%' THEN N'Adjustment'
                WHEN WT.Description LIKE N'%Payout%' OR WT.Description LIKE N'%Withdraw%' THEN N'Payout'
                WHEN WT.TransactionTypeId = 1 THEN N'Commission Credit'
                ELSE N'Debit'
            END AS CategoryType,
            CASE
                WHEN WT.Description LIKE N'%![WADJ|%' ESCAPE N'!' OR WT.Description LIKE N'%![ADJ|%' ESCAPE N'!' OR WT.Description LIKE N'%Adjustment%' THEN N'Adjustment'
                WHEN WT.Description LIKE N'%Payout%' OR WT.Description LIKE N'%Withdraw%' THEN N'Payout'
                WHEN WT.TransactionTypeId = 1 THEN N'Earnings'
                ELSE N'Other'
            END AS WalletType,
            CASE
                WHEN WT.Description LIKE N'%Rejected%' OR WT.Description LIKE N'%Failed%' THEN N'Rejected'
                WHEN WT.Description LIKE N'%Pending%' OR WT.Description LIKE N'%Requested%' THEN N'Pending'
                ELSE N'Successful'
            END AS StatusName
        INTO #WalletBase
        FROM dbo.Tb_WalletTransaction WT WITH (NOLOCK)
        LEFT JOIN dbo.Tb_User U WITH (NOLOCK) ON U.UUID = WT.UUID
        LEFT JOIN dbo.Tb_UserDesc UD WITH (NOLOCK) ON UD.UUID = WT.UUID
        WHERE (@StartBound IS NULL OR (WT.TransactionDate >= @StartBound AND WT.TransactionDate <= @EndBound));

        SELECT *
        INTO #WalletFiltered
        FROM #WalletBase
        WHERE (@CleanTxType IS NULL OR CategoryType = @CleanTxType OR WalletType = @CleanTxType)
          AND (@CleanStatus IS NULL OR StatusName = @CleanStatus)
          AND (@CleanSearch IS NULL
              OR TxDisplayId LIKE N'%' + @CleanSearch + N'%'
              OR UserName LIKE N'%' + @CleanSearch + N'%'
              OR EmailAddress LIKE N'%' + @CleanSearch + N'%'
              OR UserID LIKE N'%' + @CleanSearch + N'%');

        DECLARE @PrevWalletCredits DECIMAL(18, 2) = 0, @PrevWalletDebits DECIMAL(18, 2) = 0;
        IF @PrevStart IS NOT NULL
        BEGIN
            SELECT
                @PrevWalletCredits = ISNULL(SUM(CASE WHEN TransactionTypeId = 1 THEN Amount ELSE 0 END), 0),
                @PrevWalletDebits  = ISNULL(SUM(CASE WHEN TransactionTypeId = 2 THEN Amount ELSE 0 END), 0)
            FROM dbo.Tb_WalletTransaction WITH (NOLOCK)
            WHERE TransactionDate >= @PrevStart AND TransactionDate < @PrevEnd;
        END;

        DECLARE @TopBalUser VARCHAR(100) = N'-', @TopBalAmt DECIMAL(18, 2) = 0;
        SELECT TOP 1
            @TopBalUser = ISNULL(UD.UserID, W.UUID),
            @TopBalAmt  = W.CurrentBalance
        FROM dbo.Tb_Wallet W WITH (NOLOCK)
        LEFT JOIN dbo.Tb_UserDesc UD WITH (NOLOCK) ON UD.UUID = W.UUID
        WHERE W.IsActive = 1
        ORDER BY W.CurrentBalance DESC;

        -- Result Set 1: KPIs
        SELECT
            ISNULL(SUM(CASE WHEN TransactionTypeId = 1 THEN Amount ELSE 0 END), 0) AS TotalCredits,
            @PrevWalletCredits AS PrevCredits,
            ISNULL(SUM(CASE WHEN TransactionTypeId = 2 THEN Amount ELSE 0 END), 0) AS TotalDebits,
            @PrevWalletDebits AS PrevDebits,
            ISNULL((SELECT SUM(CurrentBalance) FROM dbo.Tb_Wallet WITH (NOLOCK) WHERE IsActive = 1), 0) AS TotalWalletBalance,
            ISNULL(SUM(CASE WHEN CategoryType = N'Payout' THEN Amount ELSE 0 END), 0) AS PayoutsTotalAmount,
            ISNULL(SUM(CASE WHEN CategoryType = N'Payout' THEN 1 ELSE 0 END), 0) AS PayoutsTotalCount,
            ISNULL(SUM(CASE WHEN CategoryType = N'Payout' AND StatusName = N'Successful' THEN Amount ELSE 0 END), 0) AS PayoutsApprovedAmount,
            ISNULL(SUM(CASE WHEN CategoryType = N'Payout' AND StatusName = N'Successful' THEN 1 ELSE 0 END), 0) AS PayoutsApprovedCount,
            ISNULL(SUM(CASE WHEN CategoryType = N'Payout' AND StatusName = N'Rejected' THEN Amount ELSE 0 END), 0) AS PayoutsRejectedAmount,
            ISNULL(SUM(CASE WHEN CategoryType = N'Payout' AND StatusName = N'Rejected' THEN 1 ELSE 0 END), 0) AS PayoutsRejectedCount,
            ISNULL(SUM(CASE WHEN CategoryType = N'Payout' AND StatusName = N'Pending' THEN Amount ELSE 0 END), 0) AS PayoutsPendingAmount,
            ISNULL(SUM(CASE WHEN CategoryType = N'Payout' AND StatusName = N'Pending' THEN 1 ELSE 0 END), 0) AS PayoutsPendingCount,
            COUNT(DISTINCT UUID) AS UniqueUsers,
            @TopBalUser AS HighestBalanceUserId,
            @TopBalAmt AS HighestBalanceAmount
        FROM #WalletFiltered;

        -- Result Set 2: Payout Status Distribution (strictly DB statuses present)
        SELECT StatusName, COUNT(*) AS Cnt, ISNULL(SUM(Amount), 0) AS Amount
        FROM #WalletFiltered
        WHERE CategoryType = N'Payout'
        GROUP BY StatusName
        ORDER BY Cnt DESC;

        -- Result Set 3: Trend (Net Credits-Debits cumulative / period balance movement)
        IF @Granularity = 1
        BEGIN
            SELECT
                FORMAT(CAST(TransactionDate AS DATE), 'dd MMM') AS Label,
                ISNULL(SUM(CASE WHEN TransactionTypeId = 1 THEN Amount ELSE -Amount END), 0) AS Balance
            FROM #WalletFiltered GROUP BY CAST(TransactionDate AS DATE) ORDER BY CAST(TransactionDate AS DATE) ASC;
        END
        ELSE IF @Granularity = 2
        BEGIN
            SELECT
                FORMAT(DATEADD(DAY, 1 - DATEPART(WEEKDAY, TransactionDate), CAST(TransactionDate AS DATE)), 'dd MMM yyyy') AS Label,
                ISNULL(SUM(CASE WHEN TransactionTypeId = 1 THEN Amount ELSE -Amount END), 0) AS Balance
            FROM #WalletFiltered GROUP BY DATEADD(DAY, 1 - DATEPART(WEEKDAY, TransactionDate), CAST(TransactionDate AS DATE))
            ORDER BY DATEADD(DAY, 1 - DATEPART(WEEKDAY, TransactionDate), CAST(TransactionDate AS DATE)) ASC;
        END
        ELSE
        BEGIN
            SELECT
                FORMAT(DATEFROMPARTS(YEAR(TransactionDate), MONTH(TransactionDate), 1), 'MMM yyyy') AS Label,
                ISNULL(SUM(CASE WHEN TransactionTypeId = 1 THEN Amount ELSE -Amount END), 0) AS Balance
            FROM #WalletFiltered GROUP BY DATEFROMPARTS(YEAR(TransactionDate), MONTH(TransactionDate), 1)
            ORDER BY DATEFROMPARTS(YEAR(TransactionDate), MONTH(TransactionDate), 1) ASC;
        END;

        -- Result Set 4: Wallet Transactions
        SELECT * FROM #WalletFiltered ORDER BY TransactionDate DESC, TransactionId DESC;

        -- Result Set 5: Payout Requests
        SELECT
            WF.TransactionId,
            CONCAT('PAY-', RIGHT('000000' + CAST(WF.TransactionId AS VARCHAR(20)), 6)) AS RequestId,
            WF.UserID,
            WF.UserName,
            WF.EmailAddress,
            WF.Amount,
            ISNULL(B.BankName, N'Bank Transfer') AS PaymentMode,
            WF.TransactionDate AS RequestDate,
            WF.StatusName
        FROM #WalletFiltered WF
        OUTER APPLY (
            SELECT TOP 1 BankName FROM dbo.Tb_BankInfo BI WITH (NOLOCK) WHERE BI.UUID = WF.UUID ORDER BY BI.ModifiedDate DESC
        ) B
        WHERE WF.CategoryType = N'Payout'
        ORDER BY WF.TransactionDate DESC, WF.TransactionId DESC;

        -- Result Set 6 & 7: DB Filter Options present
        SELECT DISTINCT CategoryType AS TypeName FROM #WalletBase ORDER BY TypeName ASC;
        SELECT DISTINCT StatusName FROM #WalletBase ORDER BY StatusName ASC;

        DROP TABLE #WalletBase, #WalletFiltered;
        RETURN;
    END;

    -- =========================================================================
    -- ACTION 8: PAYMENT & REFUND REPORTS
    -- =========================================================================
    IF @ActionType = 8
    BEGIN
        SELECT
            P.PaymentId,
            CONCAT('PAY-', RIGHT('0000000' + CAST(P.PaymentId AS VARCHAR(20)), 7)) AS TxDisplayId,
            O.OrderNumber,
            O.UUID,
            ISNULL(UD.UserID, O.UUID) AS UserID,
            ISNULL(U.FullName, N'User') AS UserName,
            ISNULL(U.EmailAddress, N'-') AS EmailAddress,
            OI.PackageId,
            ISNULL(PK.PackageName, N'Package') AS PackageName,
            P.PaymentAmount,
            ISNULL(NULLIF(LTRIM(RTRIM(P.PaymentMethod)), N''), N'Not Selected') AS PaymentMethod,
            P.PaymentStatusId,
            ISNULL(PSM.StatusName, N'Pending') AS StatusName,
            P.PaymentDate
        INTO #PayBase
        FROM dbo.Tb_Payment P WITH (NOLOCK)
        JOIN dbo.Tb_Order O WITH (NOLOCK) ON O.OrderId = P.OrderId
        LEFT JOIN dbo.Tb_User U WITH (NOLOCK) ON U.UUID = O.UUID
        LEFT JOIN dbo.Tb_UserDesc UD WITH (NOLOCK) ON UD.UUID = O.UUID
        LEFT JOIN dbo.Tb_PaymentStatusMaster PSM WITH (NOLOCK) ON PSM.PaymentStatusId = P.PaymentStatusId
        OUTER APPLY (
            SELECT TOP 1 OI1.PackageId FROM dbo.Tb_OrderItem OI1 WITH (NOLOCK) WHERE OI1.OrderId = O.OrderId ORDER BY OI1.OrderItemId ASC
        ) OI
        LEFT JOIN dbo.Tb_Package PK WITH (NOLOCK) ON PK.PackageId = OI.PackageId
        WHERE (@StartBound IS NULL OR (P.PaymentDate >= @StartBound AND P.PaymentDate <= @EndBound));

        SELECT *
        INTO #PayFiltered
        FROM #PayBase
        WHERE (@PackageId IS NULL OR PackageId = @PackageId)
          AND (@CleanMethod IS NULL OR PaymentMethod = @CleanMethod)
          AND (@StatusId IS NULL OR PaymentStatusId = @StatusId)
          AND (@CleanStatus IS NULL OR StatusName = @CleanStatus)
          AND (@CleanSearch IS NULL
              OR TxDisplayId LIKE N'%' + @CleanSearch + N'%'
              OR OrderNumber LIKE N'%' + @CleanSearch + N'%'
              OR UserName LIKE N'%' + @CleanSearch + N'%'
              OR EmailAddress LIKE N'%' + @CleanSearch + N'%'
              OR UserID LIKE N'%' + @CleanSearch + N'%');

        -- Refund records stored in Tb_OrderStatusTrail ([REFUND|Status|Method|Reason])
        SELECT
            T.TrailId,
            CONCAT('RFD-', RIGHT('000000' + CAST(T.TrailId AS VARCHAR(20)), 6)) AS RefundId,
            O.OrderNumber,
            ISNULL(UD.UserID, O.UUID) AS UserID,
            ISNULL(U.FullName, N'User') AS UserName,
            OI.PackageId,
            ISNULL(PK.PackageName, N'Package') AS PackageName,
            ISNULL(P.PaymentAmount, O.TotalAmount) AS RefundAmount,
            ISNULL(NULLIF(LTRIM(RTRIM(
                CASE WHEN CHARINDEX('|', T.Comments, CHARINDEX('|', T.Comments) + 1) > 0
                     AND CHARINDEX('|', T.Comments, CHARINDEX('|', T.Comments, CHARINDEX('|', T.Comments) + 1) + 1) > 0
                THEN SUBSTRING(
                    T.Comments,
                    CHARINDEX('|', T.Comments, CHARINDEX('|', T.Comments) + 1) + 1,
                    CHARINDEX('|', T.Comments, CHARINDEX('|', T.Comments, CHARINDEX('|', T.Comments) + 1) + 1)
                    - CHARINDEX('|', T.Comments, CHARINDEX('|', T.Comments) + 1) - 1
                )
                ELSE N'Original Method' END
            )), N''), N'Original Method') AS RefundMethod,
            ISNULL(NULLIF(LTRIM(RTRIM(
                CASE WHEN CHARINDEX('|', T.Comments) > 0
                     AND CHARINDEX('|', T.Comments, CHARINDEX('|', T.Comments) + 1) > 0
                THEN SUBSTRING(
                    T.Comments,
                    CHARINDEX('|', T.Comments) + 1,
                    CHARINDEX('|', T.Comments, CHARINDEX('|', T.Comments) + 1) - CHARINDEX('|', T.Comments) - 1
                )
                ELSE N'Requested' END
            )), N''), N'Requested') AS RefundStatus,
            T.ModifiedDate AS RefundDate
        INTO #RefBase
        FROM dbo.Tb_OrderStatusTrail T WITH (NOLOCK)
        JOIN dbo.Tb_Order O WITH (NOLOCK) ON O.OrderId = T.OrderId
        LEFT JOIN dbo.Tb_User U WITH (NOLOCK) ON U.UUID = O.UUID
        LEFT JOIN dbo.Tb_UserDesc UD WITH (NOLOCK) ON UD.UUID = O.UUID
        OUTER APPLY (SELECT TOP 1 OI1.PackageId FROM dbo.Tb_OrderItem OI1 WITH (NOLOCK) WHERE OI1.OrderId = O.OrderId) OI
        LEFT JOIN dbo.Tb_Package PK WITH (NOLOCK) ON PK.PackageId = OI.PackageId
        OUTER APPLY (SELECT TOP 1 P1.PaymentAmount FROM dbo.Tb_Payment P1 WITH (NOLOCK) WHERE P1.OrderId = O.OrderId ORDER BY P1.PaymentId DESC) P
        WHERE T.Comments LIKE N'![REFUND|%' ESCAPE N'!'
          AND (@StartBound IS NULL OR (T.ModifiedDate >= @StartBound AND T.ModifiedDate <= @EndBound));

        SELECT *
        INTO #RefFiltered
        FROM #RefBase
        WHERE (@PackageId IS NULL OR PackageId = @PackageId)
          AND (@CleanStatus IS NULL OR RefundStatus = @CleanStatus)
          AND (@CleanSearch IS NULL
              OR RefundId LIKE N'%' + @CleanSearch + N'%'
              OR OrderNumber LIKE N'%' + @CleanSearch + N'%'
              OR UserName LIKE N'%' + @CleanSearch + N'%'
              OR UserID LIKE N'%' + @CleanSearch + N'%');

        DECLARE @PrevNetPay DECIMAL(18, 2) = 0;
        IF @PrevStart IS NOT NULL
        BEGIN
            SELECT @PrevNetPay = ISNULL(SUM(CASE WHEN PaymentStatusId = 2 THEN PaymentAmount ELSE 0 END), 0)
            FROM dbo.Tb_Payment WITH (NOLOCK)
            WHERE PaymentDate >= @PrevStart AND PaymentDate < @PrevEnd;
        END;

        DECLARE @TopPayMethod NVARCHAR(64) = N'-', @TopPayMethodAmt DECIMAL(18, 2) = 0;
        SELECT TOP 1 @TopPayMethod = PaymentMethod, @TopPayMethodAmt = SUM(PaymentAmount)
        FROM #PayFiltered
        GROUP BY PaymentMethod
        ORDER BY SUM(PaymentAmount) DESC;

        -- Result Set 1: KPIs
        SELECT
            ISNULL(SUM(PaymentAmount), 0) AS TotalPaymentsAmount,
            COUNT(*) AS TotalPaymentsCount,
            ISNULL((SELECT SUM(RefundAmount) FROM #RefFiltered), 0) AS TotalRefundsAmount,
            ISNULL((SELECT COUNT(*) FROM #RefFiltered), 0) AS TotalRefundsCount,
            ISNULL(SUM(CASE WHEN PaymentStatusId = 2 THEN PaymentAmount ELSE 0 END), 0)
              - ISNULL((SELECT SUM(RefundAmount) FROM #RefFiltered WHERE RefundStatus = N'Refunded'), 0) AS NetCollectionsAmount,
            @PrevNetPay AS PrevNetCollections,
            @TopPayMethod AS TopMethod,
            @TopPayMethodAmt AS TopMethodAmount
        FROM #PayFiltered;

        -- Result Set 2: Payment Status Breakdown strictly from DB PaymentStatusMaster
        SELECT PaymentStatusId AS StatusId, StatusName, COUNT(*) AS Cnt, ISNULL(SUM(PaymentAmount), 0) AS Amount
        FROM #PayFiltered
        GROUP BY PaymentStatusId, StatusName
        ORDER BY Cnt DESC;

        -- Result Set 3: Payment Trend
        IF @Granularity = 1
        BEGIN
            SELECT FORMAT(CAST(PaymentDate AS DATE), 'dd MMM') AS Label, ISNULL(SUM(PaymentAmount), 0) AS Amount
            FROM #PayFiltered GROUP BY CAST(PaymentDate AS DATE) ORDER BY CAST(PaymentDate AS DATE) ASC;
        END
        ELSE IF @Granularity = 2
        BEGIN
            SELECT FORMAT(DATEADD(DAY, 1 - DATEPART(WEEKDAY, PaymentDate), CAST(PaymentDate AS DATE)), 'dd MMM yyyy') AS Label, ISNULL(SUM(PaymentAmount), 0) AS Amount
            FROM #PayFiltered GROUP BY DATEADD(DAY, 1 - DATEPART(WEEKDAY, PaymentDate), CAST(PaymentDate AS DATE))
            ORDER BY DATEADD(DAY, 1 - DATEPART(WEEKDAY, PaymentDate), CAST(PaymentDate AS DATE)) ASC;
        END
        ELSE
        BEGIN
            SELECT FORMAT(DATEFROMPARTS(YEAR(PaymentDate), MONTH(PaymentDate), 1), 'MMM yyyy') AS Label, ISNULL(SUM(PaymentAmount), 0) AS Amount
            FROM #PayFiltered GROUP BY DATEFROMPARTS(YEAR(PaymentDate), MONTH(PaymentDate), 1)
            ORDER BY DATEFROMPARTS(YEAR(PaymentDate), MONTH(PaymentDate), 1) ASC;
        END;

        -- Result Set 4: Refund Trend
        SELECT FORMAT(DATEFROMPARTS(YEAR(RefundDate), MONTH(RefundDate), 1), 'MMM yyyy') AS Label, ISNULL(SUM(RefundAmount), 0) AS Amount
        FROM #RefFiltered
        GROUP BY DATEFROMPARTS(YEAR(RefundDate), MONTH(RefundDate), 1)
        ORDER BY DATEFROMPARTS(YEAR(RefundDate), MONTH(RefundDate), 1) ASC;

        -- Result Set 5 & 6: Transactions & Refunds
        SELECT * FROM #PayFiltered ORDER BY PaymentDate DESC, PaymentId DESC;
        SELECT * FROM #RefFiltered ORDER BY RefundDate DESC, TrailId DESC;

        -- Result Set 7, 8, 9, 10: DB Filter Options
        SELECT PackageId, PackageName FROM dbo.Tb_Package WITH (NOLOCK) WHERE IsActive = 1 ORDER BY Price ASC;
        SELECT DISTINCT PaymentMethod AS MethodName FROM #PayBase ORDER BY PaymentMethod ASC;
        SELECT PaymentStatusId AS StatusId, StatusName FROM dbo.Tb_PaymentStatusMaster WITH (NOLOCK) WHERE IsActive = 1 ORDER BY PaymentStatusId ASC;
        SELECT DISTINCT RefundStatus AS StatusName FROM #RefBase ORDER BY RefundStatus ASC;

        DROP TABLE #PayBase, #PayFiltered, #RefBase, #RefFiltered;
        RETURN;
    END;

    -- =========================================================================
    -- ACTION 9: KYC & COMPLIANCE REPORTS
    -- =========================================================================
    IF @ActionType = 9
    BEGIN
        SELECT
            UK.KYCId,
            UK.ApplicationId,
            UK.UUID,
            ISNULL(UD.UserID, UK.UUID) AS UserID,
            ISNULL(U.FullName, N'User') AS UserName,
            ISNULL(U.EmailAddress, N'-') AS EmailAddress,
            UK.IdentityTypeId,
            ISNULL(IT.IdentityTypeName, N'ID Proof') AS ProofType,
            UK.KYCStatusId,
            ISNULL(KS.StatusName, N'Pending') AS KycStatus,
            CASE
                WHEN UK.KYCStatusId = 2 THEN N'Compliant'
                WHEN UK.KYCStatusId = 3 THEN N'Non-Compliant'
                ELSE N'Pending'
            END AS ComplianceStatus,
            RR.ReasonText AS RejectionReason,
            UK.SubmittedDate,
            UK.ModifiedDate
        INTO #KycBase
        FROM dbo.Tb_UserKYC UK WITH (NOLOCK)
        LEFT JOIN dbo.Tb_User U WITH (NOLOCK) ON U.UUID = UK.UUID
        LEFT JOIN dbo.Tb_UserDesc UD WITH (NOLOCK) ON UD.UUID = UK.UUID
        LEFT JOIN dbo.Tb_KYCStatusMaster KS WITH (NOLOCK) ON KS.KYCStatusId = UK.KYCStatusId
        LEFT JOIN dbo.Tb_IdentityTypeMaster IT WITH (NOLOCK) ON IT.IdentityTypeId = UK.IdentityTypeId
        LEFT JOIN dbo.Tb_KYCRejectionReasonMaster RR WITH (NOLOCK) ON RR.RejectionReasonId = UK.RejectionReasonId
        WHERE (@StartBound IS NULL OR (UK.SubmittedDate >= @StartBound AND UK.SubmittedDate <= @EndBound));

        SELECT *
        INTO #KycFiltered
        FROM #KycBase
        WHERE (@IdentityTypeId IS NULL OR IdentityTypeId = @IdentityTypeId)
          AND (@StatusId IS NULL OR KYCStatusId = @StatusId)
          AND (@CleanStatus IS NULL OR KycStatus = @CleanStatus OR ComplianceStatus = @CleanStatus)
          AND (@CleanSearch IS NULL
              OR UserName LIKE N'%' + @CleanSearch + N'%'
              OR EmailAddress LIKE N'%' + @CleanSearch + N'%'
              OR UserID LIKE N'%' + @CleanSearch + N'%'
              OR ApplicationId LIKE N'%' + @CleanSearch + N'%');

        DECLARE @TotalUsersKyc INT = (SELECT COUNT(*) FROM dbo.Tb_User WITH (NOLOCK));

        -- Result Set 1: KPIs
        SELECT
            @TotalUsersKyc AS TotalUsers,
            COUNT(*) AS KycSubmitted,
            ISNULL(SUM(CASE WHEN ComplianceStatus = N'Compliant' THEN 1 ELSE 0 END), 0) AS ComplianceCompleted,
            ISNULL(SUM(CASE WHEN KycStatus = N'Pending' AND DATEDIFF(DAY, SubmittedDate, @NowUtc) > 7 THEN 1 ELSE 0 END), 0) AS PendingOver7Days,
            ISNULL(AVG(CASE WHEN KYCStatusId IN (2, 3) AND ModifiedDate IS NOT NULL THEN CAST(DATEDIFF(HOUR, SubmittedDate, ModifiedDate) AS DECIMAL(10, 2)) / 24.0 END), 0) AS AvgVerificationDays
        FROM #KycFiltered;

        -- Result Set 2: KYC Status Distribution strictly from DB KYCStatusMaster
        SELECT KYCStatusId AS StatusId, KycStatus AS StatusName, COUNT(*) AS Cnt
        FROM #KycFiltered
        GROUP BY KYCStatusId, KycStatus
        ORDER BY Cnt DESC;

        -- Result Set 3: Proof Types strictly from DB IdentityTypeMaster
        SELECT IdentityTypeId, ProofType, COUNT(*) AS Cnt
        FROM #KycFiltered
        GROUP BY IdentityTypeId, ProofType
        ORDER BY Cnt DESC;

        -- Result Set 4: Submission Trend
        IF @Granularity = 1
        BEGIN
            SELECT FORMAT(CAST(SubmittedDate AS DATE), 'dd MMM') AS Label, COUNT(*) AS Submissions
            FROM #KycFiltered GROUP BY CAST(SubmittedDate AS DATE) ORDER BY CAST(SubmittedDate AS DATE) ASC;
        END
        ELSE IF @Granularity = 2
        BEGIN
            SELECT FORMAT(DATEADD(DAY, 1 - DATEPART(WEEKDAY, SubmittedDate), CAST(SubmittedDate AS DATE)), 'dd MMM yyyy') AS Label, COUNT(*) AS Submissions
            FROM #KycFiltered GROUP BY DATEADD(DAY, 1 - DATEPART(WEEKDAY, SubmittedDate), CAST(SubmittedDate AS DATE))
            ORDER BY DATEADD(DAY, 1 - DATEPART(WEEKDAY, SubmittedDate), CAST(SubmittedDate AS DATE)) ASC;
        END
        ELSE
        BEGIN
            SELECT FORMAT(DATEFROMPARTS(YEAR(SubmittedDate), MONTH(SubmittedDate), 1), 'MMM yyyy') AS Label, COUNT(*) AS Submissions
            FROM #KycFiltered GROUP BY DATEFROMPARTS(YEAR(SubmittedDate), MONTH(SubmittedDate), 1)
            ORDER BY DATEFROMPARTS(YEAR(SubmittedDate), MONTH(SubmittedDate), 1) ASC;
        END;

        -- Result Set 5: KYC Details Rows
        SELECT * FROM #KycFiltered ORDER BY SubmittedDate DESC, KYCId DESC;

        -- Result Set 6, 7, 8: DB Filter Options
        SELECT KYCStatusId AS StatusId, StatusName FROM dbo.Tb_KYCStatusMaster WITH (NOLOCK) WHERE IsActive = 1 ORDER BY KYCStatusId ASC;
        SELECT IdentityTypeId, IdentityTypeName FROM dbo.Tb_IdentityTypeMaster WITH (NOLOCK) WHERE IsActive = 1 ORDER BY IdentityTypeId ASC;
        SELECT DISTINCT ComplianceStatus FROM #KycBase ORDER BY ComplianceStatus ASC;

        DROP TABLE #KycBase, #KycFiltered;
        RETURN;
    END;

    -- =========================================================================
    -- ACTION 10: RANK & ACHIEVEMENT REPORTS
    -- =========================================================================
    IF @ActionType = 10
    BEGIN
        SELECT
            UR.UserRankId,
            ISNULL(U.UUID, UR.UserId) AS UUID,
            ISNULL(UD.UserID, UR.UserId) AS UserID,
            ISNULL(U.FullName, ISNULL(UD.FullName, UR.UserId)) AS UserName,
            ISNULL(U.EmailAddress, N'-') AS EmailAddress,
            UR.RankId,
            RM.RankName AS CurrentRank,
            RM.Color AS RankColor,
            UR.AchievedDate,
            ISNULL(UR.CurrentStatus, N'Active') AS StatusName,
            NEXTR.RankName AS NextRank,
            ISNULL(ACH.EarnedCount, 0) AS AchievementsEarned
        INTO #RankUsersBase
        FROM dbo.Tb_UserRank UR WITH (NOLOCK)
        JOIN dbo.Tb_RankMaster RM WITH (NOLOCK) ON RM.RankId = UR.RankId
        LEFT JOIN dbo.Tb_UserDesc UD WITH (NOLOCK) ON UD.UserID = UR.UserId OR UD.UUID = UR.UserId
        LEFT JOIN dbo.Tb_User U WITH (NOLOCK) ON U.UUID = ISNULL(UD.UUID, UR.UserId)
        OUTER APPLY (
            SELECT TOP 1 RM2.RankName
            FROM dbo.Tb_RankMaster RM2 WITH (NOLOCK)
            WHERE RM2.IsActive = 1 AND RM2.MinimumBusiness > RM.MinimumBusiness
            ORDER BY RM2.MinimumBusiness ASC
        ) NEXTR
        OUTER APPLY (
            SELECT COUNT(*) AS EarnedCount
            FROM dbo.Tb_UserAchievement UA WITH (NOLOCK)
            WHERE UA.UUID = ISNULL(U.UUID, UD.UUID) AND UA.IsEarned = 1
        ) ACH
        WHERE (@StartBound IS NULL OR (UR.AchievedDate >= @StartBound AND UR.AchievedDate <= @EndBound));

        SELECT *
        INTO #RankUsersFiltered
        FROM #RankUsersBase
        WHERE (@RankId IS NULL OR RankId = @RankId)
          AND (@CleanStatus IS NULL OR StatusName = @CleanStatus)
          AND (@CleanSearch IS NULL
              OR UserName LIKE N'%' + @CleanSearch + N'%'
              OR EmailAddress LIKE N'%' + @CleanSearch + N'%'
              OR UserID LIKE N'%' + @CleanSearch + N'%');

        SELECT
            UA.UserAchievementId,
            UA.UUID,
            ISNULL(UD.UserID, UA.UUID) AS UserID,
            ISNULL(U.FullName, N'User') AS UserName,
            ISNULL(U.EmailAddress, N'-') AS EmailAddress,
            UA.AchievementId,
            AM.Title AS AchievementTitle,
            AM.Reward,
            AM.Points,
            UA.CurrentProgress,
            AM.TargetValue,
            UA.EarnedDate,
            CASE WHEN UA.IsEarned = 1 THEN N'Earned' ELSE N'In Progress' END AS StatusName
        INTO #AchBase
        FROM dbo.Tb_UserAchievement UA WITH (NOLOCK)
        JOIN dbo.Tb_AchievementMaster AM WITH (NOLOCK) ON AM.AchievementId = UA.AchievementId
        LEFT JOIN dbo.Tb_User U WITH (NOLOCK) ON U.UUID = UA.UUID
        LEFT JOIN dbo.Tb_UserDesc UD WITH (NOLOCK) ON UD.UUID = UA.UUID
        WHERE UA.IsEarned = 1
          AND (@StartBound IS NULL OR (UA.EarnedDate >= @StartBound AND UA.EarnedDate <= @EndBound));

        SELECT *
        INTO #AchFiltered
        FROM #AchBase
        WHERE (@AchievementId IS NULL OR AchievementId = @AchievementId)
          AND (@CleanSearch IS NULL
              OR UserName LIKE N'%' + @CleanSearch + N'%'
              OR EmailAddress LIKE N'%' + @CleanSearch + N'%'
              OR UserID LIKE N'%' + @CleanSearch + N'%'
              OR AchievementTitle LIKE N'%' + @CleanSearch + N'%');

        DECLARE @TotalUsersRank INT = (SELECT COUNT(*) FROM dbo.Tb_User WITH (NOLOCK));
        DECLARE @TotalActiveRanks INT = (SELECT COUNT(*) FROM dbo.Tb_RankMaster WITH (NOLOCK) WHERE IsActive = 1);
        DECLARE @TopRankName NVARCHAR(100) = N'-';
        SELECT TOP 1 @TopRankName = RankName FROM dbo.Tb_RankMaster WITH (NOLOCK) WHERE IsActive = 1 ORDER BY MinimumBusiness DESC;

        -- Result Set 1: KPIs
        SELECT
            @TotalUsersRank AS TotalUsers,
            COUNT(DISTINCT UserID) AS RankedUsers,
            (SELECT COUNT(*) FROM #AchFiltered) AS AchievementsEarned,
            COUNT(*) AS RankUpgrades,
            @TopRankName AS TopRankName,
            ISNULL(SUM(CASE WHEN CurrentRank = @TopRankName THEN 1 ELSE 0 END), 0) AS TopRankUsers,
            @TotalActiveRanks AS TotalRanks
        FROM #RankUsersFiltered;

        -- Result Set 2: Rank Distribution strictly from DB RankMaster
        SELECT
            RM.RankId,
            RM.RankName,
            RM.Color,
            ISNULL(CNT.UserCount, 0) AS UserCount
        FROM dbo.Tb_RankMaster RM WITH (NOLOCK)
        OUTER APPLY (
            SELECT COUNT(*) AS UserCount FROM #RankUsersFiltered RF WHERE RF.RankId = RM.RankId
        ) CNT
        WHERE RM.IsActive = 1
        ORDER BY RM.MinimumBusiness ASC;

        -- Result Set 3: Rank Upgrades Trend
        SELECT FORMAT(DATEFROMPARTS(YEAR(AchievedDate), MONTH(AchievedDate), 1), 'MMM yyyy') AS Label, COUNT(*) AS Upgrades
        FROM #RankUsersFiltered
        GROUP BY DATEFROMPARTS(YEAR(AchievedDate), MONTH(AchievedDate), 1)
        ORDER BY DATEFROMPARTS(YEAR(AchievedDate), MONTH(AchievedDate), 1) ASC;

        -- Result Set 4: Achievements Earned Trend
        SELECT FORMAT(DATEFROMPARTS(YEAR(EarnedDate), MONTH(EarnedDate), 1), 'MMM yyyy') AS Label, COUNT(*) AS Earned
        FROM #AchFiltered
        GROUP BY DATEFROMPARTS(YEAR(EarnedDate), MONTH(EarnedDate), 1)
        ORDER BY DATEFROMPARTS(YEAR(EarnedDate), MONTH(EarnedDate), 1) ASC;

        -- Result Set 5 & 6: Ranked Users & Achievements Earned tables
        SELECT * FROM #RankUsersFiltered ORDER BY AchievedDate DESC, UserRankId DESC;
        SELECT * FROM #AchFiltered ORDER BY EarnedDate DESC, UserAchievementId DESC;

        -- Result Set 7, 8, 9: DB Filter Options
        SELECT RankId, RankName FROM dbo.Tb_RankMaster WITH (NOLOCK) WHERE IsActive = 1 ORDER BY MinimumBusiness ASC;
        SELECT AchievementId, Title FROM dbo.Tb_AchievementMaster WITH (NOLOCK) WHERE IsActive = 1 ORDER BY DisplayOrder ASC;
        SELECT DISTINCT StatusName FROM #RankUsersBase ORDER BY StatusName ASC;

        DROP TABLE #RankUsersBase, #RankUsersFiltered, #AchBase, #AchFiltered;
        RETURN;
    END;

    -- =========================================================================
    -- ACTION 11: PRODUCT & ENGAGEMENT REPORTS
    -- =========================================================================
    IF @ActionType = 11
    BEGIN
        SELECT
            PK.PackageId,
            PK.PackageName,
            PK.Price,
            ISNULL(CNT.CourseCount, 0) AS CourseCount,
            ISNULL(CNT.EBookCount, 0) AS EBookCount,
            ISNULL(CNT.AudioCount, 0) AS AudioCount,
            ISNULL(PUR.PurchaseCount, 0) AS PurchaseCount,
            ISNULL(PUR.UniqueBuyers, 0) AS UniqueBuyers,
            ISNULL(PUR.Revenue, 0) AS Revenue,
            ISNULL(ENG.TotalDownloads, 0) AS TotalDownloads,
            ISNULL(ENG.ProgressRows, 0) AS ProgressRows,
            ISNULL(ENG.CompletedRows, 0) AS CompletedRows,
            ISNULL(ENG.AudioActiveRows, 0) AS AudioActiveRows
        INTO #ProdBase
        FROM dbo.Tb_Package PK WITH (NOLOCK)
        OUTER APPLY (
            SELECT
                COUNT(DISTINCT C.CourseId) AS CourseCount,
                COUNT(DISTINCT E.EBookId) AS EBookCount,
                COUNT(DISTINCT CASE WHEN CH.AudioUrlPath IS NOT NULL AND LTRIM(RTRIM(CH.AudioUrlPath)) <> '' THEN CH.ChapterId END) AS AudioCount
            FROM dbo.Tb_Courses C WITH (NOLOCK)
            LEFT JOIN dbo.Tb_PackageEBook E WITH (NOLOCK) ON E.CourseId = C.CourseId AND E.IsActive = 1
            LEFT JOIN dbo.Tb_EBookChapter CH WITH (NOLOCK) ON CH.EBookId = E.EBookId AND CH.IsActive = 1
            WHERE C.PackageId = PK.PackageId AND C.IsActive = 1
        ) CNT
        OUTER APPLY (
            SELECT
                COUNT(*) AS PurchaseCount,
                COUNT(DISTINCT O.UUID) AS UniqueBuyers,
                ISNULL(SUM(O.TotalAmount), 0) AS Revenue
            FROM dbo.Tb_OrderItem OI WITH (NOLOCK)
            JOIN dbo.Tb_Order O WITH (NOLOCK) ON O.OrderId = OI.OrderId
            WHERE OI.PackageId = PK.PackageId
              AND TRY_CAST(O.OrderStatusId AS INT) = 2
              AND (@StartBound IS NULL OR (O.OrderDate >= @StartBound AND O.OrderDate <= @EndBound))
        ) PUR
        OUTER APPLY (
            SELECT
                ISNULL(SUM(ISNULL(E.DownloadCount, 0)), 0) AS TotalDownloads,
                COUNT(UPR.ProgressId) AS ProgressRows,
                ISNULL(SUM(CASE WHEN UPR.Status = N'Completed' THEN 1 ELSE 0 END), 0) AS CompletedRows,
                ISNULL(SUM(CASE WHEN ISNULL(UPR.AudioPositionSeconds, 0) > 0 THEN 1 ELSE 0 END), 0) AS AudioActiveRows
            FROM dbo.Tb_Courses C WITH (NOLOCK)
            JOIN dbo.Tb_PackageEBook E WITH (NOLOCK) ON E.CourseId = C.CourseId AND E.IsActive = 1
            LEFT JOIN dbo.Tb_UserEBookProgress UPR WITH (NOLOCK) ON UPR.EBookId = E.EBookId
                AND (@StartBound IS NULL OR (UPR.LastAccessedDate >= @StartBound AND UPR.LastAccessedDate <= @EndBound))
            WHERE C.PackageId = PK.PackageId AND C.IsActive = 1
        ) ENG
        WHERE PK.IsActive = 1
          AND (@PackageId IS NULL OR PK.PackageId = @PackageId);

        -- Result Set 1: KPIs
        SELECT
            ISNULL(SUM(CourseCount + EBookCount + AudioCount), 0) AS TotalProducts,
            COUNT(*) AS TotalPackages,
            ISNULL(SUM(PurchaseCount), 0) AS TotalPurchases,
            ISNULL(SUM(UniqueBuyers), 0) AS UniqueBuyers,
            ISNULL(SUM(TotalDownloads + ProgressRows), 0) AS ContentViews,
            ISNULL(SUM(AudioActiveRows), 0) AS AudioPlays,
            ISNULL(SUM(CompletedRows), 0) AS CompletedCount
        FROM #ProdBase;

        -- Result Set 2: Package Performance rows
        SELECT * FROM #ProdBase ORDER BY Price ASC;

        -- Result Set 3: Content Consumption per eBook
        SELECT
            E.EBookId,
            E.Title,
            ISNULL(PK.PackageName, N'Package') AS PackageName,
            ISNULL(E.DownloadCount, 0) AS DownloadCount,
            COUNT(UPR.ProgressId) AS ViewsCount,
            ISNULL(SUM(CASE WHEN ISNULL(UPR.AudioPositionSeconds, 0) > 0 THEN 1 ELSE 0 END), 0) AS AudioPlaysCount,
            ISNULL(SUM(CASE WHEN UPR.Status = N'Completed' THEN 1 ELSE 0 END), 0) AS CompletionsCount
        FROM dbo.Tb_PackageEBook E WITH (NOLOCK)
        JOIN dbo.Tb_Courses C WITH (NOLOCK) ON C.CourseId = E.CourseId
        JOIN dbo.Tb_Package PK WITH (NOLOCK) ON PK.PackageId = C.PackageId
        LEFT JOIN dbo.Tb_UserEBookProgress UPR WITH (NOLOCK) ON UPR.EBookId = E.EBookId
            AND (@StartBound IS NULL OR (UPR.LastAccessedDate >= @StartBound AND UPR.LastAccessedDate <= @EndBound))
        WHERE E.IsActive = 1
          AND (@PackageId IS NULL OR PK.PackageId = @PackageId)
          AND (@CleanSearch IS NULL OR E.Title LIKE N'%' + @CleanSearch + N'%' OR PK.PackageName LIKE N'%' + @CleanSearch + N'%')
        GROUP BY E.EBookId, E.Title, PK.PackageName, E.DownloadCount
        ORDER BY (ISNULL(E.DownloadCount, 0) + COUNT(UPR.ProgressId)) DESC;

        -- Result Set 4: User Engagement rows
        SELECT
            UPR.UUID,
            ISNULL(UD.UserID, UPR.UUID) AS UserID,
            ISNULL(U.FullName, N'User') AS UserName,
            ISNULL(PK.PackageName, N'Package') AS PackageName,
            COUNT(*) AS SessionsCount,
            COUNT(DISTINCT UPR.EBookId) AS EBookViews,
            ISNULL(SUM(CASE WHEN ISNULL(UPR.AudioPositionSeconds, 0) > 0 THEN 1 ELSE 0 END), 0) AS AudioPlays,
            ISNULL(SUM(CASE WHEN UPR.Status = N'Completed' THEN 1 ELSE 0 END), 0) AS CompletedCount
        FROM dbo.Tb_UserEBookProgress UPR WITH (NOLOCK)
        LEFT JOIN dbo.Tb_User U WITH (NOLOCK) ON U.UUID = UPR.UUID
        LEFT JOIN dbo.Tb_UserDesc UD WITH (NOLOCK) ON UD.UUID = UPR.UUID
        JOIN dbo.Tb_PackageEBook E WITH (NOLOCK) ON E.EBookId = UPR.EBookId
        JOIN dbo.Tb_Courses C WITH (NOLOCK) ON C.CourseId = E.CourseId
        JOIN dbo.Tb_Package PK WITH (NOLOCK) ON PK.PackageId = C.PackageId
        WHERE (@StartBound IS NULL OR (UPR.LastAccessedDate >= @StartBound AND UPR.LastAccessedDate <= @EndBound))
          AND (@PackageId IS NULL OR PK.PackageId = @PackageId)
          AND (@CleanSearch IS NULL OR U.FullName LIKE N'%' + @CleanSearch + N'%' OR UD.UserID LIKE N'%' + @CleanSearch + N'%')
        GROUP BY UPR.UUID, ISNULL(UD.UserID, UPR.UUID), ISNULL(U.FullName, N'User'), PK.PackageName
        ORDER BY SessionsCount DESC;

        -- Result Set 5: Engagement Trend
        SELECT FORMAT(DATEFROMPARTS(YEAR(O.OrderDate), MONTH(O.OrderDate), 1), 'MMM yyyy') AS Label, COUNT(*) AS Engagements
        FROM dbo.Tb_Order O WITH (NOLOCK)
        WHERE TRY_CAST(O.OrderStatusId AS INT) = 2
          AND (@StartBound IS NULL OR (O.OrderDate >= @StartBound AND O.OrderDate <= @EndBound))
        GROUP BY DATEFROMPARTS(YEAR(O.OrderDate), MONTH(O.OrderDate), 1)
        ORDER BY DATEFROMPARTS(YEAR(O.OrderDate), MONTH(O.OrderDate), 1) ASC;

        -- Result Set 6: DB Filter Options - Packages
        SELECT PackageId, PackageName FROM dbo.Tb_Package WITH (NOLOCK) WHERE IsActive = 1 ORDER BY Price ASC;

        DROP TABLE #ProdBase;
        RETURN;
    END;
END;
GO
