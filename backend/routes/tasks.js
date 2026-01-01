const express = require('express');
const { body, validationResult } = require('express-validator');
const Task = require('../models/Task');
const auth = require('../middleware/auth');

const router = express.Router();

// All routes are protected
router.use(auth);

// @route   GET /api/tasks
// @desc    Get all tasks for logged user
// @access  Private
router.get('/', async (req, res) => {
  try {
    const tasks = await Task.find({ userId: req.user._id })
      .sort({ deadline: 1 })
      .select('-notificationSent');

    res.json(tasks);
  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/tasks
// @desc    Create new task
// @access  Private
router.post('/', [
  body('judul')
    .trim()
    .notEmpty()
    .withMessage('Judul is required'),
  body('mataKuliah')
    .trim()
    .notEmpty()
    .withMessage('Mata kuliah is required'),
  body('deadline')
    .notEmpty()
    .withMessage('Deadline is required')
    .isISO8601()
    .withMessage('Deadline must be a valid date'),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high'])
    .withMessage('Priority must be low, medium, or high')
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { judul, deskripsi, mataKuliah, deadline, priority, status } = req.body;

    const task = new Task({
      userId: req.user._id,
      judul,
      deskripsi: deskripsi || '',
      mataKuliah,
      deadline,
      priority: priority || 'medium',
      status: status || 'pending'
    });

    await task.save();

    res.status(201).json(task);
  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/tasks/:id
// @desc    Update task
// @access  Private
router.put('/:id', [
  body('judul')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Judul cannot be empty'),
  body('mataKuliah')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Mata kuliah cannot be empty'),
  body('deadline')
    .optional()
    .isISO8601()
    .withMessage('Deadline must be a valid date'),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high'])
    .withMessage('Priority must be low, medium, or high'),
  body('status')
    .optional()
    .isIn(['pending', 'completed'])
    .withMessage('Status must be pending or completed')
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Check ownership
    if (task.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this task' });
    }

    // Update fields
    const { judul, deskripsi, mataKuliah, deadline, priority, status } = req.body;
    
    // Check if deadline is being changed
    const deadlineChanged = deadline !== undefined && 
      new Date(deadline).getTime() !== new Date(task.deadline).getTime();
    
    if (judul !== undefined) task.judul = judul;
    if (deskripsi !== undefined) task.deskripsi = deskripsi;
    if (mataKuliah !== undefined) task.mataKuliah = mataKuliah;
    if (deadline !== undefined) task.deadline = deadline;
    if (priority !== undefined) task.priority = priority;
    if (status !== undefined) task.status = status;

    // Reset notification flags if deadline changed
    if (deadlineChanged) {
      task.notificationSent = {
        day3: false,
        day1: false,
        dayOf: false
      };
    }

    await task.save();

    res.json(task);
  } catch (error) {
    console.error('Update task error:', error);
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid task ID' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/tasks/:id
// @desc    Delete task
// @access  Private
router.delete('/:id', async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Check ownership
    if (task.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this task' });
    }

    await Task.findByIdAndDelete(req.params.id);

    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    console.error('Delete task error:', error);
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid task ID' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
