-- ============================================================================
-- EduVora Package Content Storage Paths, RepoMaster & Mapping Sync Migration
-- Run this script once in SQL Server Management Studio (SSMS)
-- ============================================================================

-- 1. Update RepoMaster (dbo.Tb_FileRepositoryMaster) paths to \\EDUVORA-001\EduVora-001\PackageContent
UPDATE dbo.Tb_FileRepositoryMaster
SET RepositoryPath = N'\\EDUVORA-001\EduVora-001\PackageContent',
    IsActive = 1,
    UpdatedDate = GETDATE()
WHERE DocumentType = 'PackageContent';

IF EXISTS (SELECT 1 FROM dbo.Tb_FileRepositoryMaster WHERE DocumentType = 'EBooks')
BEGIN
    UPDATE dbo.Tb_FileRepositoryMaster
    SET RepositoryPath = N'\\EDUVORA-001\EduVora-001\PackageContent\ebooks',
        IsActive = 1,
        UpdatedDate = GETDATE()
    WHERE DocumentType = 'EBooks';
END
ELSE
BEGIN
    INSERT INTO dbo.Tb_FileRepositoryMaster (DocumentType, RepositoryPath, IsActive, CreatedDate)
    VALUES ('EBooks', N'\\EDUVORA-001\EduVora-001\PackageContent\ebooks', 1, GETDATE());
END;

IF EXISTS (SELECT 1 FROM dbo.Tb_FileRepositoryMaster WHERE DocumentType = 'AudioBooks')
BEGIN
    UPDATE dbo.Tb_FileRepositoryMaster
    SET RepositoryPath = N'\\EDUVORA-001\EduVora-001\PackageContent\AudioBooks',
        IsActive = 1,
        UpdatedDate = GETDATE()
    WHERE DocumentType = 'AudioBooks';
END
ELSE
BEGIN
    INSERT INTO dbo.Tb_FileRepositoryMaster (DocumentType, RepositoryPath, IsActive, CreatedDate)
    VALUES ('AudioBooks', N'\\EDUVORA-001\EduVora-001\PackageContent\AudioBooks', 1, GETDATE());
END;
GO

-- 2. Align existing ChapterAudioJobs, Tb_EBookChapter, and Tb_PackageEBook paths to UNC share
UPDATE dbo.ChapterAudioJobs
SET AudioFilePath = REPLACE(AudioFilePath, N'C:\Users\indra\OneDrive\Documents\EDUVORA\audiobook-worker\storage\audiobooks\', N'\\EDUVORA-001\EduVora-001\PackageContent\AudioBooks\'),
    ScriptFilePath = REPLACE(ScriptFilePath, N'C:\Users\indra\OneDrive\Documents\EDUVORA\audiobook-worker\storage\audiobooks\', N'\\EDUVORA-001\EduVora-001\PackageContent\AudioBooks\'),
    SourcePdfPath = REPLACE(SourcePdfPath, N'\\EduVora-001\EduVora-001\PackageContent\', N'\\EDUVORA-001\EduVora-001\PackageContent\'),
    UpdatedAt = SYSUTCDATETIME()
WHERE AudioFilePath LIKE N'C:\Users\indra\OneDrive\Documents\EDUVORA\audiobook-worker\storage\audiobooks\%'
   OR ScriptFilePath LIKE N'C:\Users\indra\OneDrive\Documents\EDUVORA\audiobook-worker\storage\audiobooks\%'
   OR SourcePdfPath LIKE N'\\EduVora-001\EduVora-001\PackageContent\%';

UPDATE dbo.Tb_EBookChapter
SET AudioUrlPath = REPLACE(AudioUrlPath, N'C:\Users\indra\OneDrive\Documents\EDUVORA\audiobook-worker\storage\audiobooks\', N'\\EDUVORA-001\EduVora-001\PackageContent\AudioBooks\'),
    ScriptFilePath = REPLACE(ScriptFilePath, N'C:\Users\indra\OneDrive\Documents\EDUVORA\audiobook-worker\storage\audiobooks\', N'\\EDUVORA-001\EduVora-001\PackageContent\AudioBooks\'),
    UpdatedDate = GETDATE()
WHERE AudioUrlPath LIKE N'C:\Users\indra\OneDrive\Documents\EDUVORA\audiobook-worker\storage\audiobooks\%'
   OR ScriptFilePath LIKE N'C:\Users\indra\OneDrive\Documents\EDUVORA\audiobook-worker\storage\audiobooks\%';

UPDATE dbo.Tb_EBookChapter
SET FileSizeText = '4.5 MB',
    UpdatedDate = GETDATE()
WHERE ChapterId = 2 AND FileSizeText IS NULL AND AudioUrlPath IS NOT NULL;

UPDATE dbo.Tb_PackageEBook
SET PdfFilePath = REPLACE(PdfFilePath, N'\\EduVora-001\EduVora-001\PackageContent\', N'\\EDUVORA-001\EduVora-001\PackageContent\'),
    UpdatedDate = GETDATE()
WHERE PdfFilePath LIKE N'\\EduVora-001\EduVora-001\PackageContent\%';
GO

-- 3. Backfill any missing Package <-> EBook / AudioBook product mappings
INSERT INTO dbo.Tb_AdminPackageProductMap (PackageId, ProductType, EBookId, AccessType, IsActive)
SELECT DISTINCT C.PackageId, 'eBook', EB.EBookId, 'Full Access', EB.IsActive
FROM dbo.Tb_PackageEBook EB
INNER JOIN dbo.Tb_Courses C ON EB.CourseId = C.CourseId
WHERE C.PackageId IS NOT NULL
  AND NOT EXISTS (
      SELECT 1 FROM dbo.Tb_AdminPackageProductMap M
      WHERE M.PackageId = C.PackageId AND M.ProductType = 'eBook' AND M.EBookId = EB.EBookId
  );

INSERT INTO dbo.Tb_AdminPackageProductMap (PackageId, ProductType, EBookId, ChapterId, AccessType, IsActive)
SELECT DISTINCT C.PackageId, 'Audio Book', CH.EBookId, CH.ChapterId, 'Full Access', CH.IsActive
FROM dbo.Tb_EBookChapter CH
INNER JOIN dbo.Tb_PackageEBook EB ON CH.EBookId = EB.EBookId
INNER JOIN dbo.Tb_Courses C ON EB.CourseId = C.CourseId
WHERE C.PackageId IS NOT NULL
  AND NOT EXISTS (
      SELECT 1 FROM dbo.Tb_AdminPackageProductMap M
      WHERE M.PackageId = C.PackageId AND M.ProductType = 'Audio Book' AND M.ChapterId = CH.ChapterId
  );
GO

-- 4. Update EV_UpdateChapterAudioJobStatus to store MP3 FileSizeText cleanly
CREATE OR ALTER PROCEDURE dbo.EV_UpdateChapterAudioJobStatus
    @JobId          UNIQUEIDENTIFIER,
    @Status         VARCHAR(30),
    @ScriptFilePath NVARCHAR(500) = NULL,
    @AudioFilePath  NVARCHAR(500) = NULL,
    @DurationSec    INT = NULL,
    @ErrorMessage   NVARCHAR(MAX) = NULL,
    @FileSizeText   VARCHAR(50) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    UPDATE dbo.ChapterAudioJobs
    SET
        Status         = @Status,
        ScriptFilePath = COALESCE(@ScriptFilePath, ScriptFilePath),
        AudioFilePath  = COALESCE(@AudioFilePath, AudioFilePath),
        DurationSec    = COALESCE(@DurationSec, DurationSec),
        ErrorMessage   = @ErrorMessage,
        UpdatedAt      = SYSUTCDATETIME()
    WHERE JobId = @JobId;

    IF UPPER(@Status) = 'COMPLETED'
    BEGIN
        DECLARE @EBookId INT, @ChapterId INT, @CourseId INT, @ChapterNum INT;
        SELECT
            @EBookId = EBookId,
            @ChapterId = ChapterId,
            @CourseId = CourseId,
            @ChapterNum = ChapterNumber
        FROM dbo.ChapterAudioJobs
        WHERE JobId = @JobId;

        IF @ChapterId IS NULL AND @EBookId IS NOT NULL
        BEGIN
            SELECT TOP 1 @ChapterId = ChapterId
            FROM dbo.Tb_EBookChapter
            WHERE EBookId = @EBookId
            ORDER BY DisplayOrder ASC, ChapterId ASC;
        END

        IF @ChapterId IS NOT NULL
        BEGIN
            UPDATE dbo.Tb_EBookChapter
            SET
                AudioUrlPath         = COALESCE(@AudioFilePath, AudioUrlPath),
                AudioDurationSeconds = COALESCE(@DurationSec, AudioDurationSeconds),
                ScriptFilePath       = COALESCE(@ScriptFilePath, ScriptFilePath),
                FileSizeText         = COALESCE(@FileSizeText, FileSizeText),
                UpdatedDate          = GETDATE()
            WHERE ChapterId = @ChapterId;
        END

        IF @EBookId IS NOT NULL AND @DurationSec IS NOT NULL AND @DurationSec > 0
        BEGIN
            DECLARE @Mins INT = CASE WHEN @DurationSec < 60 THEN 1 ELSE CEILING(@DurationSec / 60.0) END;
            UPDATE dbo.Tb_PackageEBook
            SET
                DurationText = CAST(@Mins AS VARCHAR(10)) + 'm audio',
                UpdatedDate  = GETDATE()
            WHERE EBookId = @EBookId;
        END
    END
END;
GO

-- 5. Update EV_AdminManagePackages for mapping sync & accurate audio file size
-- =========================================================================================
-- 3. ADMIN PACKAGE & PRODUCT MANAGEMENT UNIFIED STORED PROCEDURE
-- =========================================================================================
CREATE OR ALTER PROCEDURE dbo.EV_AdminManagePackages
    @ActionType         INT = 1,               -- 1=PkgList, 2=PkgDetail, 3=PkgMutate, 4=EBookList, 5=EBookMutate, 6=AudioList, 7=AudioMutate, 8=MapList, 9=MapMutate, 10=PricingList, 11=PricingMutate, 12=AccessList, 13=AccessMutate
    @SubAction          INT = 1,               -- Action-specific operation code
    @SearchQuery        NVARCHAR(150) = NULL,
    @StatusFilter       VARCHAR(50) = NULL,
    @VisibilityFilter   VARCHAR(50) = NULL,
    @PriceRangeFilter   VARCHAR(50) = NULL,
    @CategoryFilter     NVARCHAR(100) = NULL,
    @LanguageFilter     NVARCHAR(50) = NULL,
    @ProductTypeFilter  VARCHAR(50) = NULL,
    @SortDir            VARCHAR(10) = 'desc',
    @PageNumber         INT = 1,
    @PageSize           INT = 10,

    -- Target IDs
    @PackageId          INT = NULL,
    @CourseId           INT = NULL,
    @EBookId            INT = NULL,
    @ChapterId          INT = NULL,
    @MappingId          INT = NULL,
    @OfferId            INT = NULL,
    @AccessId           INT = NULL,
    @TargetIds          VARCHAR(MAX) = NULL,
    @AdminUUID          VARCHAR(36) = NULL,

    -- Package Fields
    @PackageCode        VARCHAR(30) = NULL,
    @PackageName        NVARCHAR(150) = NULL,
    @ShortDescription   NVARCHAR(500) = NULL,
    @DetailedDescr      NVARCHAR(MAX) = NULL,
    @Price              DECIMAL(18,2) = NULL,
    @OriginalPrice      DECIMAL(18,2) = NULL,
    @Category           NVARCHAR(100) = NULL,
    @Difficulty         VARCHAR(50) = NULL,
    @Tags               NVARCHAR(500) = NULL,
    @Theme              VARCHAR(30) = NULL,
    @CoverImagePath     NVARCHAR(500) = NULL,
    @AccessDuration     NVARCHAR(100) = NULL,
    @PricingValidity    NVARCHAR(120) = NULL,
    @IsActive           BIT = NULL,
    @IsVisible          BIT = NULL,
    @IsFeatured         BIT = NULL,
    @IsBestseller       BIT = NULL,
    @AllowDownload      BIT = NULL,
    @AllowOffline       BIT = NULL,

    -- EBook & Audio Fields
    @Code               VARCHAR(30) = NULL,
    @Title              NVARCHAR(255) = NULL,
    @Language           NVARCHAR(50) = NULL,
    @TotalPages         INT = NULL,
    @FileSizeText       VARCHAR(50) = NULL,
    @PdfFilePath        NVARCHAR(500) = NULL,
    @AudioUrlPath       NVARCHAR(500) = NULL,
    @AudioDurationSec   INT = NULL,
    @AccessType         VARCHAR(50) = NULL,
    @EBookIdsCsv        VARCHAR(MAX) = NULL,
    @ChapterIdsCsv      VARCHAR(MAX) = NULL,

    -- Offer / Access Matrix Fields
    @OfferType          VARCHAR(30) = NULL,
    @DiscountValue      DECIMAL(18,2) = NULL,
    @ApplicablePackages NVARCHAR(255) = NULL,
    @EBookCountOverride INT = NULL,
    @AudioCountOverride INT = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF @PageNumber IS NULL OR @PageNumber < 1 SET @PageNumber = 1;
    IF @PageSize IS NULL OR @PageSize < 1 SET @PageSize = 10;
    IF NULLIF(LTRIM(RTRIM(@SearchQuery)), '') IS NULL SET @SearchQuery = NULL;
    IF NULLIF(LTRIM(RTRIM(@StatusFilter)), '') IS NULL OR LOWER(@StatusFilter) = 'all' SET @StatusFilter = NULL;
    IF NULLIF(LTRIM(RTRIM(@VisibilityFilter)), '') IS NULL OR LOWER(@VisibilityFilter) = 'all' SET @VisibilityFilter = NULL;
    IF NULLIF(LTRIM(RTRIM(@PriceRangeFilter)), '') IS NULL OR LOWER(@PriceRangeFilter) = 'all' SET @PriceRangeFilter = NULL;
    IF NULLIF(LTRIM(RTRIM(@CategoryFilter)), '') IS NULL OR LOWER(@CategoryFilter) = 'all' SET @CategoryFilter = NULL;
    IF NULLIF(LTRIM(RTRIM(@LanguageFilter)), '') IS NULL OR LOWER(@LanguageFilter) = 'all' SET @LanguageFilter = NULL;
    IF NULLIF(LTRIM(RTRIM(@ProductTypeFilter)), '') IS NULL OR LOWER(@ProductTypeFilter) = 'all' SET @ProductTypeFilter = NULL;

    DECLARE @ActorName NVARCHAR(100) = COALESCE(
        (SELECT TOP 1 FullName FROM dbo.Tb_User WHERE UUID = @AdminUUID),
        'Admin User'
    );

    -- =====================================================================================
    -- ACTION 1: PACKAGES LIST & STATS
    -- =====================================================================================
    IF @ActionType = 1
    BEGIN
        -- Sales per package from completed orders + active user packages fallback
        ;WITH PkgSales AS (
            SELECT
                OI.PackageId,
                COUNT(DISTINCT O.OrderId) AS CompletedSales
            FROM dbo.Tb_OrderItem OI
            INNER JOIN dbo.Tb_Order O ON OI.OrderId = O.OrderId
            WHERE O.OrderStatusId IN ('2', 'COMPLETED')
            GROUP BY OI.PackageId
        ),
        PkgContents AS (
            SELECT
                P.PackageId,
                COUNT(DISTINCT C.CourseId) AS CoursesCount,
                (
                    SELECT COUNT(DISTINCT X.EBookId)
                    FROM (
                        SELECT EB.EBookId
                        FROM dbo.Tb_Courses C2
                        INNER JOIN dbo.Tb_PackageEBook EB ON C2.CourseId = EB.CourseId
                        WHERE C2.PackageId = P.PackageId AND EB.IsActive = 1
                        UNION
                        SELECT M.EBookId
                        FROM dbo.Tb_AdminPackageProductMap M
                        WHERE M.PackageId = P.PackageId AND M.ProductType = 'eBook' AND M.EBookId IS NOT NULL AND M.IsActive = 1
                    ) X
                ) AS EBooksCount,
                (
                    SELECT COUNT(DISTINCT Y.ChapterId)
                    FROM (
                        SELECT CH.ChapterId
                        FROM dbo.Tb_Courses C2
                        INNER JOIN dbo.Tb_PackageEBook EB ON C2.CourseId = EB.CourseId
                        INNER JOIN dbo.Tb_EBookChapter CH ON EB.EBookId = CH.EBookId
                        WHERE C2.PackageId = P.PackageId AND CH.IsActive = 1
                        UNION
                        SELECT M.ChapterId
                        FROM dbo.Tb_AdminPackageProductMap M
                        WHERE M.PackageId = P.PackageId AND M.ProductType = 'Audio Book' AND M.ChapterId IS NOT NULL AND M.IsActive = 1
                    ) Y
                ) AS AudioBooksCount
            FROM dbo.Tb_Package P
            LEFT JOIN dbo.Tb_Courses C ON P.PackageId = C.PackageId AND C.IsActive = 1
            GROUP BY P.PackageId
        ),
        PkgDataset AS (
            SELECT
                P.PackageId,
                COALESCE(P.PackageCode, 'PKG' + RIGHT('000' + CAST(P.PackageId AS VARCHAR(10)), 3)) AS PackageCode,
                P.PackageName,
                P.ShortDescription,
                P.Description,
                P.DescriptionDialog,
                P.CoverImagePath,
                P.Price,
                COALESCE(P.OriginalPrice, P.Price) AS OriginalPrice,
                COALESCE(P.Category, 'Skill Development') AS Category,
                COALESCE(P.Difficulty, 'Intermediate') AS Difficulty,
                P.Tags,
                COALESCE(P.Theme, 'purple') AS Theme,
                P.IsActive,
                P.IsVisible,
                P.IsFeatured,
                P.IsBestseller,
                COALESCE(P.AccessDuration, 'Lifetime Access') AS AccessDuration,
                P.AllowPdfDownload,
                P.AllowAudioOffline,
                ISNULL(PS.CompletedSales, 0) AS SalesCount,
                ISNULL(PC.CoursesCount, 0) AS CoursesCount,
                ISNULL(PC.EBooksCount, 0) AS EBooksCount,
                ISNULL(PC.AudioBooksCount, 0) AS AudioBooksCount
            FROM dbo.Tb_Package P
            LEFT JOIN PkgSales PS ON P.PackageId = PS.PackageId
            LEFT JOIN PkgContents PC ON P.PackageId = PC.PackageId
        ),
        Filtered AS (
            SELECT *
            FROM PkgDataset
            WHERE (@StatusFilter IS NULL OR (@StatusFilter = 'active' AND IsActive = 1) OR (@StatusFilter = 'inactive' AND IsActive = 0))
              AND (@VisibilityFilter IS NULL OR (@VisibilityFilter = 'visible' AND IsVisible = 1) OR (@VisibilityFilter = 'hidden' AND IsVisible = 0))
              AND (
                  @PriceRangeFilter IS NULL
                  OR (@PriceRangeFilter = 'under_1500' AND Price < 1500)
                  OR (@PriceRangeFilter = '1500_5000' AND Price BETWEEN 1500 AND 5000)
                  OR (@PriceRangeFilter = 'above_5000' AND Price > 5000)
              )
              AND (
                  @SearchQuery IS NULL
                  OR PackageName LIKE '%' + @SearchQuery + '%'
                  OR PackageCode LIKE '%' + @SearchQuery + '%'
                  OR ISNULL(ShortDescription, '') LIKE '%' + @SearchQuery + '%'
                  OR ISNULL(Tags, '') LIKE '%' + @SearchQuery + '%'
              )
        )
        -- Result Set 1: Global KPIs + FilteredCount
        SELECT
            (SELECT COUNT(*) FROM dbo.Tb_Package) AS TotalPackages,
            (SELECT COUNT(*) FROM dbo.Tb_Package WHERE IsActive = 1) AS ActivePackages,
            (SELECT COUNT(*) FROM dbo.Tb_Package WHERE IsActive = 0) AS InactivePackages,
            (SELECT COUNT(*) FROM dbo.Tb_Order WHERE OrderStatusId IN ('2', 'COMPLETED')) AS TotalPurchases,
            (SELECT COUNT(*) FROM Filtered) AS FilteredCount
        INTO #PkgStats;

        SELECT * FROM #PkgStats;
        DROP TABLE #PkgStats;

        -- Result Set 2: Paginated Packages
        ;WITH PkgSales2 AS (
            SELECT OI.PackageId, COUNT(DISTINCT O.OrderId) AS CompletedSales
            FROM dbo.Tb_OrderItem OI
            INNER JOIN dbo.Tb_Order O ON OI.OrderId = O.OrderId
            WHERE O.OrderStatusId IN ('2', 'COMPLETED')
            GROUP BY OI.PackageId
        ),
        PkgContents2 AS (
            SELECT
                P.PackageId,
                COUNT(DISTINCT C.CourseId) AS CoursesCount,
                (
                    SELECT COUNT(DISTINCT X.EBookId)
                    FROM (
                        SELECT EB.EBookId
                        FROM dbo.Tb_Courses C2
                        INNER JOIN dbo.Tb_PackageEBook EB ON C2.CourseId = EB.CourseId
                        WHERE C2.PackageId = P.PackageId AND EB.IsActive = 1
                        UNION
                        SELECT M.EBookId
                        FROM dbo.Tb_AdminPackageProductMap M
                        WHERE M.PackageId = P.PackageId AND M.ProductType = 'eBook' AND M.EBookId IS NOT NULL AND M.IsActive = 1
                    ) X
                ) AS EBooksCount,
                (
                    SELECT COUNT(DISTINCT Y.ChapterId)
                    FROM (
                        SELECT CH.ChapterId
                        FROM dbo.Tb_Courses C2
                        INNER JOIN dbo.Tb_PackageEBook EB ON C2.CourseId = EB.CourseId
                        INNER JOIN dbo.Tb_EBookChapter CH ON EB.EBookId = CH.EBookId
                        WHERE C2.PackageId = P.PackageId AND CH.IsActive = 1
                        UNION
                        SELECT M.ChapterId
                        FROM dbo.Tb_AdminPackageProductMap M
                        WHERE M.PackageId = P.PackageId AND M.ProductType = 'Audio Book' AND M.ChapterId IS NOT NULL AND M.IsActive = 1
                    ) Y
                ) AS AudioBooksCount
            FROM dbo.Tb_Package P
            LEFT JOIN dbo.Tb_Courses C ON P.PackageId = C.PackageId AND C.IsActive = 1
            GROUP BY P.PackageId
        )
        SELECT
            P.PackageId,
            COALESCE(P.PackageCode, 'PKG' + RIGHT('000' + CAST(P.PackageId AS VARCHAR(10)), 3)) AS PackageCode,
            P.PackageName,
            P.ShortDescription,
            P.Description,
            P.DescriptionDialog,
            P.CoverImagePath,
            P.Price,
            COALESCE(P.OriginalPrice, P.Price) AS OriginalPrice,
            COALESCE(P.Category, 'Skill Development') AS Category,
            COALESCE(P.Difficulty, 'Intermediate') AS Difficulty,
            P.Tags,
            COALESCE(P.Theme, 'purple') AS Theme,
            P.IsActive,
            P.IsVisible,
            P.IsFeatured,
            P.IsBestseller,
            COALESCE(P.AccessDuration, 'Lifetime Access') AS AccessDuration,
            P.AllowPdfDownload,
            P.AllowAudioOffline,
            ISNULL(PS.CompletedSales, 0) AS SalesCount,
            ISNULL(PC.CoursesCount, 0) AS CoursesCount,
            ISNULL(PC.EBooksCount, 0) AS EBooksCount,
            ISNULL(PC.AudioBooksCount, 0) AS AudioBooksCount,
            STUFF((
                SELECT ', ' + T.CourseName
                FROM dbo.Tb_Courses T
                WHERE T.PackageId = P.PackageId AND T.IsActive = 1
                ORDER BY T.CourseId ASC
                FOR XML PATH(''), TYPE
            ).value('.', 'NVARCHAR(MAX)'), 1, 2, '') AS CourseNamesCsv,
            STUFF((
                SELECT ',' + CAST(EB.EBookId AS VARCHAR(20))
                FROM dbo.Tb_PackageEBook EB
                INNER JOIN dbo.Tb_Courses C3 ON EB.CourseId = C3.CourseId
                WHERE C3.PackageId = P.PackageId AND EB.IsActive = 1
                FOR XML PATH(''), TYPE
            ).value('.', 'VARCHAR(MAX)'), 1, 1, '') AS MappedEBookIdsCsv,
            STUFF((
                SELECT ',' + CAST(CH.ChapterId AS VARCHAR(20))
                FROM dbo.Tb_EBookChapter CH
                INNER JOIN dbo.Tb_PackageEBook EB3 ON CH.EBookId = EB3.EBookId
                INNER JOIN dbo.Tb_Courses C3 ON EB3.CourseId = C3.CourseId
                WHERE C3.PackageId = P.PackageId AND CH.IsActive = 1
                FOR XML PATH(''), TYPE
            ).value('.', 'VARCHAR(MAX)'), 1, 1, '') AS MappedChapterIdsCsv
        FROM dbo.Tb_Package P
        LEFT JOIN PkgSales2 PS ON P.PackageId = PS.PackageId
        LEFT JOIN PkgContents2 PC ON P.PackageId = PC.PackageId
        WHERE (@StatusFilter IS NULL OR (@StatusFilter = 'active' AND P.IsActive = 1) OR (@StatusFilter = 'inactive' AND P.IsActive = 0))
          AND (@VisibilityFilter IS NULL OR (@VisibilityFilter = 'visible' AND P.IsVisible = 1) OR (@VisibilityFilter = 'hidden' AND P.IsVisible = 0))
          AND (
              @PriceRangeFilter IS NULL
              OR (@PriceRangeFilter = 'under_1500' AND P.Price < 1500)
              OR (@PriceRangeFilter = '1500_5000' AND P.Price BETWEEN 1500 AND 5000)
              OR (@PriceRangeFilter = 'above_5000' AND P.Price > 5000)
          )
          AND (
              @SearchQuery IS NULL
              OR P.PackageName LIKE '%' + @SearchQuery + '%'
              OR COALESCE(P.PackageCode, 'PKG' + RIGHT('000' + CAST(P.PackageId AS VARCHAR(10)), 3)) LIKE '%' + @SearchQuery + '%'
              OR ISNULL(P.ShortDescription, '') LIKE '%' + @SearchQuery + '%'
              OR ISNULL(P.Tags, '') LIKE '%' + @SearchQuery + '%'
          )
        ORDER BY P.PackageId ASC
        OFFSET (@PageNumber - 1) * @PageSize ROWS FETCH NEXT @PageSize ROWS ONLY;

        -- Result Set 3: Available EBooks Catalog
        SELECT EB.EBookId, EB.EBookCode, EB.Title, C.PackageId, C.CourseId, C.CourseName
        FROM dbo.Tb_PackageEBook EB
        INNER JOIN dbo.Tb_Courses C ON EB.CourseId = C.CourseId
        ORDER BY EB.EBookId DESC;

        -- Result Set 4: Available Audio Books Catalog
        SELECT CH.ChapterId, CH.AudioCode, COALESCE(CH.AudioTitle, CH.Title) AS Title, CH.EBookId, C.PackageId
        FROM dbo.Tb_EBookChapter CH
        INNER JOIN dbo.Tb_PackageEBook EB ON CH.EBookId = EB.EBookId
        INNER JOIN dbo.Tb_Courses C ON EB.CourseId = C.CourseId
        ORDER BY CH.ChapterId DESC;
        RETURN;
    END

    -- =====================================================================================
    -- ACTION 2: SINGLE PACKAGE DETAILS
    -- =====================================================================================
    ELSE IF @ActionType = 2
    BEGIN
        SELECT
            P.PackageId,
            COALESCE(P.PackageCode, 'PKG' + RIGHT('000' + CAST(P.PackageId AS VARCHAR(10)), 3)) AS PackageCode,
            P.PackageName, P.ShortDescription, P.Description, P.DescriptionDialog, P.CoverImagePath,
            P.Price, COALESCE(P.OriginalPrice, P.Price) AS OriginalPrice,
            P.Category, P.Difficulty, P.Tags, P.Theme,
            P.IsActive, P.IsVisible, P.IsFeatured, P.IsBestseller,
            P.AccessDuration, P.AllowPdfDownload, P.AllowAudioOffline, P.UpdatedDate
        FROM dbo.Tb_Package P
        WHERE P.PackageId = @PackageId;

        SELECT C.CourseId, C.CourseName, C.CourseDescr, C.IsActive
        FROM dbo.Tb_Courses C
        WHERE C.PackageId = @PackageId
        ORDER BY C.CourseId ASC;

        SELECT DISTINCT EB.EBookId, COALESCE(EB.EBookCode, 'EBK' + RIGHT('000' + CAST(EB.EBookId AS VARCHAR(10)), 3)) AS EBookCode, EB.Title, EB.Category, EB.TotalPages, EB.IsActive
        FROM dbo.Tb_PackageEBook EB
        LEFT JOIN dbo.Tb_Courses C ON EB.CourseId = C.CourseId
        LEFT JOIN dbo.Tb_AdminPackageProductMap M ON EB.EBookId = M.EBookId AND M.PackageId = @PackageId AND M.ProductType = 'eBook'
        WHERE C.PackageId = @PackageId OR M.MappingId IS NOT NULL;

        SELECT DISTINCT CH.ChapterId, COALESCE(CH.AudioCode, 'ABK' + RIGHT('000' + CAST(CH.ChapterId AS VARCHAR(10)), 3)) AS AudioCode, COALESCE(CH.AudioTitle, CH.Title) AS Title, CH.AudioDurationSeconds, CH.AudioUrlPath, CH.IsActive
        FROM dbo.Tb_EBookChapter CH
        INNER JOIN dbo.Tb_PackageEBook EB ON CH.EBookId = EB.EBookId
        LEFT JOIN dbo.Tb_Courses C ON EB.CourseId = C.CourseId
        LEFT JOIN dbo.Tb_AdminPackageProductMap M ON CH.ChapterId = M.ChapterId AND M.PackageId = @PackageId AND M.ProductType = 'Audio Book'
        WHERE C.PackageId = @PackageId OR M.MappingId IS NOT NULL;

        SELECT TOP 15 AuditId, TargetName, ChangeSummary, ActorName, StatusLabel, CreatedDate
        FROM dbo.Tb_PackagePricingAuditLog
        WHERE TargetName = (SELECT PackageName FROM dbo.Tb_Package WHERE PackageId = @PackageId)
        ORDER BY CreatedDate DESC;
        RETURN;
    END

    -- =====================================================================================
    -- ACTION 3: CREATE / UPDATE / TOGGLE / DUPLICATE / DELETE PACKAGE
    -- =====================================================================================
    ELSE IF @ActionType = 3
    BEGIN
        BEGIN TRY
            BEGIN TRANSACTION;

            IF @SubAction = 1 -- Create Package
            BEGIN
                DECLARE @NewPkgTable TABLE (PackageId INT);
                INSERT INTO dbo.Tb_Package (
                    PackageName, Price, Description, IsActive, DescriptionDialog, CoverImagePath,
                    PackageCode, ShortDescription, OriginalPrice, Category, Difficulty, Tags, Theme,
                    IsVisible, IsFeatured, IsBestseller, AccessDuration, AllowPdfDownload, AllowAudioOffline, UpdatedDate
                )
                OUTPUT INSERTED.PackageId INTO @NewPkgTable
                VALUES (
                    @PackageName, ISNULL(@Price, 0), COALESCE(@DetailedDescr, @ShortDescription, ''), ISNULL(@IsActive, 1),
                    COALESCE(@DetailedDescr, @ShortDescription, ''), @CoverImagePath,
                    @PackageCode, @ShortDescription, COALESCE(@OriginalPrice, @Price), @Category, @Difficulty, @Tags,
                    COALESCE(@Theme, 'purple'), ISNULL(@IsVisible, 1), ISNULL(@IsFeatured, 0), ISNULL(@IsBestseller, 0),
                    COALESCE(@AccessDuration, 'Lifetime Access'), ISNULL(@AllowDownload, 1), ISNULL(@AllowOffline, 1), GETDATE()
                );
                SELECT TOP 1 @PackageId = PackageId FROM @NewPkgTable;

                IF NULLIF(LTRIM(RTRIM(@PackageCode)), '') IS NULL
                BEGIN
                    UPDATE dbo.Tb_Package
                    SET PackageCode = 'PKG' + RIGHT('000' + CAST(@PackageId AS VARCHAR(10)), 3)
                    WHERE PackageId = @PackageId;
                END

                -- Ensure at least 1 default Course exists for EBooks under this Package
                DECLARE @NextCourseId INT = (SELECT ISNULL(MAX(CourseId), 0) + 1 FROM dbo.Tb_Courses);
                INSERT INTO dbo.Tb_Courses (CourseId, PackageId, CourseName, CourseDescr, IsActive, CreatedDate)
                VALUES (@NextCourseId, @PackageId, @PackageName + ' Core Track', @ShortDescription, 1, GETDATE());

                INSERT INTO dbo.Tb_PackageContentAccess (PackageId, AccessLevel, IsActive, UpdatedDate)
                VALUES (@PackageId, 'Full Access', ISNULL(@IsActive, 1), GETDATE());

                INSERT INTO dbo.Tb_PackagePricingAuditLog (TargetName, ChangeSummary, ActorName, ActorUUID, StatusLabel)
                VALUES (@PackageName, N'Created package at ₹' + CAST(CAST(ISNULL(@Price, 0) AS INT) AS NVARCHAR(20)), @ActorName, @AdminUUID, 'Created');
            END
            ELSE IF @SubAction = 2 -- Update Package
            BEGIN
                UPDATE dbo.Tb_Package
                SET
                    PackageCode       = COALESCE(@PackageCode, PackageCode),
                    PackageName       = COALESCE(@PackageName, PackageName),
                    ShortDescription  = COALESCE(@ShortDescription, ShortDescription),
                    Description       = COALESCE(@DetailedDescr, Description),
                    DescriptionDialog = COALESCE(@DetailedDescr, DescriptionDialog),
                    CoverImagePath    = COALESCE(@CoverImagePath, CoverImagePath),
                    Price             = COALESCE(@Price, Price),
                    OriginalPrice     = COALESCE(@OriginalPrice, OriginalPrice),
                    Category          = COALESCE(@Category, Category),
                    Difficulty        = COALESCE(@Difficulty, Difficulty),
                    Tags              = COALESCE(@Tags, Tags),
                    Theme             = COALESCE(@Theme, Theme),
                    IsActive          = COALESCE(@IsActive, IsActive),
                    IsVisible         = COALESCE(@IsVisible, IsVisible),
                    IsFeatured        = COALESCE(@IsFeatured, IsFeatured),
                    IsBestseller      = COALESCE(@IsBestseller, IsBestseller),
                    AccessDuration    = COALESCE(@AccessDuration, AccessDuration),
                    AllowPdfDownload  = COALESCE(@AllowDownload, AllowPdfDownload),
                    AllowAudioOffline = COALESCE(@AllowOffline, AllowAudioOffline),
                    UpdatedDate       = GETDATE()
                WHERE PackageId = @PackageId;

                INSERT INTO dbo.Tb_PackagePricingAuditLog (TargetName, ChangeSummary, ActorName, ActorUUID, StatusLabel)
                VALUES (COALESCE(@PackageName, (SELECT PackageName FROM dbo.Tb_Package WHERE PackageId = @PackageId)), N'Updated package details & settings', @ActorName, @AdminUUID, 'Updated');
            END
            ELSE IF @SubAction = 3 -- Toggle Active
            BEGIN
                UPDATE dbo.Tb_Package
                SET IsActive = CASE WHEN IsActive = 1 THEN 0 ELSE 1 END, UpdatedDate = GETDATE()
                WHERE PackageId = @PackageId;
            END
            ELSE IF @SubAction = 4 -- Toggle Visible
            BEGIN
                UPDATE dbo.Tb_Package
                SET IsVisible = CASE WHEN IsVisible = 1 THEN 0 ELSE 1 END, UpdatedDate = GETDATE()
                WHERE PackageId = @PackageId;
            END
            ELSE IF @SubAction = 5 -- Duplicate Package
            BEGIN
                DECLARE @NextCodeNum INT = (SELECT COUNT(*) + 1 FROM dbo.Tb_Package);
                DECLARE @ClonePkgTable TABLE (PackageId INT);
                INSERT INTO dbo.Tb_Package (
                    PackageName, Price, Description, IsActive, DescriptionDialog, CoverImagePath,
                    PackageCode, ShortDescription, OriginalPrice, Category, Difficulty, Tags, Theme,
                    IsVisible, IsFeatured, IsBestseller, AccessDuration, AllowPdfDownload, AllowAudioOffline, UpdatedDate
                )
                OUTPUT INSERTED.PackageId INTO @ClonePkgTable
                SELECT
                    PackageName + ' (Copy)', Price, Description, 0, DescriptionDialog, CoverImagePath,
                    'PKG' + RIGHT('000' + CAST(@NextCodeNum AS VARCHAR(10)), 3),
                    ShortDescription, OriginalPrice, Category, Difficulty, Tags, Theme,
                    0, 0, 0, AccessDuration, AllowPdfDownload, AllowAudioOffline, GETDATE()
                FROM dbo.Tb_Package
                WHERE PackageId = @PackageId;

                DECLARE @ClonedId INT = (SELECT TOP 1 PackageId FROM @ClonePkgTable);
                IF @ClonedId IS NOT NULL
                BEGIN
                    DECLARE @CloneCourseId INT = (SELECT ISNULL(MAX(CourseId), 0) + 1 FROM dbo.Tb_Courses);
                    INSERT INTO dbo.Tb_Courses (CourseId, PackageId, CourseName, CourseDescr, IsActive, CreatedDate)
                    SELECT @CloneCourseId, @ClonedId, PackageName + ' Core Track', ShortDescription, 1, GETDATE()
                    FROM dbo.Tb_Package WHERE PackageId = @ClonedId;

                    INSERT INTO dbo.Tb_PackageContentAccess (PackageId, AccessLevel, IsActive, UpdatedDate)
                    VALUES (@ClonedId, 'Full Access', 0, GETDATE());
                END
                SET @PackageId = @ClonedId;
            END
            ELSE IF @SubAction = 6 -- Delete Package
            BEGIN
                IF EXISTS (SELECT 1 FROM dbo.Tb_OrderItem WHERE PackageId = @PackageId)
                   OR EXISTS (SELECT 1 FROM dbo.Tb_UserPackage WHERE PackageId = @PackageId)
                BEGIN
                    UPDATE dbo.Tb_Package SET IsActive = 0, IsVisible = 0, UpdatedDate = GETDATE() WHERE PackageId = @PackageId;
                    COMMIT TRANSACTION;
                    SELECT 1 AS Success, N'Package has existing orders; archived as Inactive & Hidden instead of hard delete.' AS Message, @PackageId AS PackageId;
                    RETURN;
                END
                DELETE FROM dbo.Tb_AdminPackageProductMap WHERE PackageId = @PackageId;
                DELETE FROM dbo.Tb_PackageContentAccess WHERE PackageId = @PackageId;
                DELETE FROM dbo.Tb_Courses WHERE PackageId = @PackageId;
                DELETE FROM dbo.Tb_Package WHERE PackageId = @PackageId;
            END

            -- Sync Product Mappings if supplied during Create/Update
            IF @SubAction IN (1, 2) AND @PackageId IS NOT NULL AND (@EBookIdsCsv IS NOT NULL OR @ChapterIdsCsv IS NOT NULL)
            BEGIN
                DELETE FROM dbo.Tb_AdminPackageProductMap WHERE PackageId = @PackageId;

                IF NULLIF(LTRIM(RTRIM(@EBookIdsCsv)), '') IS NOT NULL
                BEGIN
                    INSERT INTO dbo.Tb_AdminPackageProductMap (PackageId, ProductType, EBookId, AccessType, IsActive)
                    SELECT DISTINCT @PackageId, 'eBook', TRY_CAST(LTRIM(RTRIM(value)) AS INT), 'Full Access', 1
                    FROM STRING_SPLIT(@EBookIdsCsv, ',')
                    WHERE TRY_CAST(LTRIM(RTRIM(value)) AS INT) IS NOT NULL;
                END

                IF NULLIF(LTRIM(RTRIM(@ChapterIdsCsv)), '') IS NOT NULL
                BEGIN
                    INSERT INTO dbo.Tb_AdminPackageProductMap (PackageId, ProductType, EBookId, ChapterId, AccessType, IsActive)
                    SELECT DISTINCT @PackageId, 'Audio Book', CH.EBookId, CH.ChapterId, 'Full Access', 1
                    FROM STRING_SPLIT(@ChapterIdsCsv, ',') S
                    INNER JOIN dbo.Tb_EBookChapter CH ON CH.ChapterId = TRY_CAST(LTRIM(RTRIM(S.value)) AS INT);
                END
            END

            COMMIT TRANSACTION;
            SELECT 1 AS Success, N'Package operation completed successfully.' AS Message, @PackageId AS PackageId;
        END TRY
        BEGIN CATCH
            IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
            SELECT 0 AS Success, ERROR_MESSAGE() AS Message, @PackageId AS PackageId;
        END CATCH
        RETURN;
    END

    -- =====================================================================================
    -- ACTION 4: EBOOKS LIST & STATS
    -- =====================================================================================
    ELSE IF @ActionType = 4
    BEGIN
        ;WITH LatestJobs AS (
            SELECT
                JobId, EBookId, ChapterId, Status, AudioFilePath, ScriptFilePath, DurationSec, ErrorMessage, UpdatedAt,
                ROW_NUMBER() OVER (PARTITION BY EBookId ORDER BY UpdatedAt DESC, CreatedAt DESC) AS RN
            FROM dbo.ChapterAudioJobs
            WHERE EBookId IS NOT NULL
        ),
        FilteredEBook AS (
            SELECT
                EB.EBookId,
                COALESCE(EB.EBookCode, 'EBK' + RIGHT('000' + CAST(EB.EBookId AS VARCHAR(10)), 3)) AS EBookCode,
                EB.CourseId,
                C.CourseName,
                C.PackageId,
                P.PackageName,
                EB.EBookNumber,
                EB.Title,
                EB.Summary,
                COALESCE(EB.Category, 'Technology') AS Category,
                COALESCE(EB.Language, 'English') AS Language,
                EB.TotalPages,
                COALESCE(EB.FileSizeText, '6.5 MB') AS FileSizeText,
                COALESCE(EB.CoverTheme, 'tech') AS CoverTheme,
                EB.PdfFilePath,
                EB.DurationText,
                EB.IsActive,
                EB.IsVisible,
                EB.AllowDownload,
                EB.DownloadCount,
                EB.CreatedDate,
                (SELECT COUNT(*) FROM dbo.Tb_EBookChapter CH WHERE CH.EBookId = EB.EBookId AND CH.IsActive = 1) AS ChapterCount,
                LJ.JobId AS LatestJobId,
                LJ.Status AS ConversionStatus,
                LJ.AudioFilePath AS ConvertedAudioPath,
                LJ.ErrorMessage AS ConversionError
            FROM dbo.Tb_PackageEBook EB
            LEFT JOIN dbo.Tb_Courses C ON EB.CourseId = C.CourseId
            LEFT JOIN dbo.Tb_Package P ON C.PackageId = P.PackageId
            LEFT JOIN LatestJobs LJ ON EB.EBookId = LJ.EBookId AND LJ.RN = 1
            WHERE (@CategoryFilter IS NULL OR COALESCE(EB.Category, 'Technology') = @CategoryFilter)
              AND (@StatusFilter IS NULL OR (@StatusFilter = 'active' AND EB.IsActive = 1) OR (@StatusFilter = 'inactive' AND EB.IsActive = 0))
              AND (@VisibilityFilter IS NULL OR (@VisibilityFilter = 'visible' AND EB.IsVisible = 1) OR (@VisibilityFilter = 'hidden' AND EB.IsVisible = 0))
              AND (@PackageId IS NULL OR C.PackageId = @PackageId)
              AND (
                  @SearchQuery IS NULL
                  OR EB.Title LIKE '%' + @SearchQuery + '%'
                  OR COALESCE(EB.EBookCode, 'EBK' + RIGHT('000' + CAST(EB.EBookId AS VARCHAR(10)), 3)) LIKE '%' + @SearchQuery + '%'
                  OR COALESCE(EB.Category, '') LIKE '%' + @SearchQuery + '%'
                  OR ISNULL(EB.Summary, '') LIKE '%' + @SearchQuery + '%'
              )
        )
        SELECT
            (SELECT COUNT(*) FROM dbo.Tb_PackageEBook) AS TotalEBooks,
            (SELECT COUNT(*) FROM dbo.Tb_PackageEBook WHERE IsActive = 1) AS ActiveEBooks,
            (SELECT COUNT(*) FROM dbo.Tb_PackageEBook WHERE IsActive = 0) AS InactiveEBooks,
            (SELECT ISNULL(SUM(DownloadCount), 0) FROM dbo.Tb_PackageEBook) AS TotalDownloads,
            (SELECT COUNT(*) FROM FilteredEBook) AS FilteredCount
        INTO #EBookStats;

        SELECT * FROM #EBookStats;
        DROP TABLE #EBookStats;

        ;WITH LatestJobs2 AS (
            SELECT
                JobId, EBookId, ChapterId, Status, AudioFilePath, ScriptFilePath, DurationSec, ErrorMessage, UpdatedAt,
                ROW_NUMBER() OVER (PARTITION BY EBookId ORDER BY UpdatedAt DESC, CreatedAt DESC) AS RN
            FROM dbo.ChapterAudioJobs
            WHERE EBookId IS NOT NULL
        )
        SELECT
            EB.EBookId,
            COALESCE(EB.EBookCode, 'EBK' + RIGHT('000' + CAST(EB.EBookId AS VARCHAR(10)), 3)) AS EBookCode,
            EB.CourseId,
            C.CourseName,
            C.PackageId,
            P.PackageName,
            EB.EBookNumber,
            EB.Title,
            EB.Summary,
            COALESCE(EB.Category, 'Technology') AS Category,
            COALESCE(EB.Language, 'English') AS Language,
            EB.TotalPages,
            COALESCE(EB.FileSizeText, '6.5 MB') AS FileSizeText,
            COALESCE(EB.CoverTheme, 'tech') AS CoverTheme,
            EB.PdfFilePath,
            EB.DurationText,
            EB.IsActive,
            EB.IsVisible,
            EB.AllowDownload,
            EB.DownloadCount,
            EB.CreatedDate,
            (SELECT COUNT(*) FROM dbo.Tb_EBookChapter CH WHERE CH.EBookId = EB.EBookId AND CH.IsActive = 1) AS ChapterCount,
            LJ.JobId AS LatestJobId,
            LJ.Status AS ConversionStatus,
            LJ.AudioFilePath AS ConvertedAudioPath,
            LJ.ErrorMessage AS ConversionError
        FROM dbo.Tb_PackageEBook EB
        LEFT JOIN dbo.Tb_Courses C ON EB.CourseId = C.CourseId
        LEFT JOIN dbo.Tb_Package P ON C.PackageId = P.PackageId
        LEFT JOIN LatestJobs2 LJ ON EB.EBookId = LJ.EBookId AND LJ.RN = 1
        WHERE (@CategoryFilter IS NULL OR COALESCE(EB.Category, 'Technology') = @CategoryFilter)
          AND (@StatusFilter IS NULL OR (@StatusFilter = 'active' AND EB.IsActive = 1) OR (@StatusFilter = 'inactive' AND EB.IsActive = 0))
          AND (@VisibilityFilter IS NULL OR (@VisibilityFilter = 'visible' AND EB.IsVisible = 1) OR (@VisibilityFilter = 'hidden' AND EB.IsVisible = 0))
          AND (@PackageId IS NULL OR C.PackageId = @PackageId)
          AND (
              @SearchQuery IS NULL
              OR EB.Title LIKE '%' + @SearchQuery + '%'
              OR COALESCE(EB.EBookCode, 'EBK' + RIGHT('000' + CAST(EB.EBookId AS VARCHAR(10)), 3)) LIKE '%' + @SearchQuery + '%'
              OR COALESCE(EB.Category, '') LIKE '%' + @SearchQuery + '%'
              OR ISNULL(EB.Summary, '') LIKE '%' + @SearchQuery + '%'
          )
        ORDER BY
            CASE WHEN LOWER(@SortDir) = 'asc' THEN EB.CreatedDate END ASC,
            CASE WHEN LOWER(@SortDir) <> 'asc' THEN EB.CreatedDate END DESC,
            EB.EBookId DESC
        OFFSET (@PageNumber - 1) * @PageSize ROWS FETCH NEXT @PageSize ROWS ONLY;

        -- Result Set 3: Courses with Package info for EBook assignment dropdown
        SELECT C.CourseId, C.CourseName, C.PackageId, P.PackageName
        FROM dbo.Tb_Courses C
        INNER JOIN dbo.Tb_Package P ON C.PackageId = P.PackageId
        WHERE C.IsActive = 1
        ORDER BY C.PackageId ASC, C.CourseId ASC;
        RETURN;
    END

    -- =====================================================================================
    -- ACTION 5: CREATE / UPDATE / TOGGLE / DUPLICATE / DELETE EBOOK (+ AUDIO JOB ENQUEUE)
    -- =====================================================================================
    ELSE IF @ActionType = 5
    BEGIN
        BEGIN TRY
            BEGIN TRANSACTION;

            DECLARE @QueuedJobId UNIQUEIDENTIFIER = NULL;
            DECLARE @ResolvedCourseId INT = @CourseId;
            IF @ResolvedCourseId IS NULL
                SELECT TOP 1 @ResolvedCourseId = CourseId FROM dbo.Tb_Courses WHERE IsActive = 1 ORDER BY CourseId ASC;

            IF @SubAction = 1 -- Create EBook
            BEGIN
                DECLARE @NextDisplayOrder INT = (SELECT ISNULL(MAX(DisplayOrder), 0) + 1 FROM dbo.Tb_PackageEBook WHERE CourseId = @ResolvedCourseId);
                DECLARE @NewEBookTable TABLE (EBookId INT);

                INSERT INTO dbo.Tb_PackageEBook (
                    CourseId, EBookNumber, Title, Summary, DurationText, TotalPages, PdfFilePath, DisplayOrder,
                    IsActive, CreatedDate, EBookCode, Category, Language, FileSizeText, CoverTheme, IsVisible, AllowDownload, UpdatedDate
                )
                OUTPUT INSERTED.EBookId INTO @NewEBookTable
                VALUES (
                    @ResolvedCourseId,
                    'EBook ' + CAST(@NextDisplayOrder AS VARCHAR(10)),
                    @Title,
                    @ShortDescription,
                    'Pending AI Audio',
                    ISNULL(@TotalPages, 1),
                    @PdfFilePath,
                    @NextDisplayOrder,
                    ISNULL(@IsActive, 1),
                    GETDATE(),
                    NULLIF(LTRIM(RTRIM(@Code)), ''),
                    COALESCE(@Category, 'Technology'),
                    COALESCE(@Language, 'English'),
                    COALESCE(@FileSizeText, '1.0 MB'),
                    COALESCE(@Theme, 'tech'),
                    ISNULL(@IsVisible, 1),
                    1,
                    GETDATE()
                );

                SELECT TOP 1 @EBookId = EBookId FROM @NewEBookTable;

                IF NULLIF(LTRIM(RTRIM(@Code)), '') IS NULL
                BEGIN
                    UPDATE dbo.Tb_PackageEBook
                    SET EBookCode = 'EBK' + RIGHT('000' + CAST(@EBookId AS VARCHAR(10)), 3)
                    WHERE EBookId = @EBookId;
                END

                -- Create initial chapter slot for Reader & Audio output
                DECLARE @NewChapterTable TABLE (ChapterId INT);
                INSERT INTO dbo.Tb_EBookChapter (
                    EBookId, ChapterNumber, Title, Subtitle, PagesLabel, StartPage, EndPage,
                    LeadParagraph, AudioTitle, AudioDesc, DisplayOrder, IsActive, CreatedDate,
                    AudioCode, Category, Language, CoverTheme, IsVisible, IsFeatured, AllowOffline, UpdatedDate
                )
                OUTPUT INSERTED.ChapterId INTO @NewChapterTable
                VALUES (
                    @EBookId, '01', @Title, COALESCE(@Category, 'Full Audiobook'),
                    'Page 1 - ' + CAST(ISNULL(@TotalPages, 1) AS VARCHAR(10)), 1, ISNULL(@TotalPages, 1),
                    @ShortDescription, @Title + ' (Audio)', @ShortDescription, 1, ISNULL(@IsActive, 1), GETDATE(),
                    'ABK' + RIGHT('000' + CAST(@EBookId AS VARCHAR(10)), 3),
                    COALESCE(@Category, 'Technology'), COALESCE(@Language, 'English'), COALESCE(@Theme, 'tech'),
                    ISNULL(@IsVisible, 1), 0, 1, GETDATE()
                );
                SELECT TOP 1 @ChapterId = ChapterId FROM @NewChapterTable;

                -- Sync into Package Product Mapping for the Course's Package
                DECLARE @CoursePkgId INT = (SELECT PackageId FROM dbo.Tb_Courses WHERE CourseId = @ResolvedCourseId);
                IF @CoursePkgId IS NOT NULL
                BEGIN
                    INSERT INTO dbo.Tb_AdminPackageProductMap (PackageId, ProductType, EBookId, AccessType, IsActive)
                    VALUES (@CoursePkgId, 'eBook', @EBookId, 'Full Access', ISNULL(@IsActive, 1));
                    INSERT INTO dbo.Tb_AdminPackageProductMap (PackageId, ProductType, EBookId, ChapterId, AccessType, IsActive)
                    VALUES (@CoursePkgId, 'Audio Book', @EBookId, @ChapterId, 'Full Access', ISNULL(@IsActive, 1));
                END

                -- Queue audiobook-worker job if a PDF was uploaded
                IF NULLIF(LTRIM(RTRIM(@PdfFilePath)), '') IS NOT NULL
                BEGIN
                    SET @QueuedJobId = NEWID();
                    INSERT INTO dbo.ChapterAudioJobs (JobId, CourseId, EBookId, ChapterId, ChapterNumber, ChapterTitle, SourcePdfPath, Status)
                    VALUES (@QueuedJobId, @ResolvedCourseId, @EBookId, @ChapterId, 1, @Title, @PdfFilePath, 'QUEUED');
                END
            END
            ELSE IF @SubAction = 2 -- Update EBook
            BEGIN
                UPDATE dbo.Tb_PackageEBook
                SET
                    CourseId      = COALESCE(@CourseId, CourseId),
                    EBookCode     = COALESCE(NULLIF(LTRIM(RTRIM(@Code)), ''), EBookCode),
                    Title         = COALESCE(@Title, Title),
                    Summary       = COALESCE(@ShortDescription, Summary),
                    Category      = COALESCE(@Category, Category),
                    Language      = COALESCE(@Language, Language),
                    TotalPages    = COALESCE(@TotalPages, TotalPages),
                    FileSizeText  = COALESCE(@FileSizeText, FileSizeText),
                    CoverTheme    = COALESCE(@Theme, CoverTheme),
                    PdfFilePath   = COALESCE(NULLIF(LTRIM(RTRIM(@PdfFilePath)), ''), PdfFilePath),
                    IsActive      = COALESCE(@IsActive, IsActive),
                    IsVisible     = COALESCE(@IsVisible, IsVisible),
                    UpdatedDate   = GETDATE()
                WHERE EBookId = @EBookId;

                SELECT TOP 1 @ChapterId = ChapterId FROM dbo.Tb_EBookChapter WHERE EBookId = @EBookId ORDER BY DisplayOrder ASC, ChapterId ASC;
                SELECT @ResolvedCourseId = CourseId FROM dbo.Tb_PackageEBook WHERE EBookId = @EBookId;

                DECLARE @UpdatedPkgId INT = (SELECT PackageId FROM dbo.Tb_Courses WHERE CourseId = @ResolvedCourseId);
                IF @UpdatedPkgId IS NOT NULL
                BEGIN
                    IF EXISTS (SELECT 1 FROM dbo.Tb_AdminPackageProductMap WHERE EBookId = @EBookId AND ProductType = 'eBook')
                    BEGIN
                        UPDATE dbo.Tb_AdminPackageProductMap
                        SET PackageId = @UpdatedPkgId, UpdatedDate = GETDATE()
                        WHERE EBookId = @EBookId AND ProductType = 'eBook';
                    END
                    ELSE
                    BEGIN
                        INSERT INTO dbo.Tb_AdminPackageProductMap (PackageId, ProductType, EBookId, AccessType, IsActive)
                        VALUES (@UpdatedPkgId, 'eBook', @EBookId, 'Full Access', ISNULL(@IsActive, 1));
                    END

                    IF @ChapterId IS NOT NULL
                    BEGIN
                        IF EXISTS (SELECT 1 FROM dbo.Tb_AdminPackageProductMap WHERE ChapterId = @ChapterId AND ProductType = 'Audio Book')
                        BEGIN
                            UPDATE dbo.Tb_AdminPackageProductMap
                            SET PackageId = @UpdatedPkgId, EBookId = @EBookId, UpdatedDate = GETDATE()
                            WHERE ChapterId = @ChapterId AND ProductType = 'Audio Book';
                        END
                        ELSE
                        BEGIN
                            INSERT INTO dbo.Tb_AdminPackageProductMap (PackageId, ProductType, EBookId, ChapterId, AccessType, IsActive)
                            VALUES (@UpdatedPkgId, 'Audio Book', @EBookId, @ChapterId, 'Full Access', ISNULL(@IsActive, 1));
                        END
                    END
                END
                UPDATE dbo.ChapterAudioJobs SET CourseId = @ResolvedCourseId WHERE EBookId = @EBookId;

                -- If a new PDF was uploaded on edit, queue a fresh audiobook conversion job
                IF NULLIF(LTRIM(RTRIM(@PdfFilePath)), '') IS NOT NULL
                BEGIN
                    IF @ChapterId IS NULL
                    BEGIN
                        DECLARE @CreatedChap TABLE (ChapterId INT);
                        INSERT INTO dbo.Tb_EBookChapter (EBookId, ChapterNumber, Title, AudioTitle, DisplayOrder, IsActive, AudioCode, Category, Language, CoverTheme)
                        OUTPUT INSERTED.ChapterId INTO @CreatedChap
                        SELECT EBookId, '01', Title, Title + ' (Audio)', 1, IsActive, 'ABK' + RIGHT('000' + CAST(EBookId AS VARCHAR(10)), 3), Category, Language, CoverTheme
                        FROM dbo.Tb_PackageEBook WHERE EBookId = @EBookId;
                        SELECT TOP 1 @ChapterId = ChapterId FROM @CreatedChap;
                    END

                    SET @QueuedJobId = NEWID();
                    INSERT INTO dbo.ChapterAudioJobs (JobId, CourseId, EBookId, ChapterId, ChapterNumber, ChapterTitle, SourcePdfPath, Status)
                    SELECT @QueuedJobId, CourseId, EBookId, @ChapterId, 1, Title, @PdfFilePath, 'QUEUED'
                    FROM dbo.Tb_PackageEBook WHERE EBookId = @EBookId;
                END
            END
            ELSE IF @SubAction = 3 -- Toggle Active
            BEGIN
                UPDATE dbo.Tb_PackageEBook SET IsActive = CASE WHEN IsActive = 1 THEN 0 ELSE 1 END, UpdatedDate = GETDATE() WHERE EBookId = @EBookId;
            END
            ELSE IF @SubAction = 4 -- Toggle Visible
            BEGIN
                UPDATE dbo.Tb_PackageEBook SET IsVisible = CASE WHEN IsVisible = 1 THEN 0 ELSE 1 END, UpdatedDate = GETDATE() WHERE EBookId = @EBookId;
            END
            ELSE IF @SubAction = 5 -- Duplicate EBook
            BEGIN
                DECLARE @CloneNum INT = (SELECT COUNT(*) + 1 FROM dbo.Tb_PackageEBook);
                DECLARE @CloneEB TABLE (EBookId INT);
                INSERT INTO dbo.Tb_PackageEBook (
                    CourseId, EBookNumber, Title, Summary, DurationText, TotalPages, CoverImagePath, PdfFilePath,
                    DisplayOrder, IsActive, CreatedDate, EBookCode, Category, Language, FileSizeText, CoverTheme, IsVisible, AllowDownload, UpdatedDate
                )
                OUTPUT INSERTED.EBookId INTO @CloneEB
                SELECT
                    CourseId, EBookNumber, Title + ' (Copy)', Summary, DurationText, TotalPages, CoverImagePath, PdfFilePath,
                    DisplayOrder + 1, 0, GETDATE(), 'EBK' + RIGHT('000' + CAST(@CloneNum AS VARCHAR(10)), 3),
                    Category, Language, FileSizeText, CoverTheme, 0, AllowDownload, GETDATE()
                FROM dbo.Tb_PackageEBook WHERE EBookId = @EBookId;
                SELECT TOP 1 @EBookId = EBookId FROM @CloneEB;

                DECLARE @CloneEBChapterTbl TABLE (ChapterId INT);
                INSERT INTO dbo.Tb_EBookChapter (
                    EBookId, ChapterNumber, Title, Subtitle, PagesLabel, StartPage, EndPage,
                    LeadParagraph, AudioTitle, AudioDesc, DisplayOrder, IsActive, CreatedDate,
                    AudioCode, Category, Language, CoverTheme, IsVisible, IsFeatured, AllowOffline, UpdatedDate
                )
                OUTPUT INSERTED.ChapterId INTO @CloneEBChapterTbl
                SELECT
                    @EBookId, '01', Title, COALESCE(Category, 'Full Audiobook'),
                    'Page 1 - ' + CAST(ISNULL(TotalPages, 1) AS VARCHAR(10)), 1, ISNULL(TotalPages, 1),
                    Summary, Title + ' (Audio)', Summary, 1, 0, GETDATE(),
                    'ABK' + RIGHT('000' + CAST(@EBookId AS VARCHAR(10)), 3),
                    Category, Language, CoverTheme, 0, 0, 1, GETDATE()
                FROM dbo.Tb_PackageEBook WHERE EBookId = @EBookId;

                DECLARE @CloneEBChapId INT = (SELECT TOP 1 ChapterId FROM @CloneEBChapterTbl);
                DECLARE @CloneEBPkgId INT = (
                    SELECT C.PackageId FROM dbo.Tb_PackageEBook EB
                    INNER JOIN dbo.Tb_Courses C ON EB.CourseId = C.CourseId
                    WHERE EB.EBookId = @EBookId
                );
                IF @CloneEBPkgId IS NOT NULL
                BEGIN
                    INSERT INTO dbo.Tb_AdminPackageProductMap (PackageId, ProductType, EBookId, AccessType, IsActive)
                    VALUES (@CloneEBPkgId, 'eBook', @EBookId, 'Full Access', 0);
                    IF @CloneEBChapId IS NOT NULL
                    BEGIN
                        INSERT INTO dbo.Tb_AdminPackageProductMap (PackageId, ProductType, EBookId, ChapterId, AccessType, IsActive)
                        VALUES (@CloneEBPkgId, 'Audio Book', @EBookId, @CloneEBChapId, 'Full Access', 0);
                    END
                END
            END
            ELSE IF @SubAction = 6 -- Delete EBook
            BEGIN
                DELETE FROM dbo.ChapterAudioJobs WHERE EBookId = @EBookId;
                DELETE FROM dbo.Tb_AdminPackageProductMap WHERE EBookId = @EBookId;
                DELETE FROM dbo.Tb_UserEBookProgress WHERE EBookId = @EBookId;
                DELETE FROM dbo.Tb_EBookChapter WHERE EBookId = @EBookId;
                DELETE FROM dbo.Tb_PackageEBook WHERE EBookId = @EBookId;
            END

            COMMIT TRANSACTION;

            SELECT
                1 AS Success,
                N'EBook operation completed.' AS Message,
                @EBookId AS EBookId,
                @ChapterId AS ChapterId,
                @QueuedJobId AS JobId,
                EB.CourseId,
                C.CourseName,
                EB.Title,
                EB.PdfFilePath
            FROM dbo.Tb_PackageEBook EB
            LEFT JOIN dbo.Tb_Courses C ON EB.CourseId = C.CourseId
            WHERE EB.EBookId = @EBookId;
        END TRY
        BEGIN CATCH
            IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
            SELECT 0 AS Success, ERROR_MESSAGE() AS Message, @EBookId AS EBookId, NULL AS ChapterId, NULL AS JobId;
        END CATCH
        RETURN;
    END

    -- =====================================================================================
    -- ACTION 6: AUDIO BOOKS LIST & STATS
    -- =====================================================================================
    ELSE IF @ActionType = 6
    BEGIN
        ;WITH LatestAudioJobs AS (
            SELECT
                JobId, ChapterId, EBookId, Status, ErrorMessage, UpdatedAt,
                ROW_NUMBER() OVER (PARTITION BY ChapterId ORDER BY UpdatedAt DESC, CreatedAt DESC) AS RN
            FROM dbo.ChapterAudioJobs
            WHERE ChapterId IS NOT NULL
        ),
        FilteredAudio AS (
            SELECT CH.ChapterId, CH.IsActive, CH.IsFeatured
            FROM dbo.Tb_EBookChapter CH
            INNER JOIN dbo.Tb_PackageEBook EB ON CH.EBookId = EB.EBookId
            LEFT JOIN dbo.Tb_Courses C ON EB.CourseId = C.CourseId
            WHERE (@CategoryFilter IS NULL OR COALESCE(CH.Category, EB.Category, 'Productivity') = @CategoryFilter)
              AND (@LanguageFilter IS NULL OR COALESCE(CH.Language, EB.Language, 'English') = @LanguageFilter)
              AND (@StatusFilter IS NULL OR (@StatusFilter = 'active' AND CH.IsActive = 1) OR (@StatusFilter = 'inactive' AND CH.IsActive = 0))
              AND (
                  @SearchQuery IS NULL
                  OR COALESCE(CH.AudioTitle, CH.Title) LIKE '%' + @SearchQuery + '%'
                  OR COALESCE(CH.AudioCode, 'ABK' + RIGHT('000' + CAST(CH.ChapterId AS VARCHAR(10)), 3)) LIKE '%' + @SearchQuery + '%'
                  OR COALESCE(CH.Category, EB.Category, '') LIKE '%' + @SearchQuery + '%'
              )
        )
        SELECT
            (SELECT COUNT(*) FROM dbo.Tb_EBookChapter) AS TotalAudioBooks,
            (SELECT COUNT(*) FROM dbo.Tb_EBookChapter WHERE IsActive = 1) AS ActiveAudioBooks,
            (SELECT COUNT(*) FROM dbo.Tb_EBookChapter WHERE IsActive = 0) AS InactiveAudioBooks,
            (SELECT COUNT(*) FROM dbo.Tb_EBookChapter WHERE IsFeatured = 1) AS FeaturedAudioBooks,
            (SELECT COUNT(*) FROM FilteredAudio) AS FilteredCount
        INTO #AudioStats;

        SELECT * FROM #AudioStats;
        DROP TABLE #AudioStats;

        ;WITH LatestAudioJobs2 AS (
            SELECT
                JobId, ChapterId, EBookId, Status, ErrorMessage, UpdatedAt,
                ROW_NUMBER() OVER (PARTITION BY ChapterId ORDER BY UpdatedAt DESC, CreatedAt DESC) AS RN
            FROM dbo.ChapterAudioJobs
            WHERE ChapterId IS NOT NULL
        )
        SELECT
            CH.ChapterId,
            CH.EBookId,
            EB.CourseId,
            C.CourseName,
            C.PackageId,
            P.PackageName,
            EB.Title AS EBookTitle,
            EB.PdfFilePath,
            COALESCE(CH.AudioCode, 'ABK' + RIGHT('000' + CAST(CH.ChapterId AS VARCHAR(10)), 3)) AS AudioCode,
            COALESCE(CH.AudioTitle, CH.Title) AS Title,
            COALESCE(CH.AudioDesc, CH.LeadParagraph, EB.Summary) AS Description,
            COALESCE(CH.Category, EB.Category, 'Productivity') AS Category,
            COALESCE(CH.Language, EB.Language, 'English') AS Language,
            ISNULL(CH.AudioDurationSeconds, 0) AS AudioDurationSeconds,
            NULLIF(LTRIM(RTRIM(CH.FileSizeText)), '') AS FileSizeText,
            COALESCE(CH.CoverTheme, EB.CoverTheme, 'amber') AS CoverTheme,
            CH.AudioUrlPath,
            CH.ScriptFilePath,
            CH.ChapterNumber,
            CH.IsVisible,
            CH.IsFeatured,
            CH.IsActive,
            CH.AllowOffline,
            CH.CreatedDate,
            LAJ.JobId AS LatestJobId,
            LAJ.Status AS ConversionStatus,
            LAJ.ErrorMessage AS ConversionError
        FROM dbo.Tb_EBookChapter CH
        INNER JOIN dbo.Tb_PackageEBook EB ON CH.EBookId = EB.EBookId
        LEFT JOIN dbo.Tb_Courses C ON EB.CourseId = C.CourseId
        LEFT JOIN dbo.Tb_Package P ON C.PackageId = P.PackageId
        LEFT JOIN LatestAudioJobs2 LAJ ON CH.ChapterId = LAJ.ChapterId AND LAJ.RN = 1
        WHERE (@CategoryFilter IS NULL OR COALESCE(CH.Category, EB.Category, 'Productivity') = @CategoryFilter)
          AND (@LanguageFilter IS NULL OR COALESCE(CH.Language, EB.Language, 'English') = @LanguageFilter)
          AND (@StatusFilter IS NULL OR (@StatusFilter = 'active' AND CH.IsActive = 1) OR (@StatusFilter = 'inactive' AND CH.IsActive = 0))
          AND (
              @SearchQuery IS NULL
              OR COALESCE(CH.AudioTitle, CH.Title) LIKE '%' + @SearchQuery + '%'
              OR COALESCE(CH.AudioCode, 'ABK' + RIGHT('000' + CAST(CH.ChapterId AS VARCHAR(10)), 3)) LIKE '%' + @SearchQuery + '%'
              OR COALESCE(CH.Category, EB.Category, '') LIKE '%' + @SearchQuery + '%'
          )
        ORDER BY CH.ChapterId DESC
        OFFSET (@PageNumber - 1) * @PageSize ROWS FETCH NEXT @PageSize ROWS ONLY;

        -- Result Set 3: Available EBooks for linking new Audio Books / PDF AI Conversion
        SELECT EB.EBookId, EB.Title, EB.CourseId, C.CourseName, EB.PdfFilePath
        FROM dbo.Tb_PackageEBook EB
        LEFT JOIN dbo.Tb_Courses C ON EB.CourseId = C.CourseId
        ORDER BY EB.EBookId DESC;
        RETURN;
    END

    -- =====================================================================================
    -- ACTION 7: CREATE / UPDATE / TOGGLE / DUPLICATE / DELETE / RE-CONVERT AUDIO BOOK
    -- =====================================================================================
    ELSE IF @ActionType = 7
    BEGIN
        BEGIN TRY
            BEGIN TRANSACTION;
            DECLARE @AudioJobId UNIQUEIDENTIFIER = NULL;
            DECLARE @TargetEB INT = @EBookId;
            IF @TargetEB IS NULL
                SELECT TOP 1 @TargetEB = EBookId FROM dbo.Tb_PackageEBook ORDER BY EBookId DESC;

            IF @SubAction = 1 -- Create Audio Book
            BEGIN
                IF @TargetEB IS NULL
                BEGIN
                    ROLLBACK TRANSACTION;
                    SELECT 0 AS Success, N'Please create at least one EBook first before adding an Audio Book.' AS Message;
                    RETURN;
                END
                DECLARE @NextOrd INT = (SELECT ISNULL(MAX(DisplayOrder), 0) + 1 FROM dbo.Tb_EBookChapter WHERE EBookId = @TargetEB);
                DECLARE @NewAudioChap TABLE (ChapterId INT);
                INSERT INTO dbo.Tb_EBookChapter (
                    EBookId, ChapterNumber, Title, LeadParagraph, AudioTitle, AudioDesc, AudioUrlPath,
                    AudioDurationSeconds, DisplayOrder, IsActive, CreatedDate,
                    AudioCode, Category, Language, FileSizeText, CoverTheme, IsVisible, IsFeatured, AllowOffline, UpdatedDate
                )
                OUTPUT INSERTED.ChapterId INTO @NewAudioChap
                VALUES (
                    @TargetEB, RIGHT('00' + CAST(@NextOrd AS VARCHAR(10)), 2), @Title, @ShortDescription,
                    @Title, @ShortDescription, @AudioUrlPath, ISNULL(@AudioDurationSec, 0), @NextOrd,
                    ISNULL(@IsActive, 1), GETDATE(), NULLIF(LTRIM(RTRIM(@Code)), ''),
                    COALESCE(@Category, 'Productivity'), COALESCE(@Language, 'English'),
                    COALESCE(@FileSizeText, '24.0 MB'), COALESCE(@Theme, 'amber'),
                    ISNULL(@IsVisible, 1), ISNULL(@IsFeatured, 0), 1, GETDATE()
                );
                SELECT TOP 1 @ChapterId = ChapterId FROM @NewAudioChap;

                IF NULLIF(LTRIM(RTRIM(@Code)), '') IS NULL
                BEGIN
                    UPDATE dbo.Tb_EBookChapter
                    SET AudioCode = 'ABK' + RIGHT('000' + CAST(@ChapterId AS VARCHAR(10)), 3)
                    WHERE ChapterId = @ChapterId;
                END

                DECLARE @AudioPkgId INT = (
                    SELECT C.PackageId FROM dbo.Tb_PackageEBook EB
                    INNER JOIN dbo.Tb_Courses C ON EB.CourseId = C.CourseId
                    WHERE EB.EBookId = @TargetEB
                );
                IF @AudioPkgId IS NOT NULL
                BEGIN
                    INSERT INTO dbo.Tb_AdminPackageProductMap (PackageId, ProductType, EBookId, ChapterId, AccessType, IsActive)
                    VALUES (@AudioPkgId, 'Audio Book', @TargetEB, @ChapterId, 'Full Access', ISNULL(@IsActive, 1));
                END
            END
            ELSE IF @SubAction = 2 -- Update Audio Book
            BEGIN
                UPDATE dbo.Tb_EBookChapter
                SET
                    EBookId              = COALESCE(@EBookId, EBookId),
                    AudioCode            = COALESCE(NULLIF(LTRIM(RTRIM(@Code)), ''), AudioCode),
                    Title                = COALESCE(@Title, Title),
                    AudioTitle           = COALESCE(@Title, AudioTitle),
                    AudioDesc            = COALESCE(@ShortDescription, AudioDesc),
                    Category             = COALESCE(@Category, Category),
                    Language             = COALESCE(@Language, Language),
                    AudioDurationSeconds = COALESCE(@AudioDurationSec, AudioDurationSeconds),
                    FileSizeText         = COALESCE(@FileSizeText, FileSizeText),
                    CoverTheme           = COALESCE(@Theme, CoverTheme),
                    AudioUrlPath         = COALESCE(NULLIF(LTRIM(RTRIM(@AudioUrlPath)), ''), AudioUrlPath),
                    IsVisible            = COALESCE(@IsVisible, IsVisible),
                    IsFeatured           = COALESCE(@IsFeatured, IsFeatured),
                    IsActive             = COALESCE(@IsActive, IsActive),
                    UpdatedDate          = GETDATE()
                WHERE ChapterId = @ChapterId;

                DECLARE @UpdatedAudioEB INT, @UpdatedAudioPkg INT;
                SELECT @UpdatedAudioEB = CH.EBookId, @UpdatedAudioPkg = C.PackageId
                FROM dbo.Tb_EBookChapter CH
                INNER JOIN dbo.Tb_PackageEBook EB ON CH.EBookId = EB.EBookId
                INNER JOIN dbo.Tb_Courses C ON EB.CourseId = C.CourseId
                WHERE CH.ChapterId = @ChapterId;

                IF @UpdatedAudioPkg IS NOT NULL
                BEGIN
                    IF EXISTS (SELECT 1 FROM dbo.Tb_AdminPackageProductMap WHERE ChapterId = @ChapterId AND ProductType = 'Audio Book')
                    BEGIN
                        UPDATE dbo.Tb_AdminPackageProductMap
                        SET PackageId = @UpdatedAudioPkg, EBookId = @UpdatedAudioEB, UpdatedDate = GETDATE()
                        WHERE ChapterId = @ChapterId AND ProductType = 'Audio Book';
                    END
                    ELSE
                    BEGIN
                        INSERT INTO dbo.Tb_AdminPackageProductMap (PackageId, ProductType, EBookId, ChapterId, AccessType, IsActive)
                        VALUES (@UpdatedAudioPkg, 'Audio Book', @UpdatedAudioEB, @ChapterId, 'Full Access', ISNULL(@IsActive, 1));
                    END
                END
            END
            ELSE IF @SubAction = 3 -- Toggle Active
            BEGIN
                UPDATE dbo.Tb_EBookChapter SET IsActive = CASE WHEN IsActive = 1 THEN 0 ELSE 1 END, UpdatedDate = GETDATE() WHERE ChapterId = @ChapterId;
            END
            ELSE IF @SubAction = 4 -- Toggle Visible
            BEGIN
                UPDATE dbo.Tb_EBookChapter SET IsVisible = CASE WHEN IsVisible = 1 THEN 0 ELSE 1 END, UpdatedDate = GETDATE() WHERE ChapterId = @ChapterId;
            END
            ELSE IF @SubAction = 5 -- Toggle Featured
            BEGIN
                UPDATE dbo.Tb_EBookChapter SET IsFeatured = CASE WHEN IsFeatured = 1 THEN 0 ELSE 1 END, UpdatedDate = GETDATE() WHERE ChapterId = @ChapterId;
            END
            ELSE IF @SubAction = 6 -- Duplicate
            BEGIN
                DECLARE @CloneAudioNum INT = (SELECT COUNT(*) + 1 FROM dbo.Tb_EBookChapter);
                DECLARE @CloneChapTbl TABLE (ChapterId INT);
                INSERT INTO dbo.Tb_EBookChapter (
                    EBookId, ChapterNumber, Title, Subtitle, PagesLabel, StartPage, EndPage, LeadParagraph, ContentBody,
                    AudioTitle, AudioDesc, AudioUrlPath, AudioDurationSeconds, DisplayOrder, IsActive, CreatedDate,
                    AudioCode, Category, Language, FileSizeText, CoverTheme, IsVisible, IsFeatured, AllowOffline, UpdatedDate
                )
                OUTPUT INSERTED.ChapterId INTO @CloneChapTbl
                SELECT
                    EBookId, ChapterNumber, Title + ' (Copy)', Subtitle, PagesLabel, StartPage, EndPage, LeadParagraph, ContentBody,
                    COALESCE(AudioTitle, Title) + ' (Copy)', AudioDesc, AudioUrlPath, AudioDurationSeconds, DisplayOrder + 1, 0, GETDATE(),
                    'ABK' + RIGHT('000' + CAST(@CloneAudioNum AS VARCHAR(10)), 3),
                    Category, Language, FileSizeText, CoverTheme, 0, 0, AllowOffline, GETDATE()
                FROM dbo.Tb_EBookChapter WHERE ChapterId = @ChapterId;
                SELECT TOP 1 @ChapterId = ChapterId FROM @CloneChapTbl;

                DECLARE @DupAudioEB INT, @DupAudioPkg INT;
                SELECT @DupAudioEB = CH.EBookId, @DupAudioPkg = C.PackageId
                FROM dbo.Tb_EBookChapter CH
                INNER JOIN dbo.Tb_PackageEBook EB ON CH.EBookId = EB.EBookId
                INNER JOIN dbo.Tb_Courses C ON EB.CourseId = C.CourseId
                WHERE CH.ChapterId = @ChapterId;

                IF @DupAudioPkg IS NOT NULL
                BEGIN
                    INSERT INTO dbo.Tb_AdminPackageProductMap (PackageId, ProductType, EBookId, ChapterId, AccessType, IsActive)
                    VALUES (@DupAudioPkg, 'Audio Book', @DupAudioEB, @ChapterId, 'Full Access', 0);
                END
            END
            ELSE IF @SubAction = 7 -- Delete
            BEGIN
                DELETE FROM dbo.ChapterAudioJobs WHERE ChapterId = @ChapterId;
                DELETE FROM dbo.Tb_AdminPackageProductMap WHERE ChapterId = @ChapterId;
                DELETE FROM dbo.Tb_EBookChapter WHERE ChapterId = @ChapterId;
            END
            ELSE IF @SubAction = 8 -- Queue AI Audiobook Conversion from linked EBook PDF
            BEGIN
                DECLARE @PdfToConvert NVARCHAR(500), @CrsId INT, @CrsName NVARCHAR(255), @ChNum INT, @ChTitle NVARCHAR(255), @EBId INT;
                IF @ChapterId IS NOT NULL
                BEGIN
                    SELECT TOP 1
                        @EBId = CH.EBookId,
                        @CrsId = EB.CourseId,
                        @CrsName = C.CourseName,
                        @ChNum = COALESCE(TRY_CAST(CH.ChapterNumber AS INT), 1),
                        @ChTitle = COALESCE(CH.AudioTitle, CH.Title),
                        @PdfToConvert = EB.PdfFilePath
                    FROM dbo.Tb_EBookChapter CH
                    INNER JOIN dbo.Tb_PackageEBook EB ON CH.EBookId = EB.EBookId
                    LEFT JOIN dbo.Tb_Courses C ON EB.CourseId = C.CourseId
                    WHERE CH.ChapterId = @ChapterId;
                END
                ELSE IF @EBookId IS NOT NULL
                BEGIN
                    SELECT TOP 1
                        @EBId = EB.EBookId,
                        @ChapterId = CH.ChapterId,
                        @CrsId = EB.CourseId,
                        @CrsName = C.CourseName,
                        @ChNum = COALESCE(TRY_CAST(CH.ChapterNumber AS INT), 1),
                        @ChTitle = EB.Title,
                        @PdfToConvert = EB.PdfFilePath
                    FROM dbo.Tb_PackageEBook EB
                    LEFT JOIN dbo.Tb_Courses C ON EB.CourseId = C.CourseId
                    LEFT JOIN dbo.Tb_EBookChapter CH ON CH.EBookId = EB.EBookId
                    WHERE EB.EBookId = @EBookId
                    ORDER BY CH.DisplayOrder ASC, CH.ChapterId ASC;
                END

                IF NULLIF(LTRIM(RTRIM(@PdfToConvert)), '') IS NULL
                BEGIN
                    ROLLBACK TRANSACTION;
                    SELECT 0 AS Success, N'No source PDF is uploaded on the linked EBook.' AS Message;
                    RETURN;
                END

                SET @AudioJobId = NEWID();
                INSERT INTO dbo.ChapterAudioJobs (JobId, CourseId, EBookId, ChapterId, ChapterNumber, ChapterTitle, SourcePdfPath, Status)
                VALUES (@AudioJobId, ISNULL(@CrsId, 1), @EBId, @ChapterId, ISNULL(@ChNum, 1), ISNULL(@ChTitle, 'Chapter 1'), @PdfToConvert, 'QUEUED');

                COMMIT TRANSACTION;
                SELECT 1 AS Success, N'Audio conversion job queued.' AS Message, @AudioJobId AS JobId, @EBId AS EBookId, @ChapterId AS ChapterId, ISNULL(@CrsId, 1) AS CourseId, COALESCE(@CrsName, 'EduVora Course') AS CourseName, ISNULL(@ChNum, 1) AS ChapterNumber, ISNULL(@ChTitle, 'Chapter 1') AS Title, @PdfToConvert AS PdfFilePath;
                RETURN;
            END

            COMMIT TRANSACTION;
            SELECT 1 AS Success, N'Audio Book operation completed.' AS Message, @ChapterId AS ChapterId, @AudioJobId AS JobId;
        END TRY
        BEGIN CATCH
            IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
            SELECT 0 AS Success, ERROR_MESSAGE() AS Message, @ChapterId AS ChapterId;
        END CATCH
        RETURN;
    END

    -- =====================================================================================
    -- ACTION 8: PACKAGE PRODUCT MAPPING LIST & STATS
    -- =====================================================================================
    ELSE IF @ActionType = 8
    BEGIN
        ;WITH MapRows AS (
            SELECT
                M.MappingId,
                M.PackageId,
                P.PackageName,
                COALESCE(P.PackageCode, 'PKG' + RIGHT('000' + CAST(P.PackageId AS VARCHAR(10)), 3)) AS PackageCode,
                M.ProductType,
                M.EBookId,
                M.ChapterId,
                CASE
                    WHEN M.ProductType = 'eBook' THEN COALESCE(EB.Title, 'Untitled eBook')
                    ELSE COALESCE(CH.AudioTitle, CH.Title, 'Untitled Audio Book')
                END AS ProductTitle,
                M.AccessType,
                M.IsActive,
                M.CreatedDate
            FROM dbo.Tb_AdminPackageProductMap M
            INNER JOIN dbo.Tb_Package P ON M.PackageId = P.PackageId
            LEFT JOIN dbo.Tb_PackageEBook EB ON M.EBookId = EB.EBookId
            LEFT JOIN dbo.Tb_EBookChapter CH ON M.ChapterId = CH.ChapterId
            WHERE (@PackageId IS NULL OR M.PackageId = @PackageId)
              AND (@ProductTypeFilter IS NULL OR M.ProductType = @ProductTypeFilter)
              AND (@StatusFilter IS NULL OR (@StatusFilter = 'active' AND M.IsActive = 1) OR (@StatusFilter = 'inactive' AND M.IsActive = 0))
              AND (
                  @SearchQuery IS NULL
                  OR P.PackageName LIKE '%' + @SearchQuery + '%'
                  OR EB.Title LIKE '%' + @SearchQuery + '%'
                  OR CH.Title LIKE '%' + @SearchQuery + '%'
                  OR CH.AudioTitle LIKE '%' + @SearchQuery + '%'
              )
        )
        SELECT
            (SELECT COUNT(*) FROM dbo.Tb_AdminPackageProductMap) AS TotalMappings,
            (SELECT COUNT(*) FROM dbo.Tb_Package WHERE IsActive = 1) AS PackagesCount,
            (SELECT COUNT(*) FROM dbo.Tb_PackageEBook WHERE IsActive = 1) AS EBooksCount,
            (SELECT COUNT(*) FROM dbo.Tb_EBookChapter WHERE IsActive = 1) AS AudioBooksCount,
            (SELECT COUNT(*) FROM MapRows) AS FilteredCount
        INTO #MapStats;

        SELECT * FROM #MapStats;
        DROP TABLE #MapStats;

        SELECT
            M.MappingId,
            M.PackageId,
            P.PackageName,
            COALESCE(P.PackageCode, 'PKG' + RIGHT('000' + CAST(P.PackageId AS VARCHAR(10)), 3)) AS PackageCode,
            M.ProductType,
            M.EBookId,
            M.ChapterId,
            CASE
                WHEN M.ProductType = 'eBook' THEN COALESCE(EB.Title, 'Untitled eBook')
                ELSE COALESCE(CH.AudioTitle, CH.Title, 'Untitled Audio Book')
            END AS ProductTitle,
            M.AccessType,
            M.IsActive,
            M.CreatedDate
        FROM dbo.Tb_AdminPackageProductMap M
        INNER JOIN dbo.Tb_Package P ON M.PackageId = P.PackageId
        LEFT JOIN dbo.Tb_PackageEBook EB ON M.EBookId = EB.EBookId
        LEFT JOIN dbo.Tb_EBookChapter CH ON M.ChapterId = CH.ChapterId
        WHERE (@PackageId IS NULL OR M.PackageId = @PackageId)
          AND (@ProductTypeFilter IS NULL OR M.ProductType = @ProductTypeFilter)
          AND (@StatusFilter IS NULL OR (@StatusFilter = 'active' AND M.IsActive = 1) OR (@StatusFilter = 'inactive' AND M.IsActive = 0))
          AND (
              @SearchQuery IS NULL
              OR P.PackageName LIKE '%' + @SearchQuery + '%'
              OR EB.Title LIKE '%' + @SearchQuery + '%'
              OR CH.Title LIKE '%' + @SearchQuery + '%'
              OR CH.AudioTitle LIKE '%' + @SearchQuery + '%'
          )
        ORDER BY M.PackageId ASC, M.MappingId DESC
        OFFSET (@PageNumber - 1) * @PageSize ROWS FETCH NEXT @PageSize ROWS ONLY;

        -- Result Set 3: All Packages for selector
        SELECT PackageId, COALESCE(PackageCode, 'PKG' + RIGHT('000' + CAST(PackageId AS VARCHAR(10)), 3)) AS PackageCode, PackageName, COALESCE(ShortDescription, Category, 'Learning package') AS Subtitle, COALESCE(Theme, 'purple') AS Theme
        FROM dbo.Tb_Package ORDER BY PackageId ASC;

        -- Result Set 4: Available Paired Products (eBook + linked Audio Chapter)
        SELECT
            EB.EBookId,
            EB.Title AS EBookTitle,
            COALESCE(EB.FileSizeText, 'PDF') AS EBookMeta,
            CH.ChapterId,
            COALESCE(CH.AudioTitle, CH.Title, EB.Title + ' (Audio)') AS AudioTitle,
            COALESCE(CH.FileSizeText, 'MP3') AS AudioMeta,
            ISNULL(CH.AudioDurationSeconds, 0) AS AudioDurationSeconds,
            COALESCE(EB.CoverTheme, 'tech') AS CoverTheme
        FROM dbo.Tb_PackageEBook EB
        LEFT JOIN dbo.Tb_EBookChapter CH ON CH.EBookId = EB.EBookId
        ORDER BY EB.EBookId DESC, CH.ChapterId ASC;
        RETURN;
    END

    -- =====================================================================================
    -- ACTION 9: SAVE / TOGGLE / BULK TOGGLE / DELETE MAPPINGS
    -- =====================================================================================
    ELSE IF @ActionType = 9
    BEGIN
        BEGIN TRY
            BEGIN TRANSACTION;

            IF @SubAction = 1 -- Save Package Mappings for @PackageId
            BEGIN
                DELETE FROM dbo.Tb_AdminPackageProductMap WHERE PackageId = @PackageId;

                IF NULLIF(LTRIM(RTRIM(@EBookIdsCsv)), '') IS NOT NULL
                BEGIN
                    INSERT INTO dbo.Tb_AdminPackageProductMap (PackageId, ProductType, EBookId, AccessType, IsActive)
                    SELECT DISTINCT @PackageId, 'eBook', TRY_CAST(LTRIM(RTRIM(value)) AS INT), COALESCE(@AccessType, 'Full Access'), 1
                    FROM STRING_SPLIT(@EBookIdsCsv, ',')
                    WHERE TRY_CAST(LTRIM(RTRIM(value)) AS INT) IS NOT NULL;
                END

                IF NULLIF(LTRIM(RTRIM(@ChapterIdsCsv)), '') IS NOT NULL
                BEGIN
                    INSERT INTO dbo.Tb_AdminPackageProductMap (PackageId, ProductType, EBookId, ChapterId, AccessType, IsActive)
                    SELECT DISTINCT @PackageId, 'Audio Book', CH.EBookId, CH.ChapterId, COALESCE(@AccessType, 'Full Access'), 1
                    FROM STRING_SPLIT(@ChapterIdsCsv, ',') S
                    INNER JOIN dbo.Tb_EBookChapter CH ON CH.ChapterId = TRY_CAST(LTRIM(RTRIM(S.value)) AS INT);
                END
            END
            ELSE IF @SubAction = 2 -- Toggle Single Mapping Active
            BEGIN
                UPDATE dbo.Tb_AdminPackageProductMap
                SET IsActive = CASE WHEN IsActive = 1 THEN 0 ELSE 1 END, UpdatedDate = GETDATE()
                WHERE MappingId = @MappingId;
            END
            ELSE IF @SubAction = 3 -- Bulk Enable/Disable
            BEGIN
                UPDATE M
                SET M.IsActive = ISNULL(@IsActive, 1), M.UpdatedDate = GETDATE()
                FROM dbo.Tb_AdminPackageProductMap M
                INNER JOIN STRING_SPLIT(ISNULL(@TargetIds, ''), ',') S ON M.MappingId = TRY_CAST(LTRIM(RTRIM(S.value)) AS INT);
            END
            ELSE IF @SubAction = 4 -- Delete Mapping
            BEGIN
                DELETE FROM dbo.Tb_AdminPackageProductMap WHERE MappingId = @MappingId;
            END

            COMMIT TRANSACTION;
            SELECT 1 AS Success, N'Package mapping updated.' AS Message;
        END TRY
        BEGIN CATCH
            IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
            SELECT 0 AS Success, ERROR_MESSAGE() AS Message;
        END CATCH
        RETURN;
    END

    -- =====================================================================================
    -- ACTION 10: PRICING, OFFERS & AUDIT HISTORY
    -- =====================================================================================
    ELSE IF @ActionType = 10
    BEGIN
        SELECT
            P.PackageId,
            P.PackageName,
            COALESCE(P.OriginalPrice, P.Price) AS OriginalPrice,
            P.Price AS OfferPrice,
            COALESCE(P.PricingValidity, '-') AS Validity,
            P.IsActive
        FROM dbo.Tb_Package P
        WHERE (@SearchQuery IS NULL OR P.PackageName LIKE '%' + @SearchQuery + '%')
        ORDER BY P.PackageId ASC;

        SELECT
            OfferId, Title, OfferType, DiscountValue, ApplicablePackages,
            COALESCE(ValidityPeriod, '-') AS ValidityPeriod, ThemeId, IsActive, CreatedDate
        FROM dbo.Tb_PackageOffer
        ORDER BY OfferId DESC;

        SELECT TOP 50 AuditId, TargetName, ChangeSummary, ActorName, StatusLabel, CreatedDate
        FROM dbo.Tb_PackagePricingAuditLog
        ORDER BY CreatedDate DESC, AuditId DESC;

        SELECT PackageId, PackageName FROM dbo.Tb_Package ORDER BY PackageId ASC;
        RETURN;
    END

    -- =====================================================================================
    -- ACTION 11: MUTATE PRICING OR OFFERS
    -- =====================================================================================
    ELSE IF @ActionType = 11
    BEGIN
        BEGIN TRY
            BEGIN TRANSACTION;

            IF @SubAction = 1 -- Update Package Pricing
            BEGIN
                UPDATE dbo.Tb_Package
                SET
                    OriginalPrice   = COALESCE(@OriginalPrice, OriginalPrice),
                    Price           = COALESCE(@Price, Price),
                    PricingValidity = NULLIF(LTRIM(RTRIM(@PricingValidity)), ''),
                    IsActive        = COALESCE(@IsActive, IsActive),
                    UpdatedDate     = GETDATE()
                WHERE PackageId = @PackageId;

                DECLARE @PName NVARCHAR(150) = (SELECT PackageName FROM dbo.Tb_Package WHERE PackageId = @PackageId);
                INSERT INTO dbo.Tb_PackagePricingAuditLog (TargetName, ChangeSummary, ActorName, ActorUUID, StatusLabel)
                VALUES (ISNULL(@PName, 'Package'), N'Updated Offer Price to ₹' + CAST(CAST(ISNULL(@Price, 0) AS INT) AS NVARCHAR(20)), @ActorName, @AdminUUID, CASE WHEN ISNULL(@IsActive, 1) = 1 THEN 'Applied' ELSE 'Inactive' END);
            END
            ELSE IF @SubAction = 2 -- Toggle Package Pricing Active
            BEGIN
                UPDATE dbo.Tb_Package SET IsActive = CASE WHEN IsActive = 1 THEN 0 ELSE 1 END, UpdatedDate = GETDATE() WHERE PackageId = @PackageId;
                DECLARE @PName2 NVARCHAR(150), @NewSt BIT;
                SELECT @PName2 = PackageName, @NewSt = IsActive FROM dbo.Tb_Package WHERE PackageId = @PackageId;
                INSERT INTO dbo.Tb_PackagePricingAuditLog (TargetName, ChangeSummary, ActorName, ActorUUID, StatusLabel)
                VALUES (ISNULL(@PName2, 'Package'), CASE WHEN @NewSt = 1 THEN N'Activated package pricing' ELSE N'Paused package pricing' END, @ActorName, @AdminUUID, CASE WHEN @NewSt = 1 THEN 'Active' ELSE 'Inactive' END);
            END
            ELSE IF @SubAction = 3 -- Reset Offer Price back to Original Price
            BEGIN
                UPDATE dbo.Tb_Package SET Price = COALESCE(OriginalPrice, Price), PricingValidity = NULL, UpdatedDate = GETDATE() WHERE PackageId = @PackageId;
                DECLARE @PName3 NVARCHAR(150) = (SELECT PackageName FROM dbo.Tb_Package WHERE PackageId = @PackageId);
                INSERT INTO dbo.Tb_PackagePricingAuditLog (TargetName, ChangeSummary, ActorName, ActorUUID, StatusLabel)
                VALUES (ISNULL(@PName3, 'Package'), N'Cleared discount price (reset to Original Price)', @ActorName, @AdminUUID, 'Updated');
            END
            ELSE IF @SubAction = 4 -- Create Offer
            BEGIN
                INSERT INTO dbo.Tb_PackageOffer (Title, OfferType, DiscountValue, ApplicablePackages, ValidityPeriod, ThemeId, IsActive)
                VALUES (@Title, COALESCE(@OfferType, 'Percentage'), ISNULL(@DiscountValue, 0), COALESCE(@ApplicablePackages, 'All Packages'), NULLIF(LTRIM(RTRIM(@PricingValidity)), ''), COALESCE(@Theme, 'diwali'), ISNULL(@IsActive, 1));
                SET @OfferId = SCOPE_IDENTITY();
                INSERT INTO dbo.Tb_PackagePricingAuditLog (TargetName, ChangeSummary, ActorName, ActorUUID, StatusLabel)
                VALUES (@Title, N'Created ' + COALESCE(@OfferType, 'Percentage') + N' offer (' + CAST(CAST(ISNULL(@DiscountValue, 0) AS DECIMAL(10,0)) AS NVARCHAR(20)) + N') for ' + COALESCE(@ApplicablePackages, 'All Packages'), @ActorName, @AdminUUID, CASE WHEN ISNULL(@IsActive, 1) = 1 THEN 'Active' ELSE 'Inactive' END);
            END
            ELSE IF @SubAction = 5 -- Update Offer
            BEGIN
                UPDATE dbo.Tb_PackageOffer
                SET
                    Title              = COALESCE(@Title, Title),
                    OfferType          = COALESCE(@OfferType, OfferType),
                    DiscountValue      = COALESCE(@DiscountValue, DiscountValue),
                    ApplicablePackages = COALESCE(@ApplicablePackages, ApplicablePackages),
                    ValidityPeriod     = NULLIF(LTRIM(RTRIM(@PricingValidity)), ''),
                    ThemeId            = COALESCE(@Theme, ThemeId),
                    IsActive           = COALESCE(@IsActive, IsActive),
                    UpdatedDate        = GETDATE()
                WHERE OfferId = @OfferId;
                INSERT INTO dbo.Tb_PackagePricingAuditLog (TargetName, ChangeSummary, ActorName, ActorUUID, StatusLabel)
                VALUES (COALESCE(@Title, 'Offer'), N'Updated offer configuration', @ActorName, @AdminUUID, CASE WHEN ISNULL(@IsActive, 1) = 1 THEN 'Active' ELSE 'Inactive' END);
            END
            ELSE IF @SubAction = 6 -- Toggle Offer Active
            BEGIN
                UPDATE dbo.Tb_PackageOffer SET IsActive = CASE WHEN IsActive = 1 THEN 0 ELSE 1 END, UpdatedDate = GETDATE() WHERE OfferId = @OfferId;
                DECLARE @OName NVARCHAR(150), @OActive BIT;
                SELECT @OName = Title, @OActive = IsActive FROM dbo.Tb_PackageOffer WHERE OfferId = @OfferId;
                INSERT INTO dbo.Tb_PackagePricingAuditLog (TargetName, ChangeSummary, ActorName, ActorUUID, StatusLabel)
                VALUES (ISNULL(@OName, 'Offer'), CASE WHEN @OActive = 1 THEN N'Activated offer' ELSE N'Paused offer' END, @ActorName, @AdminUUID, CASE WHEN @OActive = 1 THEN 'Active' ELSE 'Inactive' END);
            END
            ELSE IF @SubAction = 7 -- Delete Offer
            BEGIN
                DECLARE @DelOName NVARCHAR(150) = (SELECT Title FROM dbo.Tb_PackageOffer WHERE OfferId = @OfferId);
                DELETE FROM dbo.Tb_PackageOffer WHERE OfferId = @OfferId;
                INSERT INTO dbo.Tb_PackagePricingAuditLog (TargetName, ChangeSummary, ActorName, ActorUUID, StatusLabel)
                VALUES (ISNULL(@DelOName, 'Offer'), N'Deleted promotional offer', @ActorName, @AdminUUID, 'Inactive');
            END

            COMMIT TRANSACTION;
            SELECT 1 AS Success, N'Pricing / Offer updated successfully.' AS Message, @OfferId AS OfferId;
        END TRY
        BEGIN CATCH
            IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
            SELECT 0 AS Success, ERROR_MESSAGE() AS Message;
        END CATCH
        RETURN;
    END

    -- =====================================================================================
    -- ACTION 12: CONTENT ACCESS MANAGEMENT & PERMISSION MATRICES
    -- =====================================================================================
    ELSE IF @ActionType = 12
    BEGIN
        -- Result Set 1: Package Access Mapping summary
        ;WITH LiveCounts AS (
            SELECT
                P.PackageId,
                (
                    SELECT COUNT(DISTINCT X.EBookId)
                    FROM (
                        SELECT EB.EBookId FROM dbo.Tb_Courses C2 INNER JOIN dbo.Tb_PackageEBook EB ON C2.CourseId = EB.CourseId WHERE C2.PackageId = P.PackageId AND EB.IsActive = 1
                        UNION
                        SELECT M.EBookId FROM dbo.Tb_AdminPackageProductMap M WHERE M.PackageId = P.PackageId AND M.ProductType = 'eBook' AND M.EBookId IS NOT NULL AND M.IsActive = 1
                    ) X
                ) AS LiveEBooks,
                (
                    SELECT COUNT(DISTINCT Y.ChapterId)
                    FROM (
                        SELECT CH.ChapterId FROM dbo.Tb_Courses C2 INNER JOIN dbo.Tb_PackageEBook EB ON C2.CourseId = EB.CourseId INNER JOIN dbo.Tb_EBookChapter CH ON EB.EBookId = CH.EBookId WHERE C2.PackageId = P.PackageId AND CH.IsActive = 1
                        UNION
                        SELECT M.ChapterId FROM dbo.Tb_AdminPackageProductMap M WHERE M.PackageId = P.PackageId AND M.ProductType = 'Audio Book' AND M.ChapterId IS NOT NULL AND M.IsActive = 1
                    ) Y
                ) AS LiveAudio
            FROM dbo.Tb_Package P
        )
        SELECT
            COALESCE(PCA.AccessId, P.PackageId) AS AccessId,
            P.PackageId,
            P.PackageName,
            COALESCE(PCA.AccessLevel, 'Full Access') AS AccessLevel,
            COALESCE(PCA.EBookCountOverride, LC.LiveEBooks, 0) AS EBooksMapped,
            COALESCE(PCA.AudioCountOverride, LC.LiveAudio, 0) AS AudioBooksMapped,
            COALESCE(PCA.EBookCountOverride, LC.LiveEBooks, 0) + COALESCE(PCA.AudioCountOverride, LC.LiveAudio, 0) AS TotalContent,
            COALESCE(PCA.IsActive, P.IsActive) AS IsActive,
            COALESCE(PCA.UpdatedDate, P.UpdatedDate, GETDATE()) AS LastUpdated
        FROM dbo.Tb_Package P
        LEFT JOIN dbo.Tb_PackageContentAccess PCA ON P.PackageId = PCA.PackageId
        LEFT JOIN LiveCounts LC ON P.PackageId = LC.PackageId
        WHERE (@PackageId IS NULL OR P.PackageId = @PackageId)
          AND (@StatusFilter IS NULL OR (@StatusFilter = 'active' AND COALESCE(PCA.IsActive, P.IsActive) = 1) OR (@StatusFilter = 'inactive' AND COALESCE(PCA.IsActive, P.IsActive) = 0))
        ORDER BY P.PackageId ASC;

        -- Result Set 2: eBook Access Matrix
        SELECT
            EB.EBookId,
            COALESCE(EB.EBookCode, 'EBK' + RIGHT('000' + CAST(EB.EBookId AS VARCHAR(10)), 3)) AS Code,
            EB.Title,
            EB.AllowDownload,
            STUFF((
                SELECT ',' + CAST(Pid AS VARCHAR(20))
                FROM (
                    SELECT DISTINCT C2.PackageId AS Pid
                    FROM dbo.Tb_Courses C2
                    WHERE C2.CourseId = EB.CourseId
                      AND NOT EXISTS (
                          SELECT 1 FROM dbo.Tb_AdminPackageProductMap M0
                          WHERE M0.PackageId = C2.PackageId AND M0.EBookId = EB.EBookId AND M0.ProductType = 'eBook' AND M0.IsActive = 0
                      )
                    UNION
                    SELECT DISTINCT M.PackageId AS Pid FROM dbo.Tb_AdminPackageProductMap M WHERE M.EBookId = EB.EBookId AND M.ProductType = 'eBook' AND M.IsActive = 1
                ) Pids
                FOR XML PATH(''), TYPE
            ).value('.', 'VARCHAR(MAX)'), 1, 1, '') AS PackageIdsCsv
        FROM dbo.Tb_PackageEBook EB
        ORDER BY EB.EBookId ASC;

        -- Result Set 3: Audio Book Access Matrix
        SELECT
            CH.ChapterId,
            COALESCE(CH.AudioCode, 'ABK' + RIGHT('000' + CAST(CH.ChapterId AS VARCHAR(10)), 3)) AS Code,
            COALESCE(CH.AudioTitle, CH.Title) AS Title,
            CH.AllowOffline,
            STUFF((
                SELECT ',' + CAST(Pid AS VARCHAR(20))
                FROM (
                    SELECT DISTINCT C2.PackageId AS Pid
                    FROM dbo.Tb_PackageEBook EB2
                    INNER JOIN dbo.Tb_Courses C2 ON EB2.CourseId = C2.CourseId
                    WHERE EB2.EBookId = CH.EBookId
                      AND NOT EXISTS (
                          SELECT 1 FROM dbo.Tb_AdminPackageProductMap M0
                          WHERE M0.PackageId = C2.PackageId AND M0.ChapterId = CH.ChapterId AND M0.ProductType = 'Audio Book' AND M0.IsActive = 0
                      )
                    UNION
                    SELECT DISTINCT M.PackageId AS Pid FROM dbo.Tb_AdminPackageProductMap M WHERE M.ChapterId = CH.ChapterId AND M.ProductType = 'Audio Book' AND M.IsActive = 1
                ) Pids
                FOR XML PATH(''), TYPE
            ).value('.', 'VARCHAR(MAX)'), 1, 1, '') AS PackageIdsCsv
        FROM dbo.Tb_EBookChapter CH
        ORDER BY CH.ChapterId ASC;

        -- Result Set 4: All Packages (for dynamic matrix headers)
        SELECT PackageId, PackageName, COALESCE(Theme, 'purple') AS Theme
        FROM dbo.Tb_Package
        ORDER BY PackageId ASC;
        RETURN;
    END

    -- =====================================================================================
    -- ACTION 13: MUTATE CONTENT ACCESS / PERMISSION MATRIX
    -- =====================================================================================
    ELSE IF @ActionType = 13
    BEGIN
        BEGIN TRY
            BEGIN TRANSACTION;

            IF @SubAction = 1 -- Save Access Mapping for @PackageId
            BEGIN
                IF EXISTS (SELECT 1 FROM dbo.Tb_PackageContentAccess WHERE PackageId = @PackageId)
                BEGIN
                    UPDATE dbo.Tb_PackageContentAccess
                    SET
                        AccessLevel        = COALESCE(@AccessType, AccessLevel),
                        EBookCountOverride = @EBookCountOverride,
                        AudioCountOverride = @AudioCountOverride,
                        IsActive           = COALESCE(@IsActive, IsActive),
                        UpdatedDate        = GETDATE()
                    WHERE PackageId = @PackageId;
                END
                ELSE
                BEGIN
                    INSERT INTO dbo.Tb_PackageContentAccess (PackageId, AccessLevel, EBookCountOverride, AudioCountOverride, IsActive, UpdatedDate)
                    VALUES (@PackageId, COALESCE(@AccessType, 'Full Access'), @EBookCountOverride, @AudioCountOverride, ISNULL(@IsActive, 1), GETDATE());
                END
            END
            ELSE IF @SubAction = 2 -- Toggle Package Access Active
            BEGIN
                IF EXISTS (SELECT 1 FROM dbo.Tb_PackageContentAccess WHERE PackageId = @PackageId)
                    UPDATE dbo.Tb_PackageContentAccess SET IsActive = CASE WHEN IsActive = 1 THEN 0 ELSE 1 END, UpdatedDate = GETDATE() WHERE PackageId = @PackageId;
                ELSE
                    INSERT INTO dbo.Tb_PackageContentAccess (PackageId, IsActive, UpdatedDate) VALUES (@PackageId, 0, GETDATE());
            END
            ELSE IF @SubAction = 3 -- Remove override / deactivate access mapping
            BEGIN
                UPDATE dbo.Tb_PackageContentAccess SET IsActive = 0, EBookCountOverride = NULL, AudioCountOverride = NULL, UpdatedDate = GETDATE() WHERE PackageId = @PackageId;
            END
            ELSE IF @SubAction = 4 -- Toggle eBook Download Flag OR Package Tier Assignment
            BEGIN
                IF @AllowDownload IS NOT NULL
                    UPDATE dbo.Tb_PackageEBook SET AllowDownload = @AllowDownload, UpdatedDate = GETDATE() WHERE EBookId = @EBookId;
                ELSE IF @PackageId IS NOT NULL AND @EBookId IS NOT NULL
                BEGIN
                    IF EXISTS (SELECT 1 FROM dbo.Tb_AdminPackageProductMap WHERE PackageId = @PackageId AND ProductType = 'eBook' AND EBookId = @EBookId)
                        UPDATE dbo.Tb_AdminPackageProductMap SET IsActive = CASE WHEN IsActive = 1 THEN 0 ELSE 1 END, UpdatedDate = GETDATE()
                        WHERE PackageId = @PackageId AND ProductType = 'eBook' AND EBookId = @EBookId;
                    ELSE
                        INSERT INTO dbo.Tb_AdminPackageProductMap (PackageId, ProductType, EBookId, AccessType, IsActive)
                        VALUES (@PackageId, 'eBook', @EBookId, 'Full Access', 1);
                END
            END
            ELSE IF @SubAction = 5 -- Toggle Audio Offline Flag OR Package Tier Assignment
            BEGIN
                IF @AllowOffline IS NOT NULL
                    UPDATE dbo.Tb_EBookChapter SET AllowOffline = @AllowOffline, UpdatedDate = GETDATE() WHERE ChapterId = @ChapterId;
                ELSE IF @PackageId IS NOT NULL AND @ChapterId IS NOT NULL
                BEGIN
                    IF EXISTS (SELECT 1 FROM dbo.Tb_AdminPackageProductMap WHERE PackageId = @PackageId AND ProductType = 'Audio Book' AND ChapterId = @ChapterId)
                        UPDATE dbo.Tb_AdminPackageProductMap SET IsActive = CASE WHEN IsActive = 1 THEN 0 ELSE 1 END, UpdatedDate = GETDATE()
                        WHERE PackageId = @PackageId AND ProductType = 'Audio Book' AND ChapterId = @ChapterId;
                    ELSE
                        INSERT INTO dbo.Tb_AdminPackageProductMap (PackageId, ProductType, EBookId, ChapterId, AccessType, IsActive)
                        SELECT @PackageId, 'Audio Book', EBookId, @ChapterId, 'Full Access', 1
                        FROM dbo.Tb_EBookChapter WHERE ChapterId = @ChapterId;
                END
            END

            COMMIT TRANSACTION;
            SELECT 1 AS Success, N'Content access updated successfully.' AS Message;
        END TRY
        BEGIN CATCH
            IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
            SELECT 0 AS Success, ERROR_MESSAGE() AS Message;
        END CATCH
        RETURN;
    END
END;
GO
