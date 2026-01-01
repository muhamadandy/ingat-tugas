const cron = require('node-cron');
const Task = require('../models/Task');
const User = require('../models/User');
const { sendDeadlineReminder } = require('../utils/emailService');

/**
 * Check all pending tasks and send deadline reminder emails
 * Runs daily to check for tasks approaching their deadlines
 */
const checkDeadlines = async () => {
  try {
    console.log('🔍 Starting deadline check at', new Date().toISOString());
    
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Set to start of day
    
    // Find all pending tasks with deadline >= today, populate user info
    const tasks = await Task.find({
      status: 'pending',
      deadline: { $gte: today }
    }).populate('userId', 'nama email isEmailVerified notificationPreferences');

    console.log(`📋 Found ${tasks.length} pending tasks to check`);

    let notificationsSent = 0;
    let errors = 0;

    for (const task of tasks) {
      try {
        // Skip if task has no user (shouldn't happen, but safety check)
        if (!task.userId) {
          console.warn(`⚠️ Task ${task._id} has no user, skipping`);
          continue;
        }

        const user = task.userId;

        // Check if user email is verified
        if (!user.isEmailVerified) {
          console.log(`⏭️ Skipping task ${task._id} - user email not verified`);
          continue;
        }

        // Check if notifications are enabled for user
        if (!user.notificationPreferences?.enabled) {
          console.log(`⏭️ Skipping task ${task._id} - notifications disabled for user`);
          continue;
        }

        // Calculate days until deadline
        const deadlineDate = new Date(task.deadline);
        deadlineDate.setHours(0, 0, 0, 0);
        
        const daysUntilDeadline = Math.ceil((deadlineDate - today) / (1000 * 60 * 60 * 24));

        // Check if daysUntilDeadline is in user's reminderDays preference
        const reminderDays = user.notificationPreferences?.reminderDays || [3, 1, 0];
        
        if (!reminderDays.includes(daysUntilDeadline)) {
          console.log(`⏭️ Skipping task ${task._id} - ${daysUntilDeadline} days not in reminder preferences`);
          continue;
        }

        // Check which notification to send based on days until deadline
        // Only send notifications for 3, 1, and 0 days (tracked in Task schema)
        // Note: Other days (5, 7) in reminderDays won't trigger notifications
        // as they are not tracked in the notificationSent flags
        let shouldSend = false;
        let notificationFlag = null;

        if (daysUntilDeadline === 3 && !task.notificationSent?.day3) {
          shouldSend = true;
          notificationFlag = 'day3';
        } else if (daysUntilDeadline === 1 && !task.notificationSent?.day1) {
          shouldSend = true;
          notificationFlag = 'day1';
        } else if (daysUntilDeadline === 0 && !task.notificationSent?.dayOf) {
          shouldSend = true;
          notificationFlag = 'dayOf';
        }

        if (shouldSend) {
          // Send email notification
          await sendDeadlineReminder(
            user.email,
            user.nama,
            task,
            daysUntilDeadline
          );

          // Update notification flag
          if (!task.notificationSent) {
            task.notificationSent = { day3: false, day1: false, dayOf: false };
          }
          task.notificationSent[notificationFlag] = true;
          await task.save();

          console.log(`✅ Sent ${notificationFlag} notification for task "${task.judul}" to ${user.email} (${daysUntilDeadline} days until deadline)`);
          notificationsSent++;
        } else {
          console.log(`⏭️ Task ${task._id} - notification already sent for ${daysUntilDeadline} days`);
        }
      } catch (error) {
        console.error(`❌ Error processing task ${task._id}:`, error.message);
        errors++;
        // Continue with next task even if this one fails
      }
    }

    console.log(`📊 Deadline check completed: ${notificationsSent} notifications sent, ${errors} errors`);
    return { notificationsSent, errors, totalChecked: tasks.length };
  } catch (error) {
    console.error('❌ Fatal error in checkDeadlines:', error);
    throw error;
  }
};

/**
 * Start the notification scheduler
 * Runs daily at 7 AM
 */
const startNotificationScheduler = () => {
  // Schedule to run daily at 7 AM
  // For testing: use '*/2 * * * *' to run every 2 minutes
  // For production: use '0 7 * * *' to run at 7 AM daily
  const cronExpression = process.env.NODE_ENV === 'development' && process.env.TEST_CRON === 'true'
    ? '*/2 * * * *' // Every 2 minutes for testing
    : '0 7 * * *'; // Daily at 7 AM

  console.log(`⏰ Scheduling notification job with expression: ${cronExpression}`);
  
  cron.schedule(cronExpression, async () => {
    console.log('⏰ Cron job triggered at', new Date().toISOString());
    try {
      await checkDeadlines();
    } catch (error) {
      console.error('❌ Error in scheduled notification job:', error);
      // Don't throw - allow cron to continue running
    }
  });

  // Run once immediately on startup if in test mode
  if (process.env.NODE_ENV === 'development' && process.env.TEST_CRON === 'true') {
    console.log('🧪 Test mode: Running checkDeadlines immediately');
    checkDeadlines().catch(err => {
      console.error('❌ Error in initial test run:', err);
    });
  }
};

module.exports = {
  checkDeadlines,
  startNotificationScheduler
};

