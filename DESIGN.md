# Vonage Chat Application - Design Document

## 1. System Architecture

### 1.1 Three-Tier Architecture

```
┌─────────────────────────────────────────────┐
│         Presentation Layer (React)          │
│  - User Interface Components                │
│  - State Management (Zustand)               │
│  - HTTP Client (Axios)                      │
└──────────────────┬──────────────────────────┘
                   │
            REST API (HTTP)
                   │
┌──────────────────┴──────────────────────────┐
│         Business Logic Layer (Express)      │
│  - Route Handlers                           │
│  - Service Layer (User/Conversation/Message)│
│  - Vonage Integration                       │
│  - Validation & Error Handling              │
└──────────────────┬──────────────────────────┘
                   │
            MongoDB Queries
                   │
┌──────────────────┴──────────────────────────┐
│         Data Layer (MongoDB)                │
│  - User Collection                          │
│  - Conversation Collection                  │
│  - Message Collection                       │
└─────────────────────────────────────────────┘
```

### 1.2 Data Flow

#### User Creation Flow
```
User Input → Setup Component → POST /api/users → userService.createUser()
→ User Model (save) → MongoDB → Response with userId & sessionToken
→ Store in Zustand → Move to Step 2
```

#### Conversation Creation Flow
```
User Input → Setup Component → POST /api/conversations → conversationService.createConversation()
→ Conversation Model (save) → Add creator to members → MongoDB
→ Add conversation to user.conversations → Response → Chat Interface
```

#### Message Exchange Flow
```
User Input → ChatRoom Component → POST /api/messages → messageService.saveMessage()
→ Message Model (save) → MongoDB → Response → addMessage to Zustand
↓
Polling (2s interval) → GET /api/messages/:conversationId → Load latest messages
→ Update Zustand messages → Re-render ChatRoom Component → Display in UI
```

## 2. Database Schema

### User Collection
```javascript
{
  _id: ObjectId,
  userId: String (UUID),                    // Unique identifier
  displayName: String,                      // User display name
  sessionToken: String (UUID),              // Session identifier
  conversations: [ObjectId],                // References to Conversation
  lastActive: Date,
  isOnline: Boolean,
  createdAt: Date,
  updatedAt: Date
}

Indexes:
- userId: 1 (unique, for fast lookup)
- sessionToken: 1 (for session validation)
```

### Conversation Collection
```javascript
{
  _id: ObjectId,
  conversationId: String (UUID),            // Unique conversation ID
  name: String,                             // Conversation name
  description: String,
  members: [ObjectId],                      // References to User
  createdBy: ObjectId,                      // Reference to User
  isActive: Boolean,
  createdAt: Date,
  updatedAt: Date
}

Indexes:
- conversationId: 1 (unique)
```

### Message Collection
```javascript
{
  _id: ObjectId,
  conversationId: ObjectId,                 // Reference to Conversation
  userId: ObjectId,                         // Reference to User (sender)
  senderName: String,                       // Denormalized for quick display
  content: String,                          // Message text
  vonageMessageId: String,                  // Optional: Vonage API ID
  isDelivered: Boolean,
  createdAt: Date,
  updatedAt: Date
}

Indexes:
- conversationId: 1, createdAt: -1 (for fast message retrieval)
- userId: 1 (for user's message history)
- vonageMessageId: 1 (unique, sparse - for Vonage integration)
```

## 3. API Design

### Stateless REST Architecture

All endpoints are RESTful and stateless. Session validation is implicit through valid ObjectIds and relationship checks in MongoDB.

```
User Service
├── POST /api/users
│   Input: { displayName: string }
│   Output: { success: bool, user: {...}, error: string }
│
├── GET /api/users/:userId
│   Output: { success: bool, user: {...} }
│
└── GET /api/users/lookup/:userIdString
    Output: { success: bool, user: {...} }

Conversation Service
├── POST /api/conversations
│   Input: { conversationName, createdByUserId, description }
│   Output: { success: bool, conversation: {...} }
│
├── GET /api/conversations/:conversationId
│   Output: { success: bool, conversation: {...} }
│
├── GET /api/conversations/user/:userId
│   Output: { success: bool, conversations: [...] }
│
├── POST /api/conversations/:conversationId/members
│   Input: { userId }
│   Output: { success: bool, conversation: {...} }
│
└── DELETE /api/conversations/:conversationId/members/:userId
    Output: { success: bool, conversation: {...} }

Message Service
├── POST /api/messages
│   Input: { conversationId, userId, senderName, content }
│   Output: { success: bool, message: {...} }
│
├── GET /api/messages/:conversationId?limit=50
│   Output: { success: bool, messages: [...] }
│
└── DELETE /api/messages/:messageId
    Output: { success: bool, message: {...} }
```

## 4. State Management (Zustand)

### Auth Store
```javascript
{
  user: {
    _id: string,
    userId: string,
    displayName: string,
    sessionToken: string
  },
  sessionToken: string,
  isLoading: boolean,
  error: string | null,
  
  actions: {
    setUser(user, token),
    clearUser(),
    setLoading(bool),
    setError(string),
    clearError()
  }
}
```

### Chat Store
```javascript
{
  currentConversation: {
    _id: string,
    conversationId: string,
    name: string,
    members: [...],
    createdBy: string
  },
  conversations: [{...}],
  messages: [{...}],
  isLoadingMessages: boolean,
  messageSendError: string | null,
  
  actions: {
    setCurrentConversation(conv),
    setConversations([...]),
    addConversation(conv),
    setMessages([...]),
    addMessage(msg),
    clearMessages(),
    setLoadingMessages(bool),
    setMessageSendError(error),
    clearMessageSendError()
  }
}
```

## 5. Error Handling Strategy

### Error Categories

#### 1. Validation Errors (400)
```javascript
Request validation fails
→ Return 400 with clear error message
→ Frontend displays user-friendly message
Example: "Display name is required"
```

#### 2. Not Found Errors (404)
```javascript
Resource doesn't exist
→ Return 404
→ Frontend handles gracefully
Example: "User not found", "Conversation not found"
```

#### 3. Server Errors (500)
```javascript
Unexpected server error
→ Log error details
→ Return 500 with generic message
→ Frontend shows connection error
```

#### 4. Network Errors
```javascript
Client can't reach server
→ Axios catches error
→ handleApiError() formats response
→ Frontend shows "No response from server"
```

#### 5. Business Logic Errors
```javascript
Valid request but operation fails
→ Service layer returns {success: false, error: message}
→ Route handler returns appropriate status (400/409)
→ Frontend handles specific error
Example: "User already in conversation"
```

## 6. Security Considerations

### 1. Input Validation
- Client-side: React form validation (UX)
- Server-side: Express route validation (security)
- Database: Mongoose schema validation

### 2. XSS Protection
- React auto-escapes text content (no innerHTML)
- User input rendered as text only

### 3. Data Sanitization
- `.trim()` on all text inputs
- Max length validation on text fields
- MongoDB ObjectId validation via Mongoose

### 4. Session Management
- UUID-based session tokens
- No password storage
- Token stored in browser memory (lost on refresh - stateless)

### 5. CORS
- Enabled for localhost:3000 in development
- Must be configured for production domains

### 6. Future Security Enhancements
- HTTPS enforcement
- JWT tokens with expiration
- Rate limiting
- Message encryption
- User authentication with password
- Input sanitization library (DOMPurify)

## 7. Vonage Integration Architecture

### Current State (Initialization Only)
```javascript
// backend/config/vonage.js
const vonageClient = new Vonage({
  apiKey: process.env.VONAGE_API_KEY,
  apiSecret: process.env.VONAGE_API_SECRET,
  applicationId: process.env.VONAGE_APPLICATION_ID,
  privateKey: process.env.VONAGE_PRIVATE_KEY_PATH
});
```

### Future Integration (SMS Messaging)
```javascript
// Example: Send SMS notification when message received
async function notifyUserViaSMS(userPhoneNumber, messagePreview) {
  const vonageClient = getVonageClient();
  if (!vonageClient) throw new Error('Vonage not configured');
  
  await vonageClient.message.sendSms(
    'ChatApp',
    userPhoneNumber,
    `New message: ${messagePreview}`
  );
}
```

### Message Status Tracking
```javascript
// Store Vonage message IDs for delivery tracking
messageSchema.vonageMessageId: String;
messageSchema.isDelivered: Boolean;
messageSchema.deliveredAt: Date;
```

## 8. Scalability Plan

### Phase 1: Current Implementation
- Single backend server
- Single MongoDB instance
- HTTP polling for messages

### Phase 2: Medium Scale
- MongoDB replica set
- Redis for caching
- Socket.io for real-time messaging
- Load balancer (nginx)

### Phase 3: Large Scale
- Horizontal scaling with multiple backend instances
- MongoDB sharding
- Vonage API for actual message delivery
- Message queue (RabbitMQ/Kafka)
- Elasticsearch for message search
- CDN for frontend assets

### Phase 4: Enterprise
- Microservices architecture
- Kubernetes orchestration
- Multi-region deployment
- Advanced monitoring (Datadog, New Relic)
- DynamoDB or other scalable DB

## 9. Testing Strategy

### Unit Tests
```javascript
// Backend
- Service functions with mock data
- Route handlers with mocked services
- Model validation

// Frontend
- Component rendering
- Store state updates
- API client formatting
```

### Integration Tests
```javascript
- Full user creation flow
- Conversation creation + member add
- Message send + retrieval
- API error scenarios
```

### E2E Tests
```javascript
- Multiple users creating conversation
- Real-time message exchange
- UI error handling
- Mobile responsiveness
```

### Performance Tests
```javascript
- Load testing with N concurrent users
- Message retrieval performance (pagination)
- Polling latency
```

## 10. Component Architecture

### Frontend Components
```
App
├── Setup (until setup complete)
├── ChatLayout (after setup)
│   ├── Sidebar
│   │   ├── UserInfo
│   │   └── ConversationList
│   └── MainContent
│       └── ChatRoom
│           ├── ChatHeader
│           ├── MessagesContainer
│           └── MessageForm
```

### Component Responsibilities

**Setup Component**
- Step 1: User creation
- Step 2: Conversation creation/joining
- Form validation
- Error handling
- API communication

**ChatRoom Component**
- Message display
- Auto-scroll
- Message polling
- Message form submission
- Error display

**ConversationList Component**
- Display user's conversations
- Highlight current conversation
- Click to switch conversation

**App Component**
- Route between Setup and Chat
- Initialize stores
- Load conversations
- Manage overall state

## 11. Performance Optimizations

### Frontend
- React.memo for components
- useCallback for event handlers
- Lazy loading of message history
- CSS modules for style scoping
- Code splitting

### Backend
- Database indexes on frequently queried fields
- Pagination for large datasets
- Connection pooling
- Caching layer (future)

### Database
- Compound indexes (conversationId + createdAt)
- Sparse indexes for optional fields
- TTL indexes for session cleanup (future)

## 12. Monitoring & Logging

### Backend Logging
```javascript
// Request logging
console.log(`${timestamp} - ${method} ${path}`);

// Error logging
console.error(`Error: ${errorType}: ${errorMessage}`);

// Service logging
console.log(`User created: ${userId}`);
```

### Frontend Logging
```javascript
// Error boundaries (future)
// Analytics tracking (future)
// Performance metrics (future)
```

### Metrics to Track (Future)
- API response times
- Error rates per endpoint
- Active user count
- Message throughput
- Database query performance
- Frontend rendering performance

## 13. Deployment Architecture

```
┌─────────────────────────────────────────────┐
│            AWS Cloud                        │
├─────────────────────────────────────────────┤
│  CloudFront (CDN)                           │
│  └── S3 Bucket (React SPA)                  │
│                                             │
│  Elastic Load Balancer                      │
│  └── Elastic Beanstalk                      │
│      ├── Node.js App Instance 1             │
│      ├── Node.js App Instance 2             │
│      └── Node.js App Instance N             │
│                                             │
│  RDS / MongoDB Atlas                        │
│  └── Primary DB + Replica Sets              │
│                                             │
│  ElastiCache (Redis)                        │
│  └── Message cache & sessions               │
│                                             │
│  Route 53 (DNS)                             │
│  └── vonage-chat.example.com                │
└─────────────────────────────────────────────┘
```

## 14. Assumptions Made

1. **No User Authentication**: Users are identified by unique UUID only
2. **HTTP Polling**: Real-time simulation via 2-second polling
3. **Stateless Backend**: No session storage on server
4. **Single Browser Tab**: One conversation per user window
5. **MongoDB Local**: Can be replaced with MongoDB Atlas
6. **Development CORS**: Localhost only, must restrict in production
7. **Vonage Initialization**: Client configured but SMS features not used
8. **No Message Encryption**: Messages stored in plaintext
9. **No Rate Limiting**: Open API in development
10. **Simple Error Messages**: Not logging to external services

