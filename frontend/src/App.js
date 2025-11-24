import React, { useState, useEffect } from 'react';
import Setup from './components/Setup';
import ChatRoom from './components/ChatRoom';
import ConversationList from './components/ConversationList';
import { useAuthStore, useChatStore } from './store/store';
import { conversationAPI } from './api/client';
import './App.css';

function App() {
  const user = useAuthStore((state) => state.user);
  const conversations = useChatStore((state) => state.conversations);
  const setConversations = useChatStore((state) => state.setConversations);
  const currentConversation = useChatStore(
    (state) => state.currentConversation
  );
  const [chatStarted, setChatStarted] = useState(false);

  // Load user's conversations when logged in
  useEffect(() => {
    if (user && chatStarted) {
      loadUserConversations();

      // Periodically check for new conversations
      const interval = setInterval(loadUserConversations, 5000);
      return () => clearInterval(interval);
    }
  }, [user, chatStarted]);

  const loadUserConversations = async () => {
    try {
      const response = await conversationAPI.getUserConversations(user._id);
      if (response.data.success) {
        setConversations(response.data.conversations);
      }
    } catch (error) {
      console.error('Failed to load conversations:', error);
    }
  };

  const handleSetupComplete = () => {
    setChatStarted(true);
    loadUserConversations();
  };

  return (
    <div className="app">
      {!chatStarted ? (
        <Setup onSetupComplete={handleSetupComplete} />
      ) : (
        <div className="chat-layout">
          <div className="sidebar">
            {user && (
              <div className="user-info">
                <h3>{user.displayName}</h3>
                <button
                  onClick={() => {
                    useAuthStore.setState({ user: null, sessionToken: null });
                    useChatStore.setState({
                      currentConversation: null,
                      conversations: [],
                      messages: [],
                    });
                    setChatStarted(false);
                  }}
                  className="logout-btn"
                >
                  Logout
                </button>
              </div>
            )}
            <ConversationList conversations={conversations} />
          </div>
          <div className="main-content">
            {currentConversation ? (
              <ChatRoom />
            ) : (
              <div className="welcome-message">
                <h2>Welcome to Vonage Chat</h2>
                <p>Select or create a conversation to get started</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
