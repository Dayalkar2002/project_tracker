const taskService = require('../services/task.service');

async function getTasks(req, res, next) {
  try {
    const result = await taskService.getTasks(req.query);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

async function getTodayTasks(req, res, next) {
  try {
    const result = await taskService.getTodayTasks();
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

async function getHistoryTasks(req, res, next) {
  try {
    const result = await taskService.getHistoryTasks(req.query);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

async function getDashboard(req, res, next) {
  try {
    const data = await taskService.getDashboardData();
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

async function getTasksByDate(req, res, next) {
  try {
    const { date } = req.query;
    if (!date) {
      return res.status(400).json({ success: false, message: 'Date parameter is required' });
    }
    const result = await taskService.getTasksByDate(date);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

async function createTask(req, res, next) {
  try {
    const task = await taskService.createTask(req.body);
    res.status(201).json({ success: true, data: task, message: 'Task created successfully' });
  } catch (error) {
    next(error);
  }
}

async function updateTask(req, res, next) {
  try {
    const task = await taskService.updateTask(parseInt(req.params.id, 10), req.body);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }
    res.json({ success: true, data: task, message: 'Task updated successfully' });
  } catch (error) {
    next(error);
  }
}

async function deleteTask(req, res, next) {
  try {
    const deleted = await taskService.deleteTask(parseInt(req.params.id, 10));
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }
    res.json({ success: true, message: 'Task deleted successfully' });
  } catch (error) {
    next(error);
  }
}

async function completeTask(req, res, next) {
  try {
    const task = await taskService.completeTask(parseInt(req.params.id, 10));
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }
    res.json({ success: true, data: task, message: 'Task marked as completed' });
  } catch (error) {
    next(error);
  }
}

async function duplicateTask(req, res, next) {
  try {
    const task = await taskService.duplicateTask(parseInt(req.params.id, 10));
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }
    res.status(201).json({ success: true, data: task, message: 'Task duplicated successfully' });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getTasks,
  getTodayTasks,
  getHistoryTasks,
  getDashboard,
  getTasksByDate,
  createTask,
  updateTask,
  deleteTask,
  completeTask,
  duplicateTask,
};
