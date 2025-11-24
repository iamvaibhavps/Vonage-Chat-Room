const express = require('express');
const router = express.Router();
const userService = require('../services/userService');

// POST /api/users - Create a new user
router.post('/', async (req, res) => {
  try {
    const { displayName } = req.body;

    if (!displayName) {
      return res.status(400).json({
        success: false,
        error: 'Display name is required',
      });
    }

    const result = await userService.createUser(displayName);

    if (!result.success) {
      return res.status(400).json(result);
    }

    return res.status(201).json(result);
  } catch (error) {
    console.error('Error creating user:', error.message);
    return res.status(500).json({
      success: false,
      error: 'Failed to create user',
    });
  }
});

// GET /api/users/:userId - Get user details
router.get('/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    const result = await userService.getUserById(userId);

    if (!result.success) {
      return res.status(404).json(result);
    }

    return res.status(200).json(result);
  } catch (error) {
    console.error('Error fetching user:', error.message);
    return res.status(500).json({
      success: false,
      error: 'Failed to fetch user',
    });
  }
});

// GET /api/users/lookup/:userIdString - Get user by userId string
router.get('/lookup/:userIdString', async (req, res) => {
  try {
    const { userIdString } = req.params;

    const result = await userService.getUserByUserId(userIdString);

    if (!result.success) {
      return res.status(404).json(result);
    }

    return res.status(200).json(result);
  } catch (error) {
    console.error('Error fetching user:', error.message);
    return res.status(500).json({
      success: false,
      error: 'Failed to fetch user',
    });
  }
});

module.exports = router;
