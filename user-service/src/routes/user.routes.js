const express = require('express');
const router = express.Router();
const userService = require('../services/user.service');
const { validateRegister, validateLogin } = require('../middleware/validate');

/**
 * @route   POST /api/users/register
 * @desc    Register a new user
 * @access  Public
 */
router.post('/register', validateRegister, async (req, res, next) => {
  try {
    const result = await userService.registerUser(req.body);
    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: result
    });
  } catch (err) {
    next(err);
  }
});

/**
 * @route   POST /api/users/login
 * @desc    Authenticate user & get token
 * @access  Public
 */
router.post('/login', validateLogin, async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const result = await userService.loginUser(email, password);
    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: result
    });
  } catch (err) {
    next(err);
  }
});

/**
 * @route   GET /api/users/me
 * @desc    Get user profile (x-user-id passed by gateway auth middleware or auth header)
 * @access  Protected
 */
router.get('/me', async (req, res, next) => {
  try {
    const userId = req.headers['x-user-id'];
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: User ID missing from request headers'
      });
    }
    const user = await userService.getUserById(userId);
    res.status(200).json({
      success: true,
      data: user
    });
  } catch (err) {
    next(err);
  }
});

/**
 * @route   GET /api/users/health
 * @desc    Service health check endpoint
 * @access  Public
 */
router.get('/health', (req, res) => {
  res.status(200).json({
    status: 'UP',
    service: 'user-service',
    timestamp: new Date().toISOString()
  });
});

module.exports = router;
