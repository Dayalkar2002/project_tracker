require('dotenv').config();

const express = require('express');
const cors = require('cors');
const taskRoutes = require('./routes/task.routes');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');
const { getPool, closePool } = require('./database/connection');
const { initializeDatabase } = require('./database/init');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Daily Work Tracker API is running' });
});

app.use('/api', taskRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

function validateEnv() {
  const password = process.env.DB_PASSWORD || '';
  if (!password || password === 'your_password_here') {
    console.error('\n[CONFIG ERROR] DB_PASSWORD is not set in backend/.env');
    console.error('Update backend/.env with the same password you use in SSMS for user "satish".\n');
    return false;
  }
  return true;
}

function listen(port) {
  return new Promise((resolve, reject) => {
    const server = app.listen(port, () => resolve(server));
    server.on('error', (err) => reject(err));
  });
}

async function startServer() {
  if (!validateEnv()) {
    process.exit(1);
  }

  try {
    await getPool();
    console.log(`Connected to SQL Server (${process.env.DB_NAME || 'testivf'})`);
    const dbInit = await initializeDatabase();
    if (dbInit.created) {
      console.log('DailyTask table created automatically.');
    }
    await listen(PORT);
    console.log(`Server running on http://localhost:${PORT}`);
  } catch (error) {
    console.error('Failed to connect to database:', error.message);

    if (error.message.includes('Login failed')) {
      console.error('\nHint: Check DB_USER and DB_PASSWORD in backend/.env match your SSMS login.\n');
    }

    process.exit(1);
  }
}

async function shutdown() {
  await closePool();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

startServer();
