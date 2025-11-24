import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// User endpoints
export const userAPI = {
  createUser: (displayName) => 
    apiClient.post('/users', { displayName }),
  getUser: (userId) => 
    apiClient.get(`/users/${userId}`),
  getUserByUserId: (userIdString) => 
    apiClient.get(`/users/lookup/${userIdString}`),
};

// Conversation endpoints
export const conversationAPI = {
  createConversation: (conversationName, createdByUserId, description) => 
    apiClient.post('/conversations', {
      conversationName,
      createdByUserId,
      description,
    }),
  getConversation: (conversationId) => 
    apiClient.get(`/conversations/${conversationId}`),
  getUserConversations: (userId) => 
    apiClient.get(`/conversations/user/${userId}`),
  addUserToConversation: (conversationId, userId) => 
    apiClient.post(`/conversations/${conversationId}/members`, { userId }),
  removeUserFromConversation: (conversationId, userId) => 
    apiClient.delete(`/conversations/${conversationId}/members/${userId}`),
};

// Message endpoints
export const messageAPI = {
  sendMessage: (conversationId, userId, senderName, content) => 
    apiClient.post('/messages', {
      conversationId,
      userId,
      senderName,
      content,
    }),
  getMessages: (conversationId, limit = 50) => 
    apiClient.get(`/messages/${conversationId}`, { params: { limit } }),
  deleteMessage: (messageId) => 
    apiClient.delete(`/messages/${messageId}`),
};

// Error handler wrapper
export const handleApiError = (error) => {
  if (error.response) {
    // Server responded with error status
    return {
      success: false,
      error: error.response.data?.error || 'Server error occurred',
      status: error.response.status,
    };
  } else if (error.request) {
    // Request was made but no response received
    return {
      success: false,
      error: 'No response from server. Check backend connection.',
      status: 0,
    };
  } else {
    // Error in request setup
    return {
      success: false,
      error: error.message,
      status: 0,
    };
  }
};
