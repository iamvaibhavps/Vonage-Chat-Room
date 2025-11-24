const { v4: uuidv4 } = require('uuid');
const Conversation = require('../models/Conversation');
const User = require('../models/User');

// Create a new conversation
const createConversation = async (conversationName, createdByUserId, description) => {
  try {
    if (!conversationName || conversationName.trim().length === 0) {
      throw new Error('Conversation name is required');
    }

    const user = await User.findById(createdByUserId);
    if (!user) {
      throw new Error('Creator user not found');
    }

    const conversationId = uuidv4();
    const newConversation = new Conversation({
      conversationId,
      name: conversationName.trim(),
      description: description ? description.trim() : '',
      createdBy: createdByUserId,
      members: [createdByUserId],
    });

    const savedConversation = await newConversation.save();
    await User.findByIdAndUpdate(createdByUserId, {
      $push: { conversations: savedConversation._id },
    });

    return {
      success: true,
      conversation: {
        _id: savedConversation._id,
        conversationId: savedConversation.conversationId,
        name: savedConversation.name,
        members: savedConversation.members,
      },
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
    };
  }
};

// Add user to conversation
const addUserToConversation = async (conversationId, userId) => {
  try {
    if (!conversationId || !userId) {
      throw new Error('Conversation ID and User ID are required');
    }

    const conversation = await Conversation.findById(conversationId);
    if (!conversation) {
      throw new Error('Conversation not found');
    }

    const user = await User.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    // Check if user is already in conversation
    if (conversation.members.includes(userId)) {
      return {
        success: true,
        conversation,
        alreadyMember: true,
      };
    }

    conversation.members.push(userId);
    const updatedConversation = await conversation.save();

    // Add conversation to user's conversation list
    await User.findByIdAndUpdate(userId, {
      $push: { conversations: conversationId },
    });

    return {
      success: true,
      conversation: updatedConversation,
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
    };
  }
};

// Get conversation by ID
const getConversationById = async (conversationId) => {
  try {
    const conversation = await Conversation.findById(conversationId).populate(
      'members',
      'userId displayName isOnline'
    );
    if (!conversation) {
      throw new Error('Conversation not found');
    }
    return {
      success: true,
      conversation,
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
    };
  }
};

// Get all conversations for a user
const getUserConversations = async (userId) => {
  try {
    const conversations = await Conversation.find({
      members: { $in: [userId] },
    }).populate('members', 'userId displayName isOnline');

    return {
      success: true,
      conversations,
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
    };
  }
};

// Remove user from conversation
const removeUserFromConversation = async (conversationId, userId) => {
  try {
    const conversation = await Conversation.findByIdAndUpdate(
      conversationId,
      { $pull: { members: userId } },
      { new: true }
    );

    await User.findByIdAndUpdate(userId, {
      $pull: { conversations: conversationId },
    });

    return {
      success: true,
      conversation,
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
    };
  }
};

module.exports = {
  createConversation,
  addUserToConversation,
  getConversationById,
  getUserConversations,
  removeUserFromConversation,
};
