const sql = require('mssql');
const dbConfig = require('../config/dbconfig');

let pool = null;

async function getPool() {
  if (pool) {
    return pool;
  }
  pool = await sql.connect(dbConfig);
  return pool;
}

async function closePool() {
  if (pool) {
    await pool.close();
    pool = null;
  }
}

module.exports = { sql, getPool, closePool };
