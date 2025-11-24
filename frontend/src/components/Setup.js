import React, { useState, useEffect } from 'react';
import {
  userAPI,
  conversationAPI,
  handleApiError,
} from '../api/client';
import { useAuthStore, useChatStore } from '../store/store';
import './Setup.css';

const Setup = ({ onSetupComplete }) => {
  const [step, setStep] = useState('createUser'); // createUser, createConversation, joinConversation
  const [displayName, setDisplayName] = useState('');
  const [conversationName, setConversationName] = useState('');
  const [conversationDesc, setConversationDesc] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showExisting, setShowExisting] = useState(false);
  const [existingConversations, setExistingConversations] = useState([]);

  const setUser = useAuthStore((state) => state.setUser);
  const user = useAuthStore((state) => state.user);
  const setConversations = useChatStore((state) => state.setConversations);
  const setCurrentConversation = useChatStore(
    (state) => state.setCurrentConversation
  );

  // Fetch existing conversations when user is created
  useEffect(() => {
    if (user && step === 'joinConversation') {
      loadExistingConversations();
    }
  }, [user, step]);

  const loadExistingConversations = async () => {
    try {
      const response = await conversationAPI.getUserConversations(user._id);
      if (response.data.success) {
        setExistingConversations(response.data.conversations);
      }
    } catch (err) {
      console.error('Failed to load conversations:', err);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!displayName.trim()) {
      setError('Please enter a display name');
      return;
    }

    setIsLoading(true);
    try {
      const response = await userAPI.createUser(displayName);

      if (response.data.success) {
        const { user: newUser } = response.data;
        setUser(newUser, newUser.sessionToken);
        setSuccess('User created successfully!');
        setDisplayName('');
        setTimeout(() => {
          setStep('joinConversation');
          setSuccess('');
        }, 1000);
      } else {
        setError(response.data.error || 'Failed to create user');
      }
    } catch (err) {
      const apiError = handleApiError(err);
      setError(apiError.error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateConversation = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!conversationName.trim()) {
      setError('Please enter a conversation name');
      return;
    }

    setIsLoading(true);
    try {
      const response = await conversationAPI.createConversation(
        conversationName,
        user._id,
        conversationDesc
      );

      if (response.data.success) {
        const { conversation } = response.data;
        setSuccess('Conversation created! Starting chat...');
        setConversationName('');
        setConversationDesc('');
        setTimeout(() => {
          setCurrentConversation(conversation);
          onSetupComplete();
        }, 1000);
      } else {
        setError(response.data.error || 'Failed to create conversation');
      }
    } catch (err) {
      const apiError = handleApiError(err);
      setError(apiError.error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleJoinConversation = async (conversationId) => {
    setError('');
    setSuccess('');
    setIsLoading(true);

    try {
      const response = await conversationAPI.addUserToConversation(
        conversationId,
        user._id
      );

      if (response.data.success) {
        const { conversation } = response.data;
        setSuccess('Joined conversation! Starting chat...');
        setTimeout(() => {
          setCurrentConversation(conversation);
          onSetupComplete();
        }, 1000);
      } else {
        setError(response.data.error || 'Failed to join conversation');
      }
    } catch (err) {
      const apiError = handleApiError(err);
      setError(apiError.error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="setup-container">
      <div className="setup-card">
        <h1>Vonage Chat Room</h1>

        {step === 'createUser' && (
          <div className="setup-section">
            <h2>Step 1: Create Your Account</h2>
            <form onSubmit={handleCreateUser}>
              <div className="form-group">
                <label htmlFor="displayName">Display Name:</label>
                <input
                  id="displayName"
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Enter your display name"
                  maxLength="50"
                  disabled={isLoading}
                />
              </div>
              <button type="submit" disabled={isLoading} className="btn-primary">
                {isLoading ? 'Creating...' : 'Create User'}
              </button>
            </form>
          </div>
        )}

        {step === 'joinConversation' && user && (
          <div className="setup-section">
            <h2>Step 2: Join or Create Conversation</h2>
            <p className="user-info">Welcome, {user.displayName}!</p>

            {!showExisting ? (
              <div>
                <form onSubmit={handleCreateConversation}>
                  <div className="form-group">
                    <label htmlFor="conversationName">Conversation Name:</label>
                    <input
                      id="conversationName"
                      type="text"
                      value={conversationName}
                      onChange={(e) => setConversationName(e.target.value)}
                      placeholder="Enter conversation name"
                      maxLength="100"
                      disabled={isLoading}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="conversationDesc">Description (Optional):</label>
                    <textarea
                      id="conversationDesc"
                      value={conversationDesc}
                      onChange={(e) => setConversationDesc(e.target.value)}
                      placeholder="Enter conversation description"
                      maxLength="500"
                      disabled={isLoading}
                      rows="3"
                    />
                  </div>
                  <button type="submit" disabled={isLoading} className="btn-primary">
                    {isLoading ? 'Creating...' : 'Create Conversation'}
                  </button>
                </form>

                {existingConversations.length > 0 && (
                  <button
                    onClick={() => setShowExisting(true)}
                    className="btn-secondary"
                  >
                    Or join an existing conversation
                  </button>
                )}
              </div>
            ) : (
              <div className="existing-conversations">
                <button
                  onClick={() => setShowExisting(false)}
                  className="btn-secondary back-btn"
                >
                  Back
                </button>
                <h3>Available Conversations:</h3>
                {existingConversations.length === 0 ? (
                  <p>No conversations available</p>
                ) : (
                  existingConversations.map((conv) => (
                    <div key={conv._id} className="conversation-item">
                      <div className="conv-info">
                        <h4>{conv.name}</h4>
                        {conv.description && <p>{conv.description}</p>}
                        <span className="members-badge">
                          {conv.members?.length || 0} members
                        </span>
                      </div>
                      <button
                        onClick={() => handleJoinConversation(conv._id)}
                        disabled={isLoading}
                        className="btn-primary"
                      >
                        {isLoading ? 'Joining...' : 'Join'}
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}

        {error && <div className="error-box">{error}</div>}
        {success && <div className="success-box">{success}</div>}
      </div>
    </div>
  );
};

export default Setup;
