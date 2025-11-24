const Message = require('../models/Message');
const Conversation = require('../models/Conversation');
const User = require('../models/User');

// Save message to database
const saveMessage = async (conversationId, userId, senderName, content) => {
  try {
    if (!content || content.trim().length === 0) {
      throw new Error('Message content cannot be empty');
    }

    const conversation = await Conversation.findById(conversationId);
    if (!conversation) {
      throw new Error('Conversation not found');
    }

    const newMessage = new Message({
      conversationId,
      userId,
      senderName,
      content: content.trim(),
      isDelivered: true,
    });

    const savedMessage = await newMessage.save();
    return {
      success: true,
      message: savedMessage,
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
    };
  }
};

// Get messages for a conversation
const getConversationMessages = async (conversationId, limit = 50) => {
  try {
    const conversation = await Conversation.findById(conversationId);
    if (!conversation) {
      throw new Error('Conversation not found');
    }

    const messages = await Message.find({ conversationId })
      .populate('userId', 'displayName userId')
      .sort({ createdAt: -1 })
      .limit(limit)
      .exec();

    return {
      success: true,
      messages: messages.reverse(),
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
    };
  }
};

// Delete message
const deleteMessage = async (messageId) => {
  try {
    const message = await Message.findByIdAndDelete(messageId);
    if (!message) {
      throw new Error('Message not found');
    }
    return {
      success: true,
      message,
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
    };
  }
};

module.exports = {
  saveMessage,
  getConversationMessages,
  deleteMessage,
};
