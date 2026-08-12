const Notification = require('../models/Notification');
const ProcessedEvent = require('../models/ProcessedEvent');

/**
 * Handles incoming user.created event with guaranteed idempotency.
 * 
 * @param {Object} eventPayload 
 */
const handleUserCreatedEvent = async (eventPayload) => {
  const { eventId, eventType, data } = eventPayload;

  if (!eventId || !data || !data.userId || !data.email) {
    console.error('[Notification Service] Invalid user.created event structure received:', eventPayload);
    return;
  }

  // Idempotency Check: Attempt to register event in ProcessedEvent collection
  try {
    await ProcessedEvent.create({
      eventId,
      eventType: eventType || 'user.created',
      processedAt: new Date()
    });
  } catch (err) {
    // Code 11000 is Mongoose duplicate key error
    if (err.code === 11000) {
      console.warn(`[Notification Service Idempotency] Duplicate event detected for eventId: ${eventId}. Skipping execution.`);
      return { duplicate: true };
    }
    throw err;
  }

  // Create notification record for the user
  const notificationMessage = `Welcome to our platform, ${data.name}! Your account (${data.email}) was successfully created.`;
  
  const notification = new Notification({
    userId: data.userId,
    email: data.email,
    title: 'Welcome to Platform!',
    message: notificationMessage,
    type: 'WELCOME_EMAIL',
    status: 'SENT',
    eventId
  });

  await notification.save();

  console.log(`[Notification Service] Successfully created notification record for user ${data.email} (Event ID: ${eventId})`);

  return {
    duplicate: false,
    notification
  };
};

/**
 * Get all notification records from MongoDB.
 */
const getAllNotifications = async () => {
  return await Notification.find().sort({ createdAt: -1 });
};

/**
 * Get notifications for a specific user ID.
 */
const getNotificationsByUserId = async (userId) => {
  return await Notification.find({ userId }).sort({ createdAt: -1 });
};

module.exports = {
  handleUserCreatedEvent,
  getAllNotifications,
  getNotificationsByUserId
};
