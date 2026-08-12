const jwt = require('jsonwebtoken');
const User = require('../models/User');
const config = require('../config/env');
const { publishUserCreated } = require('../events/userCreatedPublisher');

/**
 * Generate JWT authentication token for a user.
 */
const generateToken = (user) => {
  return jwt.sign(
    {
      id: user.id || user._id,
      email: user.email,
      name: user.name
    },
    config.jwtSecret,
    { expiresIn: '24h' }
  );
};

/**
 * Register a new user, save to MongoDB, and publish user.created event.
 */
const registerUser = async (userData) => {
  const existingUser = await User.findOne({ email: userData.email });
  if (existingUser) {
    const error = new Error('Email is already registered');
    error.statusCode = 409;
    throw error;
  }

  const user = new User({
    name: userData.name,
    email: userData.email,
    password: userData.password
  });

  await user.save();
  const serializedUser = user.toJSON();

  // Asynchronously publish user.created event
  try {
    await publishUserCreated(serializedUser);
  } catch (eventError) {
    console.error(`[User Service] Warning: Failed to publish user.created event for user ${serializedUser.id}:`, eventError.message);
  }

  const token = generateToken(serializedUser);

  return {
    user: serializedUser,
    token
  };
};

/**
 * Authenticate user credentials and generate token.
 */
const loginUser = async (email, password) => {
  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    const error = new Error('Invalid email or password');
    error.statusCode = 401;
    throw error;
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    const error = new Error('Invalid email or password');
    error.statusCode = 401;
    throw error;
  }

  const serializedUser = user.toJSON();
  const token = generateToken(serializedUser);

  return {
    user: serializedUser,
    token
  };
};

/**
 * Get user details by ID.
 */
const getUserById = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 404;
    throw error;
  }
  return user.toJSON();
};

module.exports = {
  registerUser,
  loginUser,
  getUserById
};
