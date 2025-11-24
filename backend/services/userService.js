const { v4: uuidv4 } = require('uuid');
const User = require('../models/User');

// Create a new user with unique session
const createUser = async (displayName) => {
  try {
    if (!displayName || displayName.trim().length === 0) {
      throw new Error('Display name is required');
    }

    const userId = uuidv4();
    const sessionToken = uuidv4();

    const newUser = new User({
      userId,
      displayName: displayName.trim(),
      sessionToken,
    });

    const savedUser = await newUser.save();
    return {
      success: true,
      user: {
        _id: savedUser._id,
        userId: savedUser.userId,
        displayName: savedUser.displayName,
        sessionToken: savedUser.sessionToken,
      },
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
    };
  }
};

// Get user by ID
const getUserById = async (userId) => {
  try {
    const user = await User.findById(userId).populate('conversations');
    if (!user) {
      throw new Error('User not found');
    }
    return {
      success: true,
      user,
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
    };
  }
};

// Get user by userId (unique identifier)
const getUserByUserId = async (userId) => {
  try {
    const user = await User.findOne({ userId });
    if (!user) {
      throw new Error('User not found');
    }
    return {
      success: true,
      user,
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
    };
  }
};

// Update user last active
const updateUserLastActive = async (userId) => {
  try {
    const user = await User.findOneAndUpdate(
      { _id: userId },
      { lastActive: new Date(), isOnline: true },
      { new: true }
    );
    return {
      success: true,
      user,
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
    };
  }
};

module.exports = {
  createUser,
  getUserById,
  getUserByUserId,
  updateUserLastActive,
};
