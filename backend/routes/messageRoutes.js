const express = require('express');
const router = express.Router();
const messageService = require('../services/messageService');

// POST /api/messages - Save a new message
router.post('/', async (req, res) => {
  try {
    const { conversationId, userId, senderName, content } = req.body;

    if (!conversationId || !userId || !senderName || !content) {
      return res.status(400).json({
        success: false,
        error: 'Conversation ID, user ID, sender name, and content are required',
      });
    }

    const result = await messageService.saveMessage(
      conversationId,
      userId,
      senderName,
      content
    );

    if (!result.success) {
      return res.status(400).json(result);
    }

    return res.status(201).json(result);
  } catch (error) {
    console.error('Error saving message:', error.message);
    return res.status(500).json({
      success: false,
      error: 'Failed to save message',
    });
  }
});

// GET /api/messages/:conversationId - Get messages for a conversation
router.get('/:conversationId', async (req, res) => {
  try {
    const { conversationId } = req.params;
    const limit = req.query.limit ? parseInt(req.query.limit) : 50;

    if (limit > 200 || limit < 1) {
      return res.status(400).json({
        success: false,
        error: 'Limit must be between 1 and 200',
      });
    }

    const result = await messageService.getConversationMessages(
      conversationId,
      limit
    );

    if (!result.success) {
      return res.status(400).json(result);
    }

    return res.status(200).json(result);
  } catch (error) {
    console.error('Error fetching messages:', error.message);
    return res.status(500).json({
      success: false,
      error: 'Failed to fetch messages',
    });
  }
});

// DELETE /api/messages/:messageId - Delete a message
router.delete('/:messageId', async (req, res) => {
  try {
    const { messageId } = req.params;

    const result = await messageService.deleteMessage(messageId);

    if (!result.success) {
      return res.status(404).json(result);
    }

    return res.status(200).json(result);
  } catch (error) {
    console.error('Error deleting message:', error.message);
    return res.status(500).json({
      success: false,
      error: 'Failed to delete message',
    });
  }
});

module.exports = router;
