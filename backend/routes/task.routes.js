const express = require('express');
const taskController = require('../controllers/task.controller');

const router = express.Router();

router.get('/tasks', taskController.getTasks);
router.get('/tasks/today', taskController.getTodayTasks);
router.get('/tasks/history', taskController.getHistoryTasks);
router.get('/tasks/by-date', taskController.getTasksByDate);
router.get('/dashboard', taskController.getDashboard);
router.post('/task', taskController.createTask);
router.put('/task/complete/:id', taskController.completeTask);
router.post('/task/duplicate/:id', taskController.duplicateTask);
router.put('/task/:id', taskController.updateTask);
router.delete('/task/:id', taskController.deleteTask);

module.exports = router;
