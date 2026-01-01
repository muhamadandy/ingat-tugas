const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const auth = require('../middleware/auth');
const { checkDeadlines } = require('../jobs/notificationJob');

const router = express.Router();

// All routes are protected
router.use(auth);

// @route   GET /api/notifications/preferences
// @desc    Get user notification preferences
// @access  Private
router.get('/preferences', async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('notificationPreferences');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user.notificationPreferences || { enabled: true, reminderDays: [3, 1, 0] });
  } catch (error) {
    console.error('Get notification preferences error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/notifications/preferences
// @desc    Update user notification preferences
// @access  Private
router.put('/preferences', [
  body('enabled')
    .optional()
    .isBoolean()
    .withMessage('Enabled must be a boolean'),
  body('reminderDays')
    .optional()
    .isArray()
    .withMessage('ReminderDays must be an array')
    .custom((value) => {
      if (!Array.isArray(value)) return false;
      // Check if all values are numbers between 0 and 7
      return value.every(day => Number.isInteger(day) && day >= 0 && day <= 7);
    })
    .withMessage('ReminderDays must be an array of numbers between 0 and 7')
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const user = await User.findById(req.user._id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Update notification preferences
    if (req.body.enabled !== undefined) {
      if (!user.notificationPreferences) {
        user.notificationPreferences = { enabled: true, reminderDays: [3, 1, 0] };
      }
      user.notificationPreferences.enabled = req.body.enabled;
    }

    if (req.body.reminderDays !== undefined) {
      if (!user.notificationPreferences) {
        user.notificationPreferences = { enabled: true, reminderDays: [3, 1, 0] };
      }
      // Remove duplicates and sort
      user.notificationPreferences.reminderDays = [...new Set(req.body.reminderDays)].sort((a, b) => b - a);
    }

    await user.save();

    res.json({
      message: 'Notification preferences updated successfully',
      preferences: user.notificationPreferences
    });
  } catch (error) {
    console.error('Update notification preferences error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/notifications/test-notification
// @desc    Manually trigger checkDeadlines for testing
// @access  Private
router.post('/test-notification', async (req, res) => {
  try {
    console.log('🧪 Manual test notification triggered by user:', req.user._id);
    
    const result = await checkDeadlines();
    
    res.json({
      message: 'Test notification check completed',
      notificationsSent: result.notificationsSent,
      errors: result.errors,
      totalChecked: result.totalChecked
    });
  } catch (error) {
    console.error('Test notification error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;

