require('dotenv').config();

const fs = require('fs');
const path = require('path');
const { sql, getPool, closePool } = require('./connection');

const CREATE_TABLE_SQL = `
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
`;

async function tableExists(pool) {
  const result = await pool.request().query(
    "SELECT 1 AS found FROM sys.tables WHERE name = 'DailyTask'"
  );
  return result.recordset.length > 0;
}

async function initializeDatabase() {
  const pool = await getPool();
  const existsBefore = await tableExists(pool);
  await pool.request().query(CREATE_TABLE_SQL);
  const existsAfter = await tableExists(pool);
  return { created: !existsBefore && existsAfter, exists: existsAfter };
}

async function runSetup() {
  try {
    console.log(`Connecting to ${process.env.DB_NAME || 'testivf'}...`);
    const result = await initializeDatabase();
    if (result.created) {
      console.log('DailyTask table created successfully.');
    } else if (result.exists) {
      console.log('DailyTask table already exists.');
    } else {
      console.error('Failed to verify DailyTask table.');
      process.exit(1);
    }
  } catch (error) {
    console.error('Database setup failed:', error.message);
    process.exit(1);
  } finally {
    await closePool();
  }
}

if (require.main === module) {
  runSetup();
}

module.exports = { initializeDatabase };
