-- =========================================================================================
-- Author:      Indrasish Biswas
-- Create Date: 11-12-2026
-- Description: Powers Admin Users List (1), Profile Details (2), Create/Update User (3, 4),
--              KYC Queue & Review (5, 6), Exports (7), and Reference Lookups (8).
-- =========================================================================================
CREATE OR ALTER PROCEDURE [dbo].[EV_AdminManageUsers]
    @ActionType         INT = 1,                  -- 1=Users List, 2=User Details, 3=Create User, 4=Update User, 5=KYC List, 6=KYC Review, 7=Export, 8=Lookups
    @TabMode            INT = 1,                  -- Action 7 scope: 1=Users Export, 2=KYC Export
    @StartDate          DATETIME = NULL,
    @EndDate            DATETIME = NULL,
    @RoleId             INT = NULL,               -- Role filter / assignment (Tb_RoleTypeDesc: 1=Admin, 2=Support, 3=User)
    @StatusCode         INT = NULL,               -- Filter: Users (1=Active, 0=Inactive) | KYC (Tb_KYCStatusMaster.KYCStatusId)
    @PackageId          INT = NULL,               -- Package filter (-1=No Package) or PackageId to assign/update
    @IdentityTypeId     INT = NULL,               -- Action 5/7 KYC identity document type filter
    @SearchQuery        NVARCHAR(150) = NULL,
    @PageNumber         INT = 1,
    @PageSize           INT = 10,
    @TargetUUID         VARCHAR(36) = NULL,
    @TargetUUIDs        VARCHAR(MAX) = NULL,      -- Comma-separated UUIDs for filtered/selected CSV export
    @UserIdentifier     NVARCHAR(150) = NULL,     -- Lookup by UUID, UserID, or EmailAddress
    @UserID             VARCHAR(100) = NULL,
    @Username           VARCHAR(50) = NULL,
    @FullName           VARCHAR(100) = NULL,
    @EmailAddress       VARCHAR(150) = NULL,
    @MobileNumber       VARCHAR(20) = NULL,
    @PasswordHash       VARCHAR(255) = NULL,
    @DateOfBirth        DATE = NULL,
    @Gender             VARCHAR(20) = NULL,
    @AddressLine1       VARCHAR(255) = NULL,
    @AddressLine2       VARCHAR(255) = NULL,
    @Country            VARCHAR(100) = NULL,
    @State              VARCHAR(100) = NULL,
    @City               VARCHAR(100) = NULL,
    @Pincode            VARCHAR(20) = NULL,
    @AboutNotes         NVARCHAR(MAX) = NULL,
    @SponsorUserID      VARCHAR(100) = NULL,
    @ProfilePicturePath VARCHAR(500) = NULL,
    @ClearAvatar        BIT = 0,
    @IsActive           BIT = NULL,
    @PackageStatusCode  INT = NULL,               -- Action 4: 1=Active, 0=Inactive for latest user package
    @KYCStatusId        INT = NULL,               -- Action 6: 1=Pending/Resubmit, 2=Verified, 3=Rejected
    @RejectionReasonId  INT = NULL,               -- Action 6: Tb_KYCRejectionReasonMaster.RejectionReasonId
    @Remarks            NVARCHAR(500) = NULL,
    @AdminUUID          VARCHAR(36) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF @PageNumber IS NULL OR @PageNumber < 1 SET @PageNumber = 1;
    IF @PageSize IS NULL OR @PageSize < 1 SET @PageSize = 10;
    IF @TabMode IS NULL OR @TabMode NOT IN (1, 2) SET @TabMode = 1;

    -- Normalize inclusive EndDate through 23:59:59.997
    DECLARE @EndBound DATETIME = CASE
        WHEN @EndDate IS NOT NULL THEN DATEADD(MILLISECOND, -3, DATEADD(DAY, 1, CAST(CAST(@EndDate AS DATE) AS DATETIME)))
        ELSE NULL
    END;

    IF NULLIF(LTRIM(RTRIM(@SearchQuery)), '') IS NULL SET @SearchQuery = NULL;
    IF NULLIF(LTRIM(RTRIM(@UserIdentifier)), '') IS NULL SET @UserIdentifier = NULL;
    IF NULLIF(LTRIM(RTRIM(@TargetUUID)), '') IS NULL SET @TargetUUID = NULL;
    IF NULLIF(LTRIM(RTRIM(@TargetUUIDs)), '') IS NULL SET @TargetUUIDs = NULL;
    IF NULLIF(LTRIM(RTRIM(@SponsorUserID)), '') IS NULL SET @SponsorUserID = NULL;
    IF NULLIF(LTRIM(RTRIM(@Remarks)), '') IS NULL SET @Remarks = NULL;

    -- =============================================================================================
    -- ACTION 1: VIEW USERS LIST, STATS & LOOKUPS
    -- =============================================================================================
    IF @ActionType = 1
    BEGIN
        -- Result Set 1: Global User KPI Stats
        SELECT
            COUNT(1) AS TotalUsers,
            SUM(CASE WHEN ISNULL(ud.RoleID, 3) = 3 THEN 1 ELSE 0 END) AS EndUsersCount,
            SUM(CASE WHEN ud.RoleID = 2 THEN 1 ELSE 0 END) AS SupportUsersCount,
            SUM(CASE WHEN ud.RoleID = 1 THEN 1 ELSE 0 END) AS AdminUsersCount,
            SUM(CASE WHEN ISNULL(u.IsActive, 1) = 0 THEN 1 ELSE 0 END) AS InactiveUsersCount
        FROM dbo.Tb_User u WITH (NOLOCK)
        LEFT JOIN dbo.Tb_UserDesc ud WITH (NOLOCK) ON u.UUID = ud.UUID;

        DROP TABLE IF EXISTS #FilteredUsers;
        CREATE TABLE #FilteredUsers (
            UUID                 VARCHAR(36) PRIMARY KEY,
            UserID               VARCHAR(100),
            Username             VARCHAR(50),
            FullName             NVARCHAR(200),
            EmailAddress         VARCHAR(150),
            MobileNumber         VARCHAR(20),
            RoleID               INT,
            RoleName             VARCHAR(50),
            IsActive             BIT,
            IsEmailVerified      BIT,
            IsKYCVerified        INT,
            CreatedDate          DATETIME,
            DateOfBirth          DATE,
            Gender               VARCHAR(20),
            AddressLine1         VARCHAR(255),
            AddressLine2         VARCHAR(255),
            Country              VARCHAR(100),
            StateName            VARCHAR(100),
            CityName             VARCHAR(100),
            Pincode              VARCHAR(20),
            AboutNotes           NVARCHAR(MAX),
            ProfilePicturePath   VARCHAR(500),
            ActivePackageId      INT,
            ActivePackageName    VARCHAR(100),
            ActivePackagePrice   DECIMAL(18, 2),
            PackagePurchaseDate  DATETIME,
            PackageIsActive      BIT,
            SponsorUserID        VARCHAR(100),
            SponsorName          NVARCHAR(200),
            ReferralCount        INT
        );

        INSERT INTO #FilteredUsers
        SELECT
            u.UUID,
            ud.UserID,
            ud.Username,
            COALESCE(NULLIF(LTRIM(RTRIM(u.FullName)), ''), ud.FullName, ud.UserID) AS FullName,
            u.EmailAddress,
            COALESCE(NULLIF(LTRIM(RTRIM(u.MobileNumber)), ''), ud.MobileNumber) AS MobileNumber,
            ISNULL(ud.RoleID, 3) AS RoleID,
            COALESCE(rt.RoleName, 'User') AS RoleName,
            ISNULL(u.IsActive, 1) AS IsActive,
            ISNULL(u.IsEmailVerified, 0) AS IsEmailVerified,
            ISNULL(u.IsKYCVerified, 0) AS IsKYCVerified,
            u.CreatedDate,
            ud.DateOfBirth,
            ud.Gender,
            ud.AddressLine1,
            ud.AddressLine2,
            ud.Country,
            ud.State AS StateName,
            COALESCE(c.CityName, ud.City) AS CityName,
            ud.Pincode,
            ud.AboutNotes,
            ud.ProfilePicturePath,
            pkg.PackageId AS ActivePackageId,
            pkg.PackageName AS ActivePackageName,
            pkg.Price AS ActivePackagePrice,
            pkg.PurchaseDate AS PackagePurchaseDate,
            pkg.IsActive AS PackageIsActive,
            rel.ParentUserId AS SponsorUserID,
            sp.FullName AS SponsorName,
            ISNULL(rc.Cnt, 0) AS ReferralCount
        FROM dbo.Tb_User u WITH (NOLOCK)
        LEFT JOIN dbo.Tb_UserDesc ud WITH (NOLOCK) ON u.UUID = ud.UUID
        LEFT JOIN dbo.Tb_RoleTypeDesc rt WITH (NOLOCK) ON ud.RoleID = rt.RoleID
        LEFT JOIN dbo.Tb_Cities c WITH (NOLOCK) ON TRY_CAST(ud.City AS INT) = c.CityID
        OUTER APPLY (
            SELECT TOP 1 up.PackageId, p.PackageName, p.Price, up.PurchaseDate, up.IsActive
            FROM dbo.Tb_UserPackage up WITH (NOLOCK)
            INNER JOIN dbo.Tb_Package p WITH (NOLOCK) ON up.PackageId = p.PackageId
            WHERE up.UUID = u.UUID
            ORDER BY up.IsActive DESC, p.Price DESC, up.PurchaseDate DESC
        ) pkg
        OUTER APPLY (
            SELECT TOP 1 ur.ParentUserId
            FROM dbo.Tb_UserRelationship ur WITH (NOLOCK)
            WHERE ur.ChildUserId = ud.UserID AND ur.Level = 1
            ORDER BY ur.CreatedDate DESC
        ) rel
        LEFT JOIN dbo.Tb_UserDesc sp WITH (NOLOCK) ON rel.ParentUserId = sp.UserID
        OUTER APPLY (
            SELECT COUNT(1) AS Cnt
            FROM dbo.Tb_UserRelationship cr WITH (NOLOCK)
            WHERE cr.ParentUserId = ud.UserID
        ) rc
        WHERE (@RoleId IS NULL OR ISNULL(ud.RoleID, 3) = @RoleId)
          AND (@StatusCode IS NULL OR CAST(ISNULL(u.IsActive, 1) AS INT) = @StatusCode)
          AND (
              @PackageId IS NULL
              OR (@PackageId = -1 AND pkg.PackageId IS NULL)
              OR (@PackageId > 0 AND pkg.PackageId = @PackageId)
          )
          AND (@StartDate IS NULL OR u.CreatedDate >= @StartDate)
          AND (@EndBound IS NULL OR u.CreatedDate <= @EndBound)
          AND (
              @SearchQuery IS NULL
              OR COALESCE(u.FullName, ud.FullName, '') LIKE '%' + @SearchQuery + '%'
              OR ISNULL(u.EmailAddress, '') LIKE '%' + @SearchQuery + '%'
              OR ISNULL(ud.UserID, '') LIKE '%' + @SearchQuery + '%'
              OR ISNULL(u.MobileNumber, '') LIKE '%' + @SearchQuery + '%'
              OR ISNULL(rel.ParentUserId, '') LIKE '%' + @SearchQuery + '%'
          );

        -- Result Set 2: Filtered Total Count
        SELECT COUNT(1) AS TotalFiltered FROM #FilteredUsers;

        -- Result Set 3: Paginated Users List
        SELECT *
        FROM #FilteredUsers
        ORDER BY CreatedDate DESC, FullName ASC
        OFFSET (@PageNumber - 1) * @PageSize ROWS
        FETCH NEXT @PageSize ROWS ONLY;

        -- Result Set 4: Active Roles Lookup
        SELECT RoleID, RoleName
        FROM dbo.Tb_RoleTypeDesc WITH (NOLOCK)
        WHERE IsActive = 1
        ORDER BY RoleID ASC;

        -- Result Set 5: Active Packages Lookup (reuses dbo.EV_GetPackages)
        EXEC dbo.EV_GetPackages;

        RETURN;
    END

    -- =============================================================================================
    -- ACTION 2: SINGLE USER FULL DETAILS
    -- =============================================================================================
    IF @ActionType = 2
    BEGIN
        DECLARE @ResolvedUUID VARCHAR(36) = NULL;
        SELECT TOP 1 @ResolvedUUID = u.UUID
        FROM dbo.Tb_User u WITH (NOLOCK)
        LEFT JOIN dbo.Tb_UserDesc ud WITH (NOLOCK) ON u.UUID = ud.UUID
        WHERE u.UUID = @TargetUUID
           OR u.UUID = @UserIdentifier
           OR ud.UserID = @UserIdentifier
           OR u.EmailAddress = @UserIdentifier;

        -- Result Set 1: Complete User Profile & Package/Sponsor/Wallet Overview
        SELECT
            u.UUID,
            ud.UserID,
            ud.Username,
            COALESCE(NULLIF(LTRIM(RTRIM(u.FullName)), ''), ud.FullName, ud.UserID) AS FullName,
            u.EmailAddress,
            COALESCE(NULLIF(LTRIM(RTRIM(u.MobileNumber)), ''), ud.MobileNumber) AS MobileNumber,
            ud.WhatsAppNumber,
            ISNULL(ud.RoleID, 3) AS RoleID,
            COALESCE(rt.RoleName, 'User') AS RoleName,
            ISNULL(u.IsActive, 1) AS IsActive,
            ISNULL(u.IsEmailVerified, 0) AS IsEmailVerified,
            ISNULL(u.IsKYCVerified, 0) AS IsKYCVerified,
            u.SignupMethod,
            sm.MethodName AS SignupMethodName,
            u.ReferralCode AS RawReferralCode,
            u.CreatedDate,
            ud.DateOfBirth,
            ud.Gender,
            ud.Nationality,
            ud.ProfilePicturePath,
            ud.AddressLine1,
            ud.AddressLine2,
            ud.Country,
            ud.State AS StateName,
            ud.City AS CityValue,
            COALESCE(c.CityName, ud.City) AS CityName,
            ud.Pincode,
            ud.AboutNotes,
            pkg.UserPackageId,
            pkg.PackageId AS ActivePackageId,
            pkg.PackageName AS ActivePackageName,
            pkg.Price AS ActivePackagePrice,
            pkg.PurchaseDate AS PackagePurchaseDate,
            pkg.IsActive AS PackageIsActive,
            rel.ParentUserId AS SponsorUserID,
            sp.FullName AS SponsorName,
            ISNULL(rc.DirectCount, 0) AS DirectReferralsCount,
            w.WalletNumber,
            ISNULL(w.CurrentBalance, 0) AS WalletBalance,
            ISNULL(w.TotalEarned, 0) AS TotalEarned,
            b.AccountHolderName,
            b.AccountNumber,
            b.BankName,
            b.BranchName,
            b.IFSCCode,
            b.AccountType,
            atm.AccountTypeName,
            k.KYCId,
            k.ApplicationId AS KycApplicationId,
            k.KYCStatusId,
            ks.StatusName AS KycStatusName,
            k.SubmittedDate AS KycSubmittedDate,
            k.ModifiedDate AS KycModifiedDate,
            rr.ReasonText AS KycRejectionReason
        FROM dbo.Tb_User u WITH (NOLOCK)
        LEFT JOIN dbo.Tb_UserDesc ud WITH (NOLOCK) ON u.UUID = ud.UUID
        LEFT JOIN dbo.Tb_RoleTypeDesc rt WITH (NOLOCK) ON ud.RoleID = rt.RoleID
        LEFT JOIN dbo.Tb_SignUpMethodMaster sm WITH (NOLOCK) ON TRY_CAST(u.SignupMethod AS INT) = sm.MethodID
        LEFT JOIN dbo.Tb_Cities c WITH (NOLOCK) ON TRY_CAST(ud.City AS INT) = c.CityID
        LEFT JOIN dbo.Tb_BankInfo b WITH (NOLOCK) ON u.UUID = b.UUID
        LEFT JOIN dbo.Tb_AccountTypeMaster atm WITH (NOLOCK) ON TRY_CAST(b.AccountType AS INT) = atm.AccountTypeID
        LEFT JOIN dbo.Tb_Wallet w WITH (NOLOCK) ON u.UUID = w.UUID
        LEFT JOIN dbo.Tb_UserKYC k WITH (NOLOCK) ON u.UUID = k.UUID
        LEFT JOIN dbo.Tb_KYCStatusMaster ks WITH (NOLOCK) ON k.KYCStatusId = ks.KYCStatusId
        LEFT JOIN dbo.Tb_KYCRejectionReasonMaster rr WITH (NOLOCK) ON k.RejectionReasonId = rr.RejectionReasonId
        OUTER APPLY (
            SELECT TOP 1 up.UserPackageId, up.PackageId, p.PackageName, p.Price, up.PurchaseDate, up.IsActive
            FROM dbo.Tb_UserPackage up WITH (NOLOCK)
            INNER JOIN dbo.Tb_Package p WITH (NOLOCK) ON up.PackageId = p.PackageId
            WHERE up.UUID = u.UUID
            ORDER BY up.IsActive DESC, p.Price DESC, up.PurchaseDate DESC
        ) pkg
        OUTER APPLY (
            SELECT TOP 1 ur.ParentUserId
            FROM dbo.Tb_UserRelationship ur WITH (NOLOCK)
            WHERE ur.ChildUserId = ud.UserID AND ur.Level = 1
            ORDER BY ur.CreatedDate DESC
        ) rel
        LEFT JOIN dbo.Tb_UserDesc sp WITH (NOLOCK) ON rel.ParentUserId = sp.UserID
        OUTER APPLY (
            SELECT COUNT(1) AS DirectCount
            FROM dbo.Tb_UserRelationship cr WITH (NOLOCK)
            WHERE cr.ParentUserId = ud.UserID
        ) rc
        WHERE u.UUID = @ResolvedUUID;

        -- Result Set 2: User's Direct Referrals Summary
        SELECT
            ud.UUID,
            ud.UserID,
            COALESCE(NULLIF(LTRIM(RTRIM(u.FullName)), ''), ud.FullName, ud.UserID) AS FullName,
            u.EmailAddress,
            ISNULL(u.IsActive, 1) AS IsActive,
            ur.CreatedDate AS JoinedDate
        FROM dbo.Tb_UserRelationship ur WITH (NOLOCK)
        INNER JOIN dbo.Tb_UserDesc pd WITH (NOLOCK) ON pd.UUID = @ResolvedUUID AND ur.ParentUserId = pd.UserID
        INNER JOIN dbo.Tb_UserDesc ud WITH (NOLOCK) ON ur.ChildUserId = ud.UserID
        INNER JOIN dbo.Tb_User u WITH (NOLOCK) ON ud.UUID = u.UUID
        ORDER BY ur.CreatedDate DESC;

        RETURN;
    END

    -- =============================================================================================
    -- ACTION 3: CREATE NEW USER (Reuses EV_AssignReferral)
    -- =============================================================================================
    IF @ActionType = 3
    BEGIN
        DECLARE @AssignRoleId INT = ISNULL(NULLIF(@RoleId, 0), 3); -- Default 3 = User

        IF NOT EXISTS (SELECT 1 FROM dbo.Tb_RoleTypeDesc WHERE RoleID = @AssignRoleId AND IsActive = 1)
        BEGIN
            SELECT -4 AS ResultCode, 'Selected user role is invalid or inactive.' AS Message;
            RETURN;
        END

        IF @PackageId IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.Tb_Package WHERE PackageId = @PackageId AND IsActive = 1)
        BEGIN
            SELECT -4 AS ResultCode, 'Selected package is invalid or inactive.' AS Message;
            RETURN;
        END

        IF EXISTS (
            SELECT 1 FROM dbo.Tb_User
            WHERE LOWER(EmailAddress) = LOWER(@EmailAddress)
               OR (@MobileNumber IS NOT NULL AND LTRIM(RTRIM(@MobileNumber)) <> '' AND MobileNumber = @MobileNumber)
        )
        BEGIN
            SELECT -1 AS ResultCode, 'Email address or mobile number already exists.' AS Message;
            RETURN;
        END

        IF EXISTS (SELECT 1 FROM dbo.Tb_UserDesc WHERE UserID = @UserID OR Username = @Username)
        BEGIN
            SELECT -2 AS ResultCode, 'Generated UserID or Username is already taken.' AS Message;
            RETURN;
        END

        -- Resolve SponsorUserID when supplied (Accepts UserID or EmailAddress)
        DECLARE @ResolvedSponsorID VARCHAR(100) = NULL;
        IF @SponsorUserID IS NOT NULL
        BEGIN
            SELECT TOP 1 @ResolvedSponsorID = ud.UserID
            FROM dbo.Tb_UserDesc ud WITH (NOLOCK)
            INNER JOIN dbo.Tb_User u WITH (NOLOCK) ON ud.UUID = u.UUID
            WHERE ud.UserID = @SponsorUserID OR LOWER(u.EmailAddress) = LOWER(@SponsorUserID);

            IF @ResolvedSponsorID IS NULL
            BEGIN
                SELECT -3 AS ResultCode, 'Invalid Sponsor / Referral ID provided.' AS Message;
                RETURN;
            END
        END
        ELSE IF @AssignRoleId = 3
        BEGIN
            SELECT -3 AS ResultCode, 'Referral ID is required for End User registration.' AS Message;
            RETURN;
        END

        BEGIN TRY
            BEGIN TRANSACTION;

            INSERT INTO dbo.Tb_User (
                UUID, FullName, EmailAddress, MobileNumber, Password, ReferralCode,
                IsEmailVerified, SignupMethod, CreatedDate, IsActive, SessionId
            )
            VALUES (
                @TargetUUID, @FullName, @EmailAddress, @MobileNumber, @PasswordHash, ISNULL(@ResolvedSponsorID, ''),
                1, '1', GETDATE(), ISNULL(@IsActive, 1), NULL
            );

            INSERT INTO dbo.Tb_UserDesc (
                UUID, UserID, RoleID, FullName, Username, DateOfBirth, Gender,
                EmailAddress, MobileNumber, AddressLine1, AddressLine2, Country,
                State, City, Pincode, AboutNotes, CreatedBy, CreatedDate, isActive
            )
            VALUES (
                @TargetUUID, @UserID, @AssignRoleId, @FullName, @Username, @DateOfBirth, @Gender,
                @EmailAddress, @MobileNumber, @AddressLine1, @AddressLine2, ISNULL(NULLIF(@Country, ''), 'India'),
                @State, @City, @Pincode, @AboutNotes, @AdminUUID, GETDATE(), ISNULL(@IsActive, 1)
            );

            -- Reuse EV_AssignReferral for Tb_Referral & Tb_UserRelationship
            IF @ResolvedSponsorID IS NOT NULL
            BEGIN
                DECLARE @AssignResult INT;
                EXEC dbo.EV_AssignReferral
                    @NewUserUUID = @TargetUUID,
                    @SponsorUserID = @ResolvedSponsorID,
                    @Result = @AssignResult OUTPUT;

                IF @AssignResult <> 1
                BEGIN
                    IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
                    SELECT -3 AS ResultCode, 'Failed to assign Sponsor / Referral relationship.' AS Message;
                    RETURN;
                END
            END

            IF @PackageId IS NOT NULL
            BEGIN
                INSERT INTO dbo.Tb_UserPackage (UUID, PackageId, PurchaseDate, IsActive)
                VALUES (@TargetUUID, @PackageId, GETDATE(), 1);
            END

            COMMIT TRANSACTION;
            SELECT 1 AS ResultCode, 'User created successfully.' AS Message, @TargetUUID AS UUID, @UserID AS UserID;
        END TRY
        BEGIN CATCH
            IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
            SELECT 0 AS ResultCode, ERROR_MESSAGE() AS Message;
        END CATCH
        RETURN;
    END

    -- =============================================================================================
    -- ACTION 4: UPDATE USER (Reuses EV_EditUser, EV_UpdateProfilePicture, EV_ResetPassword)
    -- =============================================================================================
    IF @ActionType = 4
    BEGIN
        DECLARE @EditUUID VARCHAR(36) = NULL;
        DECLARE @CurFullName VARCHAR(100), @CurUsername VARCHAR(50), @CurEmail VARCHAR(150);
        DECLARE @CurMobile VARCHAR(20), @CurWhatsApp VARCHAR(20), @CurDOB DATE, @CurGender VARCHAR(20), @CurNat VARCHAR(50);
        DECLARE @CurAddr1 VARCHAR(255), @CurAddr2 VARCHAR(255), @CurCountry VARCHAR(100), @CurState VARCHAR(100), @CurCity VARCHAR(100), @CurPin VARCHAR(20);
        DECLARE @CurAcctHolder VARCHAR(100), @CurAcctNo VARCHAR(50), @CurBank VARCHAR(100), @CurBranch VARCHAR(100), @CurIFSC VARCHAR(20), @CurAcctType VARCHAR(50), @CurBankNotes VARCHAR(200);

        SELECT TOP 1
            @EditUUID = u.UUID,
            @CurEmail = u.EmailAddress,
            @CurFullName = COALESCE(NULLIF(@FullName, ''), u.FullName, ud.FullName),
            @CurUsername = ud.Username,
            @CurMobile = COALESCE(@MobileNumber, u.MobileNumber, ud.MobileNumber),
            @CurWhatsApp = ud.WhatsAppNumber,
            @CurDOB = COALESCE(@DateOfBirth, ud.DateOfBirth),
            @CurGender = COALESCE(@Gender, ud.Gender),
            @CurNat = ud.Nationality,
            @CurAddr1 = CASE WHEN @AddressLine1 IS NOT NULL THEN @AddressLine1 ELSE ud.AddressLine1 END,
            @CurAddr2 = CASE WHEN @AddressLine2 IS NOT NULL THEN @AddressLine2 ELSE ud.AddressLine2 END,
            @CurCountry = COALESCE(@Country, ud.Country),
            @CurState = COALESCE(@State, ud.State),
            @CurCity = COALESCE(@City, ud.City),
            @CurPin = COALESCE(@Pincode, ud.Pincode),
            @CurAcctHolder = b.AccountHolderName,
            @CurAcctNo = b.AccountNumber,
            @CurBank = b.BankName,
            @CurBranch = b.BranchName,
            @CurIFSC = b.IFSCCode,
            @CurAcctType = b.AccountType,
            @CurBankNotes = b.AdditionalBankNotes
        FROM dbo.Tb_User u
        LEFT JOIN dbo.Tb_UserDesc ud ON u.UUID = ud.UUID
        LEFT JOIN dbo.Tb_BankInfo b ON u.UUID = b.UUID
        WHERE u.UUID = @TargetUUID OR ud.UserID = @UserIdentifier;

        IF @EditUUID IS NULL
        BEGIN
            SELECT -1 AS ResultCode, 'User not found.' AS Message;
            RETURN;
        END

        -- Check mobile uniqueness across ALL accounts (including inactive)
        IF @MobileNumber IS NOT NULL AND LTRIM(RTRIM(@MobileNumber)) <> '' AND EXISTS (
            SELECT 1 FROM dbo.Tb_User WHERE MobileNumber = @MobileNumber AND UUID <> @EditUUID
        )
        BEGIN
            SELECT -3 AS ResultCode, 'Mobile number is already in use by another account.' AS Message;
            RETURN;
        END

        BEGIN TRY
            BEGIN TRANSACTION;

            -- 1. Reuse EV_EditUser for core, personal, contact, address & profile image update
            DECLARE @EditResult INT = 0;
            EXEC dbo.EV_EditUser
                @UUID = @EditUUID,
                @FullName = @CurFullName,
                @Username = @CurUsername,
                @DateOfBirth = @CurDOB,
                @Gender = @CurGender,
                @Nationality = @CurNat,
                @ProfilePicturePath = @ProfilePicturePath,
                @MobileNumber = @CurMobile,
                @WhatsAppNumber = @CurWhatsApp,
                @AddressLine1 = @CurAddr1,
                @AddressLine2 = @CurAddr2,
                @Country = @CurCountry,
                @State = @CurState,
                @City = @CurCity,
                @Pincode = @CurPin,
                @AccountHolderName = @CurAcctHolder,
                @AccountNumber = @CurAcctNo,
                @BankName = @CurBank,
                @BranchName = @CurBranch,
                @IFSCCode = @CurIFSC,
                @AccountType = @CurAcctType,
                @AdditionalBankNotes = @CurBankNotes,
                @Result = @EditResult OUTPUT;

            IF @EditResult <> 1
            BEGIN
                IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
                SELECT CASE WHEN @EditResult = -3 THEN -3 ELSE 0 END AS ResultCode,
                       CASE WHEN @EditResult = -3 THEN 'Mobile number is already in use.' ELSE 'Failed to update profile.' END AS Message;
                RETURN;
            END

            -- 2. Reuse EV_UpdateProfilePicture when explicitly clearing avatar
            IF @ClearAvatar = 1
            BEGIN
                EXEC dbo.EV_UpdateProfilePicture @UUID = @EditUUID, @ProfilePicturePath = NULL;
            END

            -- 3. Apply admin-specific updates (IsActive, RoleID, AboutNotes, ModifiedBy)
            IF @IsActive IS NOT NULL
            BEGIN
                UPDATE dbo.Tb_User SET IsActive = @IsActive WHERE UUID = @EditUUID;
            END

            UPDATE dbo.Tb_UserDesc
            SET
                RoleID = COALESCE(@RoleId, RoleID),
                AboutNotes = CASE WHEN @AboutNotes IS NOT NULL THEN @AboutNotes ELSE AboutNotes END,
                isActive = COALESCE(@IsActive, isActive),
                ModifiedBy = @AdminUUID,
                ModifiedDate = GETDATE()
            WHERE UUID = @EditUUID;

            -- 4. Reuse EV_ResetPassword for active user password reset (or direct update if account is inactive)
            IF NULLIF(@PasswordHash, '') IS NOT NULL
            BEGIN
                DECLARE @PwdResult INT = 0;
                EXEC dbo.EV_ResetPassword @EmailAddress = @CurEmail, @Password = @PasswordHash, @Result = @PwdResult OUTPUT;
                IF @PwdResult = -1
                BEGIN
                    UPDATE dbo.Tb_User SET Password = @PasswordHash WHERE UUID = @EditUUID;
                END
            END

            -- 5. Package assignment or status update on Tb_UserPackage
            IF @PackageId IS NOT NULL
            BEGIN
                IF @PackageId = -1
                BEGIN
                    UPDATE dbo.Tb_UserPackage SET IsActive = 0 WHERE UUID = @EditUUID;
                END
                ELSE IF EXISTS (SELECT 1 FROM dbo.Tb_UserPackage WHERE UUID = @EditUUID AND PackageId = @PackageId)
                BEGIN
                    UPDATE dbo.Tb_UserPackage
                    SET IsActive = CASE WHEN @PackageStatusCode IS NOT NULL THEN CAST(@PackageStatusCode AS BIT) ELSE 1 END
                    WHERE UUID = @EditUUID AND PackageId = @PackageId;
                END
                ELSE
                BEGIN
                    INSERT INTO dbo.Tb_UserPackage (UUID, PackageId, PurchaseDate, IsActive)
                    VALUES (@EditUUID, @PackageId, GETDATE(), CAST(ISNULL(@PackageStatusCode, 1) AS BIT));
                END
            END
            ELSE IF @PackageStatusCode IS NOT NULL
            BEGIN
                ;WITH LatestPkg AS (
                    SELECT TOP 1 UserPackageId
                    FROM dbo.Tb_UserPackage
                    WHERE UUID = @EditUUID
                    ORDER BY IsActive DESC, PurchaseDate DESC
                )
                UPDATE up
                SET up.IsActive = CAST(@PackageStatusCode AS BIT)
                FROM dbo.Tb_UserPackage up
                INNER JOIN LatestPkg lp ON up.UserPackageId = lp.UserPackageId;
            END

            COMMIT TRANSACTION;
            SELECT 1 AS ResultCode, 'User updated successfully.' AS Message, @EditUUID AS UUID;
        END TRY
        BEGIN CATCH
            IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
            SELECT 0 AS ResultCode, ERROR_MESSAGE() AS Message;
        END CATCH
        RETURN;
    END

    -- =============================================================================================
    -- ACTION 5: KYC SUBMISSIONS LIST, STATS & MASTERS
    -- =============================================================================================
    IF @ActionType = 5
    BEGIN
        -- Result Set 1: Global KYC Stats
        SELECT
            COUNT(1) AS TotalSubmissions,
            SUM(CASE WHEN k.KYCStatusId = 1 THEN 1 ELSE 0 END) AS PendingCount,
            SUM(CASE WHEN k.KYCStatusId = 2 THEN 1 ELSE 0 END) AS ApprovedCount,
            SUM(CASE WHEN k.KYCStatusId = 3 THEN 1 ELSE 0 END) AS RejectedCount
        FROM dbo.Tb_UserKYC k WITH (NOLOCK);

        DROP TABLE IF EXISTS #FilteredKyc;
        CREATE TABLE #FilteredKyc (
            KYCId                    INT PRIMARY KEY,
            UUID                     VARCHAR(36),
            UserID                   VARCHAR(100),
            FullName                 NVARCHAR(200),
            EmailAddress             VARCHAR(150),
            MobileNumber             VARCHAR(20),
            ProfilePicturePath       VARCHAR(500),
            UserCreatedDate          DATETIME,
            DateOfBirth              DATE,
            Gender                   VARCHAR(20),
            AddressLine1             VARCHAR(255),
            AddressLine2             VARCHAR(255),
            CityName                 VARCHAR(100),
            StateName                VARCHAR(100),
            Country                  VARCHAR(100),
            Pincode                  VARCHAR(20),
            ApplicationId            VARCHAR(50),
            IdentityTypeId           INT,
            IdentityTypeName         VARCHAR(50),
            PanNumber                VARCHAR(255),
            IdentityProofNumber      VARCHAR(255),
            IdentityProofFrontPath   NVARCHAR(MAX),
            IdentityProofBackPath    NVARCHAR(MAX),
            PanCardPath              NVARCHAR(MAX),
            KYCStatusId              INT,
            KYCStatusName            NVARCHAR(50),
            RejectionReasonId        INT,
            RejectionReason          NVARCHAR(MAX),
            SubmittedDate            DATETIME,
            ModifiedDate             DATETIME
        );

        INSERT INTO #FilteredKyc
        SELECT
            k.KYCId,
            k.UUID,
            ud.UserID,
            COALESCE(NULLIF(LTRIM(RTRIM(u.FullName)), ''), ud.FullName, ud.UserID) AS FullName,
            u.EmailAddress,
            COALESCE(NULLIF(LTRIM(RTRIM(u.MobileNumber)), ''), ud.MobileNumber) AS MobileNumber,
            ud.ProfilePicturePath,
            u.CreatedDate AS UserCreatedDate,
            ud.DateOfBirth,
            ud.Gender,
            ud.AddressLine1,
            ud.AddressLine2,
            COALESCE(c.CityName, ud.City) AS CityName,
            ud.State AS StateName,
            ud.Country,
            ud.Pincode,
            k.ApplicationId,
            k.IdentityTypeId,
            it.IdentityTypeName,
            k.PanNumber,
            k.IdentityProofNumber,
            k.IdentityProofFrontPath,
            k.IdentityProofBackPath,
            k.PanCardPath,
            k.KYCStatusId,
            ks.StatusName AS KYCStatusName,
            k.RejectionReasonId,
            rr.ReasonText AS RejectionReason,
            k.SubmittedDate,
            k.ModifiedDate
        FROM dbo.Tb_UserKYC k WITH (NOLOCK)
        INNER JOIN dbo.Tb_User u WITH (NOLOCK) ON k.UUID = u.UUID
        LEFT JOIN dbo.Tb_UserDesc ud WITH (NOLOCK) ON k.UUID = ud.UUID
        LEFT JOIN dbo.Tb_Cities c WITH (NOLOCK) ON TRY_CAST(ud.City AS INT) = c.CityID
        LEFT JOIN dbo.Tb_IdentityTypeMaster it WITH (NOLOCK) ON k.IdentityTypeId = it.IdentityTypeId
        LEFT JOIN dbo.Tb_KYCStatusMaster ks WITH (NOLOCK) ON k.KYCStatusId = ks.KYCStatusId
        LEFT JOIN dbo.Tb_KYCRejectionReasonMaster rr WITH (NOLOCK) ON k.RejectionReasonId = rr.RejectionReasonId
        WHERE (@StatusCode IS NULL OR k.KYCStatusId = @StatusCode)
          AND (@IdentityTypeId IS NULL OR k.IdentityTypeId = @IdentityTypeId)
          AND (@StartDate IS NULL OR COALESCE(k.ModifiedDate, k.SubmittedDate) >= @StartDate)
          AND (@EndBound IS NULL OR COALESCE(k.ModifiedDate, k.SubmittedDate) <= @EndBound)
          AND (
              @SearchQuery IS NULL
              OR COALESCE(u.FullName, ud.FullName, '') LIKE '%' + @SearchQuery + '%'
              OR ISNULL(u.EmailAddress, '') LIKE '%' + @SearchQuery + '%'
              OR ISNULL(ud.UserID, '') LIKE '%' + @SearchQuery + '%'
              OR ISNULL(u.MobileNumber, '') LIKE '%' + @SearchQuery + '%'
              OR ISNULL(k.ApplicationId, '') LIKE '%' + @SearchQuery + '%'
          );

        -- Result Set 2: Filtered Count
        SELECT COUNT(1) AS TotalFiltered FROM #FilteredKyc;

        -- Result Set 3: Paginated KYC Submissions
        SELECT *
        FROM #FilteredKyc
        ORDER BY COALESCE(ModifiedDate, SubmittedDate) DESC, KYCId DESC
        OFFSET (@PageNumber - 1) * @PageSize ROWS
        FETCH NEXT @PageSize ROWS ONLY;

        -- Result Set 4: KYC Statuses
        SELECT KYCStatusId, StatusName
        FROM dbo.Tb_KYCStatusMaster WITH (NOLOCK)
        WHERE IsActive = 1
        ORDER BY KYCStatusId ASC;

        -- Result Set 5: Identity Proof Types (reuses dbo.EV_GetIdentityProofTypes)
        EXEC dbo.EV_GetIdentityProofTypes;

        -- Result Set 6: KYC Rejection Reasons
        SELECT RejectionReasonId, ReasonText, [Type]
        FROM dbo.Tb_KYCRejectionReasonMaster WITH (NOLOCK)
        WHERE IsActive = 1
        ORDER BY CASE WHEN [Type] = 'Manual' THEN 0 ELSE 1 END, RejectionReasonId ASC;

        RETURN;
    END

    -- =============================================================================================
    -- ACTION 6: ADMIN KYC DECISION (Reuses EV_ManageUserKYC @Action = 3)
    -- =============================================================================================
    IF @ActionType = 6
    BEGIN
        IF NOT EXISTS (SELECT 1 FROM dbo.Tb_UserKYC WHERE UUID = @TargetUUID)
        BEGIN
            SELECT 0 AS ResultCode, 'KYC record not found for user.' AS Message;
            RETURN;
        END

        IF @KYCStatusId NOT IN (1, 2, 3)
        BEGIN
            SELECT 0 AS ResultCode, 'Invalid KYC status code.' AS Message;
            RETURN;
        END

        DECLARE @EffectiveReasonId INT = CASE
            WHEN @KYCStatusId = 2 THEN NULL
            WHEN @RejectionReasonId IS NOT NULL THEN @RejectionReasonId
            WHEN @KYCStatusId IN (1, 3) AND @Remarks IS NOT NULL THEN (
                SELECT TOP 1 RejectionReasonId FROM dbo.Tb_KYCRejectionReasonMaster WHERE IsActive = 1 AND [Type] = 'Manual' ORDER BY RejectionReasonId DESC
            )
            ELSE NULL
        END;

        BEGIN TRY
            -- Reuse EV_ManageUserKYC (@Action = 3) to update KYC status, clear rejected paths & initialize Tb_Wallet
            DECLARE @KycExecResult TABLE (Success INT, Message NVARCHAR(255));
            INSERT INTO @KycExecResult (Success, Message)
            EXEC dbo.EV_ManageUserKYC
                @Action = 3,
                @UUID = @TargetUUID,
                @KYCStatusId = @KYCStatusId,
                @RejectionReasonId = @EffectiveReasonId;

            -- Ensure Tb_User.IsKYCVerified also syncs back to 1 when resubmission is requested
            IF @KYCStatusId = 1
            BEGIN
                UPDATE dbo.Tb_User SET IsKYCVerified = 1 WHERE UUID = @TargetUUID;
            END

            SELECT
                1 AS ResultCode,
                CASE
                    WHEN @KYCStatusId = 2 THEN 'KYC verified and wallet initialized successfully.'
                    WHEN @KYCStatusId = 3 THEN 'KYC submission rejected.'
                    ELSE 'KYC resubmission requested.'
                END AS Message,
                u.EmailAddress,
                COALESCE(NULLIF(LTRIM(RTRIM(u.FullName)), ''), ud.FullName, ud.UserID) AS FullName,
                k.ApplicationId,
                COALESCE(@Remarks, rr.ReasonText, 'Document verification requires attention.') AS ReasonText
            FROM dbo.Tb_UserKYC k WITH (NOLOCK)
            INNER JOIN dbo.Tb_User u WITH (NOLOCK) ON k.UUID = u.UUID
            LEFT JOIN dbo.Tb_UserDesc ud WITH (NOLOCK) ON k.UUID = ud.UUID
            LEFT JOIN dbo.Tb_KYCRejectionReasonMaster rr WITH (NOLOCK) ON k.RejectionReasonId = rr.RejectionReasonId
            WHERE k.UUID = @TargetUUID;
        END TRY
        BEGIN CATCH
            SELECT 0 AS ResultCode, ERROR_MESSAGE() AS Message;
        END CATCH
        RETURN;
    END

    -- =============================================================================================
    -- ACTION 7: CSV EXPORTS (TabMode: 1=Users, 2=KYC)
    -- =============================================================================================
    IF @ActionType = 7
    BEGIN
        DROP TABLE IF EXISTS #SelectedUUIDs;
        CREATE TABLE #SelectedUUIDs (UUID VARCHAR(36) PRIMARY KEY);
        IF @TargetUUIDs IS NOT NULL
        BEGIN
            INSERT INTO #SelectedUUIDs (UUID)
            SELECT DISTINCT LTRIM(RTRIM(value))
            FROM STRING_SPLIT(@TargetUUIDs, ',')
            WHERE LTRIM(RTRIM(value)) <> '';
        END

        IF @TabMode = 2
        BEGIN
            SELECT
                ud.UserID,
                COALESCE(NULLIF(LTRIM(RTRIM(u.FullName)), ''), ud.FullName, ud.UserID) AS FullName,
                u.EmailAddress,
                COALESCE(NULLIF(LTRIM(RTRIM(u.MobileNumber)), ''), ud.MobileNumber) AS MobileNumber,
                k.ApplicationId,
                it.IdentityTypeName,
                ks.StatusName AS KYCStatusName,
                rr.ReasonText AS RejectionReason,
                k.SubmittedDate,
                k.ModifiedDate
            FROM dbo.Tb_UserKYC k WITH (NOLOCK)
            INNER JOIN dbo.Tb_User u WITH (NOLOCK) ON k.UUID = u.UUID
            LEFT JOIN dbo.Tb_UserDesc ud WITH (NOLOCK) ON k.UUID = ud.UUID
            LEFT JOIN dbo.Tb_IdentityTypeMaster it WITH (NOLOCK) ON k.IdentityTypeId = it.IdentityTypeId
            LEFT JOIN dbo.Tb_KYCStatusMaster ks WITH (NOLOCK) ON k.KYCStatusId = ks.KYCStatusId
            LEFT JOIN dbo.Tb_KYCRejectionReasonMaster rr WITH (NOLOCK) ON k.RejectionReasonId = rr.RejectionReasonId
            WHERE (NOT EXISTS (SELECT 1 FROM #SelectedUUIDs) OR EXISTS (SELECT 1 FROM #SelectedUUIDs su WHERE su.UUID = k.UUID))
              AND (@StatusCode IS NULL OR k.KYCStatusId = @StatusCode)
              AND (@IdentityTypeId IS NULL OR k.IdentityTypeId = @IdentityTypeId)
              AND (@StartDate IS NULL OR COALESCE(k.ModifiedDate, k.SubmittedDate) >= @StartDate)
              AND (@EndBound IS NULL OR COALESCE(k.ModifiedDate, k.SubmittedDate) <= @EndBound)
              AND (
                  @SearchQuery IS NULL
                  OR COALESCE(u.FullName, ud.FullName, '') LIKE '%' + @SearchQuery + '%'
                  OR ISNULL(u.EmailAddress, '') LIKE '%' + @SearchQuery + '%'
                  OR ISNULL(ud.UserID, '') LIKE '%' + @SearchQuery + '%'
                  OR ISNULL(u.MobileNumber, '') LIKE '%' + @SearchQuery + '%'
                  OR ISNULL(k.ApplicationId, '') LIKE '%' + @SearchQuery + '%'
              )
            ORDER BY COALESCE(k.ModifiedDate, k.SubmittedDate) DESC;
        END
        ELSE
        BEGIN
            SELECT
                ud.UserID,
                COALESCE(NULLIF(LTRIM(RTRIM(u.FullName)), ''), ud.FullName, ud.UserID) AS FullName,
                u.EmailAddress,
                COALESCE(NULLIF(LTRIM(RTRIM(u.MobileNumber)), ''), ud.MobileNumber) AS MobileNumber,
                COALESCE(rt.RoleName, 'User') AS RoleName,
                pkg.PackageName AS ActivePackageName,
                rel.ParentUserId AS SponsorUserID,
                CASE WHEN ISNULL(u.IsActive, 1) = 1 THEN 'Active' ELSE 'Inactive' END AS AccountStatus,
                u.CreatedDate
            FROM dbo.Tb_User u WITH (NOLOCK)
            LEFT JOIN dbo.Tb_UserDesc ud WITH (NOLOCK) ON u.UUID = ud.UUID
            LEFT JOIN dbo.Tb_RoleTypeDesc rt WITH (NOLOCK) ON ud.RoleID = rt.RoleID
            OUTER APPLY (
                SELECT TOP 1 up.PackageId, p.PackageName, p.Price
                FROM dbo.Tb_UserPackage up WITH (NOLOCK)
                INNER JOIN dbo.Tb_Package p WITH (NOLOCK) ON up.PackageId = p.PackageId
                WHERE up.UUID = u.UUID
                ORDER BY up.IsActive DESC, p.Price DESC, up.PurchaseDate DESC
            ) pkg
            OUTER APPLY (
                SELECT TOP 1 ur.ParentUserId
                FROM dbo.Tb_UserRelationship ur WITH (NOLOCK)
                WHERE ur.ChildUserId = ud.UserID AND ur.Level = 1
                ORDER BY ur.CreatedDate DESC
            ) rel
            WHERE (NOT EXISTS (SELECT 1 FROM #SelectedUUIDs) OR EXISTS (SELECT 1 FROM #SelectedUUIDs su WHERE su.UUID = u.UUID))
              AND (@RoleId IS NULL OR ISNULL(ud.RoleID, 3) = @RoleId)
              AND (@StatusCode IS NULL OR CAST(ISNULL(u.IsActive, 1) AS INT) = @StatusCode)
              AND (
                  @PackageId IS NULL
                  OR (@PackageId = -1 AND pkg.PackageId IS NULL)
                  OR (@PackageId > 0 AND pkg.PackageId = @PackageId)
              )
              AND (@StartDate IS NULL OR u.CreatedDate >= @StartDate)
              AND (@EndBound IS NULL OR u.CreatedDate <= @EndBound)
              AND (
                  @SearchQuery IS NULL
                  OR COALESCE(u.FullName, ud.FullName, '') LIKE '%' + @SearchQuery + '%'
                  OR ISNULL(u.EmailAddress, '') LIKE '%' + @SearchQuery + '%'
                  OR ISNULL(ud.UserID, '') LIKE '%' + @SearchQuery + '%'
                  OR ISNULL(u.MobileNumber, '') LIKE '%' + @SearchQuery + '%'
              )
            ORDER BY u.CreatedDate DESC;
        END

        RETURN;
    END

    -- =============================================================================================
    -- ACTION 8: REFERENCE LOOKUP MASTERS
    -- =============================================================================================
    IF @ActionType = 8
    BEGIN
        -- Result Set 1: Roles
        SELECT RoleID, RoleName FROM dbo.Tb_RoleTypeDesc WITH (NOLOCK) WHERE IsActive = 1 ORDER BY RoleID ASC;

        -- Result Set 2: Genders (reuses dbo.EV_GetGenders)
        EXEC dbo.EV_GetGenders;

        -- Result Set 3: Packages (reuses dbo.EV_GetPackages)
        EXEC dbo.EV_GetPackages;

        -- Result Set 4: Account Types (reuses dbo.EV_GetBankAccountTypes)
        EXEC dbo.EV_GetBankAccountTypes;

        -- Result Set 5: KYC Statuses
        SELECT KYCStatusId, StatusName FROM dbo.Tb_KYCStatusMaster WITH (NOLOCK) WHERE IsActive = 1 ORDER BY KYCStatusId ASC;

        -- Result Set 6: Identity Document Types (reuses dbo.EV_GetIdentityProofTypes)
        EXEC dbo.EV_GetIdentityProofTypes;

        -- Result Set 7: KYC Rejection Reasons
        SELECT RejectionReasonId, ReasonText, [Type]
        FROM dbo.Tb_KYCRejectionReasonMaster WITH (NOLOCK)
        WHERE IsActive = 1
        ORDER BY CASE WHEN [Type] = 'Manual' THEN 0 ELSE 1 END, RejectionReasonId ASC;

        -- Result Set 8: Sponsors / Users Selector (For Referral ID & Edit User Selector)
        SELECT
            u.UUID,
            ud.UserID,
            COALESCE(NULLIF(LTRIM(RTRIM(u.FullName)), ''), ud.FullName, ud.UserID) AS FullName,
            u.EmailAddress,
            ISNULL(ud.RoleID, 3) AS RoleID,
            COALESCE(rt.RoleName, 'User') AS RoleName,
            ISNULL(u.IsActive, 1) AS IsActive
        FROM dbo.Tb_User u WITH (NOLOCK)
        INNER JOIN dbo.Tb_UserDesc ud WITH (NOLOCK) ON u.UUID = ud.UUID
        LEFT JOIN dbo.Tb_RoleTypeDesc rt WITH (NOLOCK) ON ud.RoleID = rt.RoleID
        ORDER BY FullName ASC;

        RETURN;
    END
END
GO
