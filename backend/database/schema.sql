-- Daily Work Tracker - Database Schema
-- Run against the testivf database

USE testivf;
GO

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'DailyTask')
BEGIN
    CREATE TABLE DailyTask (
        TaskID INT IDENTITY(1,1) PRIMARY KEY,
        TaskName NVARCHAR(300) NOT NULL,
        Description NVARCHAR(MAX) NULL,
        Category NVARCHAR(100) NOT NULL,
        Priority NVARCHAR(50) NOT NULL,
        Remarks NVARCHAR(MAX) NULL,
        Status BIT NOT NULL DEFAULT 0,
        TargetDate DATE NOT NULL,
        CreatedDate DATETIME NOT NULL DEFAULT GETDATE(),
        CompletedDate DATETIME NULL,
        UpdatedDate DATETIME NOT NULL DEFAULT GETDATE()
    );

    CREATE INDEX IX_DailyTask_TargetDate ON DailyTask (TargetDate);
    CREATE INDEX IX_DailyTask_Status ON DailyTask (Status);
    CREATE INDEX IX_DailyTask_Category ON DailyTask (Category);
    CREATE INDEX IX_DailyTask_Priority ON DailyTask (Priority);
    CREATE INDEX IX_DailyTask_CreatedDate ON DailyTask (CreatedDate);
END
GO
