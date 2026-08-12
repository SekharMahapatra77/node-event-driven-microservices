const express = require('express');
const router = express.Router();
const notificationService = require('../services/notification.service');

/**
 * @route   GET /api/notifications
 * @desc    Fetch all stored notification records
 * @access  Public
 */
router.get('/', async (req, res, next) => {
  try {
    const notifications = await notificationService.getAllNotifications();
    res.status(200).json({
      success: true,
      count: notifications.length,
      data: notifications
    });
  } catch (err) {
    next(err);
  }
});

/**
 * @route   GET /api/notifications/user/:userId
 * @desc    Fetch notification records for a user
 * @access  Public
 */
router.get('/user/:userId', async (req, res, next) => {
  try {
    const notifications = await notificationService.getNotificationsByUserId(req.params.userId);
    res.status(200).json({
      success: true,
      count: notifications.length,
      data: notifications
    });
  } catch (err) {
    next(err);
  }
});

/**
 * @route   GET /api/notifications/health
 * @desc    Health check endpoint
 * @access  Public
 */
router.get('/health', (req, res) => {
  res.status(200).json({
    status: 'UP',
    service: 'notification-service',
    timestamp: new Date().toISOString()
  });
});

module.exports = router;
