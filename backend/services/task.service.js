const { sql, getPool } = require('../database/connection');

const VALID_CATEGORIES = [
  'Development', 'Bug Fix', 'Meeting', 'Learning',
  'Testing', 'Research', 'Deployment', 'Client Work',
];
const VALID_PRIORITIES = ['High', 'Medium', 'Low'];

function mapTask(row) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const targetDate = row.TargetDate ? new Date(row.TargetDate) : null;
  let displayStatus = row.Status ? 'Completed' : 'Pending';

  if (!row.Status && targetDate) {
    const target = new Date(targetDate);
    target.setHours(0, 0, 0, 0);
    if (target < today) {
      displayStatus = 'Overdue';
    }
  }

  return {
    taskId: row.TaskID,
    taskName: row.TaskName,
    description: row.Description,
    category: row.Category,
    priority: row.Priority,
    remarks: row.Remarks,
    status: !!row.Status,
    displayStatus,
    targetDate: row.TargetDate ? formatDate(row.TargetDate) : null,
    createdDate: row.CreatedDate,
    completedDate: row.CompletedDate,
    updatedDate: row.UpdatedDate,
  };
}

function formatDate(date) {
  const d = new Date(date);
  return d.toISOString().split('T')[0];
}

function buildWhereClause(filters) {
  const conditions = [];
  const params = {};

  if (filters.search) {
    conditions.push(`(TaskName LIKE @search OR Description LIKE @search OR Remarks LIKE @search OR Category LIKE @search)`);
    params.search = `%${filters.search}%`;
  }
  if (filters.status !== undefined && filters.status !== '' && filters.status !== 'all') {
    if (filters.status === 'completed') {
      conditions.push('Status = 1');
    } else if (filters.status === 'pending') {
      conditions.push('Status = 0');
    } else if (filters.status === 'overdue') {
      conditions.push('Status = 0 AND TargetDate < CAST(GETDATE() AS DATE)');
    }
  }
  if (filters.priority) {
    conditions.push('Priority = @priority');
    params.priority = filters.priority;
  }
  if (filters.category) {
    conditions.push('Category = @category');
    params.category = filters.category;
  }
  if (filters.dateFrom) {
    conditions.push('TargetDate >= @dateFrom');
    params.dateFrom = filters.dateFrom;
  }
  if (filters.dateTo) {
    conditions.push('TargetDate <= @dateTo');
    params.dateTo = filters.dateTo;
  }
  if (filters.dateFilter === 'today') {
    conditions.push('TargetDate = CAST(GETDATE() AS DATE)');
  } else if (filters.dateFilter === 'yesterday') {
    conditions.push('TargetDate = DATEADD(DAY, -1, CAST(GETDATE() AS DATE))');
  } else if (filters.dateFilter === 'thisWeek') {
    conditions.push('TargetDate >= DATEADD(DAY, 1 - DATEPART(WEEKDAY, GETDATE()), CAST(GETDATE() AS DATE))');
    conditions.push('TargetDate <= DATEADD(DAY, 7 - DATEPART(WEEKDAY, GETDATE()), CAST(GETDATE() AS DATE))');
  } else if (filters.dateFilter === 'thisMonth') {
    conditions.push('MONTH(TargetDate) = MONTH(GETDATE()) AND YEAR(TargetDate) = YEAR(GETDATE())');
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  return { where, params };
}

function applyParams(request, params) {
  Object.entries(params).forEach(([key, value]) => {
    request.input(key, value);
  });
}

async function getTasks(filters = {}) {
  const pool = await getPool();
  const { where, params } = buildWhereClause(filters);
  const sortBy = ['TaskName', 'Category', 'Priority', 'TargetDate', 'CreatedDate', 'Status'].includes(filters.sortBy)
    ? filters.sortBy : 'CreatedDate';
  const sortOrder = filters.sortOrder === 'asc' ? 'ASC' : 'DESC';
  const page = parseInt(filters.page, 10) || 1;
  const pageSize = parseInt(filters.pageSize, 10) || 50;
  const offset = (page - 1) * pageSize;

  const countRequest = pool.request();
  applyParams(countRequest, params);
  const countResult = await countRequest.query(`SELECT COUNT(*) AS total FROM DailyTask ${where}`);

  const dataRequest = pool.request();
  applyParams(dataRequest, params);
  dataRequest.input('offset', sql.Int, offset);
  dataRequest.input('pageSize', sql.Int, pageSize);

  const result = await dataRequest.query(`
    SELECT * FROM DailyTask ${where}
    ORDER BY ${sortBy} ${sortOrder}
    OFFSET @offset ROWS FETCH NEXT @pageSize ROWS ONLY
  `);

  return {
    tasks: result.recordset.map(mapTask),
    total: countResult.recordset[0].total,
    page,
    pageSize,
    totalPages: Math.ceil(countResult.recordset[0].total / pageSize),
  };
}

async function getTodayTasks() {
  return getTasks({ dateFilter: 'today', pageSize: 1000 });
}

async function getHistoryTasks(filters = {}) {
  const pool = await getPool();
  const { where, params } = buildWhereClause(filters);
  const fullWhere = where
    ? `${where} AND TargetDate < CAST(GETDATE() AS DATE)`
    : 'WHERE TargetDate < CAST(GETDATE() AS DATE)';

  const sortBy = ['TaskName', 'Category', 'Priority', 'TargetDate', 'CreatedDate', 'Status'].includes(filters.sortBy)
    ? filters.sortBy : 'TargetDate';
  const sortOrder = filters.sortOrder === 'asc' ? 'ASC' : 'DESC';
  const page = parseInt(filters.page, 10) || 1;
  const pageSize = parseInt(filters.pageSize, 10) || 50;
  const offset = (page - 1) * pageSize;

  const countRequest = pool.request();
  applyParams(countRequest, params);
  const countResult = await countRequest.query(`SELECT COUNT(*) AS total FROM DailyTask ${fullWhere}`);

  const dataRequest = pool.request();
  applyParams(dataRequest, params);
  dataRequest.input('offset', sql.Int, offset);
  dataRequest.input('pageSize', sql.Int, pageSize);

  const result = await dataRequest.query(`
    SELECT * FROM DailyTask ${fullWhere}
    ORDER BY ${sortBy} ${sortOrder}
    OFFSET @offset ROWS FETCH NEXT @pageSize ROWS ONLY
  `);

  return {
    tasks: result.recordset.map(mapTask),
    total: countResult.recordset[0].total,
    page,
    pageSize,
    totalPages: Math.ceil(countResult.recordset[0].total / pageSize),
  };
}

async function getTaskById(id) {
  const pool = await getPool();
  const result = await pool.request()
    .input('id', sql.Int, id)
    .query('SELECT * FROM DailyTask WHERE TaskID = @id');

  if (!result.recordset.length) return null;
  return mapTask(result.recordset[0]);
}

async function createTask(data) {
  validateTaskData(data);
  const pool = await getPool();
  const now = new Date();
  const status = data.status ? 1 : 0;
  const completedDate = status ? now : null;

  const result = await pool.request()
    .input('taskName', sql.NVarChar(300), data.taskName.trim())
    .input('description', sql.NVarChar(sql.MAX), data.description || null)
    .input('category', sql.NVarChar(100), data.category)
    .input('priority', sql.NVarChar(50), data.priority)
    .input('remarks', sql.NVarChar(sql.MAX), data.remarks || null)
    .input('status', sql.Bit, status)
    .input('targetDate', sql.Date, data.targetDate)
    .input('completedDate', sql.DateTime, completedDate)
    .query(`
      INSERT INTO DailyTask (TaskName, Description, Category, Priority, Remarks, Status, TargetDate, CreatedDate, CompletedDate, UpdatedDate)
      OUTPUT INSERTED.*
      VALUES (@taskName, @description, @category, @priority, @remarks, @status, @targetDate, GETDATE(), @completedDate, GETDATE())
    `);

  return mapTask(result.recordset[0]);
}

async function updateTask(id, data) {
  const existing = await getTaskById(id);
  if (!existing) return null;

  validateTaskData(data, true);
  const pool = await getPool();
  const status = data.status !== undefined ? (data.status ? 1 : 0) : (existing.status ? 1 : 0);
  let completedDate = existing.completedDate;

  if (data.status !== undefined) {
    completedDate = data.status ? new Date() : null;
  }

  const result = await pool.request()
    .input('id', sql.Int, id)
    .input('taskName', sql.NVarChar(300), data.taskName.trim())
    .input('description', sql.NVarChar(sql.MAX), data.description || null)
    .input('category', sql.NVarChar(100), data.category)
    .input('priority', sql.NVarChar(50), data.priority)
    .input('remarks', sql.NVarChar(sql.MAX), data.remarks || null)
    .input('status', sql.Bit, status)
    .input('targetDate', sql.Date, data.targetDate)
    .input('completedDate', sql.DateTime, completedDate)
    .query(`
      UPDATE DailyTask SET
        TaskName = @taskName, Description = @description, Category = @category,
        Priority = @priority, Remarks = @remarks, Status = @status,
        TargetDate = @targetDate, CompletedDate = @completedDate, UpdatedDate = GETDATE()
      OUTPUT INSERTED.*
      WHERE TaskID = @id
    `);

  return mapTask(result.recordset[0]);
}

async function deleteTask(id) {
  const pool = await getPool();
  const result = await pool.request()
    .input('id', sql.Int, id)
    .query('DELETE FROM DailyTask OUTPUT DELETED.TaskID WHERE TaskID = @id');

  return result.recordset.length > 0;
}

async function completeTask(id) {
  const existing = await getTaskById(id);
  if (!existing) return null;

  const pool = await getPool();
  const result = await pool.request()
    .input('id', sql.Int, id)
    .query(`
      UPDATE DailyTask SET Status = 1, CompletedDate = GETDATE(), UpdatedDate = GETDATE()
      OUTPUT INSERTED.*
      WHERE TaskID = @id
    `);

  return mapTask(result.recordset[0]);
}

async function duplicateTask(id) {
  const existing = await getTaskById(id);
  if (!existing) return null;

  return createTask({
    taskName: `${existing.taskName} (Copy)`,
    description: existing.description,
    category: existing.category,
    priority: existing.priority,
    remarks: existing.remarks,
    status: false,
    targetDate: formatDate(new Date()),
  });
}

async function getDashboardData() {
  const pool = await getPool();

  const todayResult = await pool.request().query(`
    SELECT
      COUNT(*) AS totalTasks,
      SUM(CASE WHEN Status = 1 THEN 1 ELSE 0 END) AS completed,
      SUM(CASE WHEN Status = 0 THEN 1 ELSE 0 END) AS pending
    FROM DailyTask
    WHERE TargetDate = CAST(GETDATE() AS DATE)
  `);

  const today = todayResult.recordset[0];
  const totalTasks = today.totalTasks || 0;
  const completed = today.completed || 0;
  const pending = today.pending || 0;
  const completionPercentage = totalTasks > 0 ? Math.round((completed / totalTasks) * 100) : 0;

  const categoryResult = await pool.request().query(`
    SELECT Category, COUNT(*) AS count
    FROM DailyTask
    WHERE TargetDate = CAST(GETDATE() AS DATE)
    GROUP BY Category
    ORDER BY count DESC
  `);

  const productivityResult = await pool.request().query(`
    SELECT
      CAST(TargetDate AS DATE) AS date,
      COUNT(*) AS total,
      SUM(CASE WHEN Status = 1 THEN 1 ELSE 0 END) AS completed
    FROM DailyTask
    WHERE TargetDate >= DATEADD(DAY, -30, CAST(GETDATE() AS DATE))
    GROUP BY CAST(TargetDate AS DATE)
    ORDER BY date ASC
  `);

  const streakData = await calculateStreaks(pool);
  const avgCompletion = await calculateAverageCompletion(pool);

  const calendarResult = await pool.request().query(`
    SELECT CAST(TargetDate AS DATE) AS date, COUNT(*) AS taskCount
    FROM DailyTask
    WHERE TargetDate >= DATEADD(MONTH, -1, CAST(GETDATE() AS DATE))
      AND TargetDate <= DATEADD(MONTH, 1, CAST(GETDATE() AS DATE))
    GROUP BY CAST(TargetDate AS DATE)
  `);

  return {
    todayTotal: totalTasks,
    completed,
    pending,
    completionPercentage,
    currentStreak: streakData.currentStreak,
    longestStreak: streakData.longestStreak,
    averageCompletion: avgCompletion,
    categoryBreakdown: categoryResult.recordset.map(r => ({
      category: r.Category,
      count: r.count,
    })),
    dailyProductivity: productivityResult.recordset.map(r => ({
      date: formatDate(r.date),
      total: r.total,
      completed: r.completed,
      percentage: r.total > 0 ? Math.round((r.completed / r.total) * 100) : 0,
    })),
    calendarData: calendarResult.recordset.map(r => ({
      date: formatDate(r.date),
      taskCount: r.taskCount,
    })),
  };
}

async function calculateStreaks(pool) {
  const result = await pool.request().query(`
    SELECT CAST(TargetDate AS DATE) AS date,
      COUNT(*) AS total,
      SUM(CASE WHEN Status = 1 THEN 1 ELSE 0 END) AS completed
    FROM DailyTask
    GROUP BY CAST(TargetDate AS DATE)
    ORDER BY date DESC
  `);

  const days = result.recordset;
  let currentStreak = 0;
  let longestStreak = 0;
  let tempStreak = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = 0; i < days.length; i++) {
    const dayDate = new Date(days[i].date);
    dayDate.setHours(0, 0, 0, 0);
    const allCompleted = days[i].total > 0 && days[i].completed === days[i].total;

    if (allCompleted) {
      tempStreak++;
      if (i === 0 || (i > 0 && isConsecutiveDay(new Date(days[i - 1].date), dayDate))) {
        if (i === 0 && (dayDate.getTime() === today.getTime() ||
            dayDate.getTime() === today.getTime() - 86400000)) {
          currentStreak = tempStreak;
        } else if (currentStreak === 0 && tempStreak > 0 && i === 0) {
          currentStreak = tempStreak;
        }
      }
      longestStreak = Math.max(longestStreak, tempStreak);
    } else {
      if (i === 0) currentStreak = 0;
      tempStreak = 0;
    }
  }

  // Recalculate current streak from today backwards
  currentStreak = 0;
  let checkDate = new Date(today);
  const dayMap = new Map(days.map(d => [formatDate(d.date), d]));

  while (true) {
    const key = formatDate(checkDate);
    const day = dayMap.get(key);
    if (day && day.total > 0 && day.completed === day.total) {
      currentStreak++;
      checkDate.setDate(checkDate.getDate() - 1);
    } else if (day && day.total > 0) {
      break;
    } else if (!day && currentStreak === 0) {
      checkDate.setDate(checkDate.getDate() - 1);
      if (today.getTime() - checkDate.getTime() > 365 * 86400000) break;
    } else {
      break;
    }
  }

  // Recalculate longest streak
  longestStreak = 0;
  tempStreak = 0;
  const sortedDays = [...days].sort((a, b) => new Date(a.date) - new Date(b.date));
  for (let i = 0; i < sortedDays.length; i++) {
    const allCompleted = sortedDays[i].total > 0 && sortedDays[i].completed === sortedDays[i].total;
    if (allCompleted) {
      if (i > 0 && isConsecutiveDay(new Date(sortedDays[i - 1].date), new Date(sortedDays[i].date))) {
        tempStreak++;
      } else {
        tempStreak = 1;
      }
      longestStreak = Math.max(longestStreak, tempStreak);
    } else {
      tempStreak = 0;
    }
  }

  return { currentStreak, longestStreak };
}

function isConsecutiveDay(date1, date2) {
  const diff = Math.abs(date1 - date2);
  return diff === 86400000;
}

async function calculateAverageCompletion(pool) {
  const result = await pool.request().query(`
    SELECT
      CAST(TargetDate AS DATE) AS date,
      COUNT(*) AS total,
      SUM(CASE WHEN Status = 1 THEN 1 ELSE 0 END) AS completed
    FROM DailyTask
    WHERE TargetDate >= DATEADD(DAY, -30, CAST(GETDATE() AS DATE))
    GROUP BY CAST(TargetDate AS DATE)
  `);

  if (!result.recordset.length) return 0;

  const percentages = result.recordset
    .filter(d => d.total > 0)
    .map(d => (d.completed / d.total) * 100);

  if (!percentages.length) return 0;
  return Math.round(percentages.reduce((a, b) => a + b, 0) / percentages.length);
}

async function getTasksByDate(date) {
  return getTasks({ dateFrom: date, dateTo: date, pageSize: 1000 });
}

function validateTaskData(data, isUpdate = false) {
  const errors = [];

  if (!data.taskName || !data.taskName.trim()) {
    errors.push('Task name is required');
  } else if (data.taskName.length > 300) {
    errors.push('Task name must not exceed 300 characters');
  }

  if (!data.category) {
    errors.push('Category is required');
  } else if (!VALID_CATEGORIES.includes(data.category)) {
    errors.push('Invalid category');
  }

  if (!data.priority) {
    errors.push('Priority is required');
  } else if (!VALID_PRIORITIES.includes(data.priority)) {
    errors.push('Invalid priority');
  }

  if (!data.targetDate) {
    errors.push('Target date is required');
  }

  if (data.description && data.description.length > 5000) {
    errors.push('Description must not exceed 5000 characters');
  }

  if (data.remarks && data.remarks.length > 5000) {
    errors.push('Remarks must not exceed 5000 characters');
  }

  if (errors.length) {
    const error = new Error(errors.join('. '));
    error.statusCode = 400;
    throw error;
  }
}

module.exports = {
  getTasks,
  getTodayTasks,
  getHistoryTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  completeTask,
  duplicateTask,
  getDashboardData,
  getTasksByDate,
  VALID_CATEGORIES,
  VALID_PRIORITIES,
};
