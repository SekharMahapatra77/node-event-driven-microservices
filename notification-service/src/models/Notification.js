const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      required: [true, 'User ID is required'],
      index: true
    },
    email: {
      type: String,
      required: [true, 'Email is required']
    },
    title: {
      type: String,
      required: true,
      default: 'Welcome to our platform!'
    },
    message: {
      type: String,
      required: true
    },
    type: {
      type: String,
      enum: ['WELCOME_EMAIL', 'SYSTEM_ALERT', 'USER_CREATED'],
      default: 'WELCOME_EMAIL'
    },
    status: {
      type: String,
      enum: ['PENDING', 'SENT', 'FAILED'],
      default: 'SENT'
    },
    eventId: {
      type: String,
      required: true,
      index: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Notification', notificationSchema);
