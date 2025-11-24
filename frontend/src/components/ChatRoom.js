import React, { useState, useRef, useEffect } from 'react';
import {
  conversationAPI,
  messageAPI,
  handleApiError,
} from '../api/client';
import { useAuthStore, useChatStore } from '../store/store';
import './ChatRoom.css';

const ChatRoom = () => {
  const user = useAuthStore((state) => state.user);
  const currentConversation = useChatStore(
    (state) => state.currentConversation
  );
  const messages = useChatStore((state) => state.messages);
  const setMessages = useChatStore((state) => state.setMessages);
  const addMessage = useChatStore((state) => state.addMessage);
  const setMessageSendError = useChatStore(
    (state) => state.setMessageSendError
  );

  const [messageInput, setMessageInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const messagesEndRef = useRef(null);

  // Fetch messages on conversation change
  useEffect(() => {
    if (!currentConversation) return;

    const loadMessages = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await messageAPI.getMessages(
          currentConversation._id,
          50
        );
        if (response.data.success) {
          setMessages(response.data.messages);
        }
      } catch (err) {
        const apiError = handleApiError(err);
        setError(apiError.error);
      } finally {
        setIsLoading(false);
      }
    };

    loadMessages();

    // Polling for new messages every 2 seconds
    const interval = setInterval(loadMessages, 2000);
    return () => clearInterval(interval);
  }, [currentConversation, setMessages]);

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();

    if (!messageInput.trim()) {
      setMessageSendError('Message cannot be empty');
      return;
    }

    if (!user || !currentConversation) {
      setMessageSendError('User or conversation not selected');
      return;
    }

    try {
      setMessageSendError(null);
      const response = await messageAPI.sendMessage(
        currentConversation._id,
        user._id,
        user.displayName,
        messageInput
      );

      if (response.data.success) {
        addMessage(response.data.message);
        setMessageInput('');
      } else {
        setMessageSendError('Failed to send message');
      }
    } catch (err) {
      const apiError = handleApiError(err);
      setMessageSendError(apiError.error);
    }
  };

  if (!currentConversation) {
    return (
      <div className="chat-placeholder">
        <p>Select a conversation to start chatting</p>
      </div>
    );
  }

  return (
    <div className="chat-room">
      <div className="chat-header">
        <h2>{currentConversation.name}</h2>
        <div className="members-count">
          {currentConversation.members?.length || 0} members
        </div>
      </div>

      <div className="messages-container">
        {isLoading ? (
          <div className="loading">Loading messages...</div>
        ) : messages.length === 0 ? (
          <div className="no-messages">No messages yet. Start the conversation!</div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg._id}
              className={`message ${
                msg.userId._id === user._id ? 'own-message' : 'other-message'
              }`}
            >
              <div className="message-header">
                <span className="sender-name">{msg.senderName}</span>
                <span className="timestamp">
                  {new Date(msg.createdAt).toLocaleTimeString()}
                </span>
              </div>
              <div className="message-content">{msg.content}</div>
            </div>
          ))
        )}
        {error && <div className="error-message">{error}</div>}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSendMessage} className="message-form">
        <input
          type="text"
          placeholder="Type a message..."
          value={messageInput}
          onChange={(e) => setMessageInput(e.target.value)}
          disabled={!currentConversation}
          className="message-input"
        />
        <button
          type="submit"
          disabled={!currentConversation || !messageInput.trim()}
          className="send-button"
        >
          Send
        </button>
      </form>
    </div>
  );
};

export default ChatRoom;
