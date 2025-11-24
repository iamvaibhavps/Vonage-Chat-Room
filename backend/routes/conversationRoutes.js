const express = require('express');
const router = express.Router();
const conversationService = require('../services/conversationService');

// POST /api/conversations - Create a new conversation
router.post('/', async (req, res) => {
  try {
    const { conversationName, createdByUserId, description } = req.body;

    if (!conversationName || !createdByUserId) {
      return res.status(400).json({
        success: false,
        error: 'Conversation name and creator user ID are required',
      });
    }

    const result = await conversationService.createConversation(
      conversationName,
      createdByUserId,
      description
    );

    if (!result.success) {
      return res.status(400).json(result);
    }

    return res.status(201).json(result);
  } catch (error) {
    console.error('Error creating conversation:', error.message);
    return res.status(500).json({
      success: false,
      error: 'Failed to create conversation',
    });
  }
});

// GET /api/conversations/:conversationId - Get conversation details
router.get('/:conversationId', async (req, res) => {
  try {
    const { conversationId } = req.params;

    const result = await conversationService.getConversationById(conversationId);

    if (!result.success) {
      return res.status(404).json(result);
    }

    return res.status(200).json(result);
  } catch (error) {
    console.error('Error fetching conversation:', error.message);
    return res.status(500).json({
      success: false,
      error: 'Failed to fetch conversation',
    });
  }
});

// GET /api/conversations/user/:userId - Get all conversations for a user
router.get('/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    const result = await conversationService.getUserConversations(userId);

    if (!result.success) {
      return res.status(400).json(result);
    }

    return res.status(200).json(result);
  } catch (error) {
    console.error('Error fetching user conversations:', error.message);
    return res.status(500).json({
      success: false,
      error: 'Failed to fetch conversations',
    });
  }
});

// POST /api/conversations/:conversationId/members - Add user to conversation
router.post('/:conversationId/members', async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({
        success: false,
        error: 'User ID is required',
      });
    }

    const result = await conversationService.addUserToConversation(
      conversationId,
      userId
    );

    if (!result.success) {
      return res.status(400).json(result);
    }

    return res.status(200).json(result);
  } catch (error) {
    console.error('Error adding user to conversation:', error.message);
    return res.status(500).json({
      success: false,
      error: 'Failed to add user to conversation',
    });
  }
});

// DELETE /api/conversations/:conversationId/members/:userId - Remove user from conversation
router.delete('/:conversationId/members/:userId', async (req, res) => {
  try {
    const { conversationId, userId } = req.params;

    const result = await conversationService.removeUserFromConversation(
      conversationId,
      userId
    );

    if (!result.success) {
      return res.status(400).json(result);
    }

    return res.status(200).json(result);
  } catch (error) {
    console.error('Error removing user from conversation:', error.message);
    return res.status(500).json({
      success: false,
      error: 'Failed to remove user from conversation',
    });
  }
});

module.exports = router;
