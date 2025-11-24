import React, { useState } from 'react';
import { useChatStore } from '../store/store';
import './ConversationList.css';

const ConversationList = ({ conversations }) => {
  const currentConversation = useChatStore(
    (state) => state.currentConversation
  );
  const setCurrentConversation = useChatStore(
    (state) => state.setCurrentConversation
  );

  return (
    <div className="conversation-list">
      <h3>Conversations</h3>
      {conversations.length === 0 ? (
        <p className="no-conversations">No conversations</p>
      ) : (
        <ul>
          {conversations.map((conv) => (
            <li
              key={conv._id}
              className={`conversation-item ${
                currentConversation?._id === conv._id ? 'active' : ''
              }`}
              onClick={() => setCurrentConversation(conv)}
            >
              <div className="conv-name">{conv.name}</div>
              <div className="conv-meta">
                {conv.members?.length || 0} members
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default ConversationList;
