require('dotenv').config();

const config = {
  user: process.env.DB_USER || 'satish',
  password: process.env.DB_PASSWORD || '',
  server: process.env.DB_SERVER || '208.91.198.59',
  port: parseInt(process.env.DB_PORT, 10) || 1433,
  database: process.env.DB_NAME || 'testivf',
  options: {
    encrypt: true,
    trustServerCertificate: true,
    enableArithAbort: true,
  },
  connectionTimeout: 30000,
  requestTimeout: 30000,
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000,
  },
};

module.exports = config;
