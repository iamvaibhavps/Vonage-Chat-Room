# Vonage Chat Application - MERN Stack

A real-time chat room application built with the MERN (MongoDB, Express, React, Node.js) stack, integrated with the Vonage Communications API.

## Application Architecture

### High-Level Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                      CLIENT LAYER (React)                       │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │ Setup Component │ Chat Room │ Conversation List │ Store   │ │
│  └────────────────────────────────────────────────────────────┘ │
└──────────────────────────┬──────────────────────────────────────┘
                           │ HTTP/REST API
┌──────────────────────────┴──────────────────────────────────────┐
│                      API LAYER (Express)                        │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Routes: Users | Conversations | Messages               │  │
│  │  Services: User Mgmt | Conversation Mgmt | Messages      │  │
│  │  Vonage Client Integration                              │  │
│  └──────────────────────────────────────────────────────────┘  │
└──────────────────────────┬──────────────────────────────────────┘
                           │ TCP/Mongoose ODM
┌──────────────────────────┴──────────────────────────────────────┐
│                   DATABASE LAYER (MongoDB)                      │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ Users | Conversations | Messages Collections            │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

### Component Responsibilities

#### Backend (Node.js + Express)

- **User Service**: Creates users with unique sessions, manages user state
- **Conversation Service**: Creates conversations, manages members, handles room operations
- **Message Service**: Persists messages to MongoDB, supports message retrieval
- **Vonage Integration**: Initializes Vonage client (preparation for SMS/messaging features)
- **Error Handling**: Comprehensive try-catch, validation, and error responses
- **Database**: MongoDB with Mongoose schemas and validation

#### Frontend (React)

- **Setup Page**: User creation and conversation setup flow
- **Chat Interface**: Real-time message display with polling mechanism
- **Conversation Sidebar**: List of available conversations
- **State Management**: Zustand store for auth and chat state
- **API Client**: Axios-based HTTP communication with error handling

## Project Structure

```
vonage-chat-app/
├── backend/
│   ├── config/
│   │   ├── database.js          # MongoDB connection
│   │   └── vonage.js            # Vonage client initialization
│   ├── models/
│   │   ├── User.js              # User schema
│   │   ├── Conversation.js       # Conversation schema
│   │   └── Message.js           # Message schema
│   ├── services/
│   │   ├── userService.js       # User business logic
│   │   ├── conversationService.js # Conversation logic
│   │   └── messageService.js    # Message logic
│   ├── routes/
│   │   ├── userRoutes.js        # User endpoints
│   │   ├── conversationRoutes.js # Conversation endpoints
│   │   └── messageRoutes.js     # Message endpoints
│   ├── server.js                # Express app setup
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── api/
│   │   │   └── client.js        # API client & endpoints
│   │   ├── components/
│   │   │   ├── Setup.js         # Setup component
│   │   │   ├── Setup.css
│   │   │   ├── ChatRoom.js      # Main chat component
│   │   │   ├── ChatRoom.css
│   │   │   ├── ConversationList.js
│   │   │   └── ConversationList.css
│   │   ├── store/
│   │   │   └── store.js         # Zustand state
│   │   ├── App.js
│   │   ├── App.css
│   │   └── index.js
│   ├── package.json
│   └── .env.example
│
└── README.md
```

## Prerequisites

- Node.js v14+ and npm
- MongoDB (local or cloud instance)
- Vonage API credentials (API Key, Secret, Application ID)

## Installation & Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd vonage-chat-app
```

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env with your credentials
# MONGODB_URI=mongodb://localhost:27017/vonage-chat
# VONAGE_API_KEY=your_key
# VONAGE_API_SECRET=your_secret
# VONAGE_APPLICATION_ID=your_app_id
# PORT=5000
```

### 3. Frontend Setup

```bash
cd ../frontend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Verify REACT_APP_API_URL=http://localhost:5000/api
```

### 4. Start Services

**Terminal 1 - Backend:**
```bash
cd backend
npm start
# or npm run dev (with nodemon)
```

**Terminal 2 - MongoDB:**
```bash
# If using local MongoDB
mongod

# or if using MongoDB Atlas, update MONGODB_URI in .env
```

**Terminal 3 - Frontend:**
```bash
cd frontend
npm start
# Opens http://localhost:3000
```

## Usage

### Flow 1: Create User & Conversation

1. Enter display name on Setup page → "Create User"
2. Conversation section appears
3. Enter conversation name → "Create Conversation"
4. Chat interface loads automatically

### Flow 2: Join Existing Conversation

1. Create user
2. Click "Or join an existing conversation"
3. Select from available conversations → "Join"
4. Chat interface loads

### Flow 3: Multi-User Chat

1. Open app in **multiple browser windows/tabs**
2. Each instance = different user
3. Users can create/join same conversation
4. Messages appear in real-time (polling every 2 seconds)

## Edge Cases Handled

### User Management
- ✅ Empty display name validation
- ✅ Duplicate user prevention via UUID
- ✅ Session token management
- ✅ User not found error handling

### Conversation Management
- ✅ Empty conversation name validation
- ✅ Creator is auto-added to conversation
- ✅ Duplicate member prevention (users can't join twice)
- ✅ Conversation not found handling

### Message Handling
- ✅ Empty message prevention
- ✅ Message content trimming
- ✅ XSS protection via React's text rendering
- ✅ Conversation validation before saving

### API/Connection Failures
- ✅ Network error detection and user feedback
- ✅ Server error response handling
- ✅ Graceful degradation if Vonage fails
- ✅ Database connection error handling

### UI/UX
- ✅ Loading states during API calls
- ✅ Error messages displayed to user
- ✅ Disabled inputs during submission
- ✅ Auto-scroll to latest messages
- ✅ Responsive design for mobile

## API Endpoints

### Users
- `POST /api/users` - Create user
- `GET /api/users/:userId` - Get user by ID
- `GET /api/users/lookup/:userIdString` - Get user by userId string

### Conversations
- `POST /api/conversations` - Create conversation
- `GET /api/conversations/:conversationId` - Get details
- `GET /api/conversations/user/:userId` - Get user's conversations
- `POST /api/conversations/:conversationId/members` - Add user
- `DELETE /api/conversations/:conversationId/members/:userId` - Remove user

### Messages
- `POST /api/messages` - Save message
- `GET /api/messages/:conversationId` - Get conversation messages
- `DELETE /api/messages/:messageId` - Delete message

## Environment Variables

### Backend (.env)
```
MONGODB_URI=mongodb://localhost:27017/vonage-chat
VONAGE_API_KEY=your_vonage_api_key
VONAGE_API_SECRET=your_vonage_api_secret
VONAGE_APPLICATION_ID=your_vonage_application_id
VONAGE_PRIVATE_KEY_PATH=./vonage_private_key.pem
PORT=5000
NODE_ENV=development
```

### Frontend (.env)
```
REACT_APP_API_URL=http://localhost:5000/api
```

## Features Implemented

### Core Features
- ✅ User creation with unique identifiers
- ✅ Conversation creation and management
- ✅ Real-time message exchange (polling)
- ✅ Multi-user support
- ✅ Message history

### Error Handling
- ✅ Input validation
- ✅ API error responses
- ✅ Network failure handling
- ✅ User-friendly error messages

### State Management
- ✅ Zustand for global state
- ✅ Session persistence
- ✅ Message caching

## Vonage Integration (Future Enhancement)

The application is structured to support Vonage's full messaging API:
- SMS messaging between users
- Delivery status tracking
- Message notifications
- User presence management

Current implementation initializes the Vonage client; full integration would add:
```javascript
// Future: Send via Vonage SMS
await vonageClient.message.sendSms(
  'Vonage',
  userPhoneNumber,
  messageContent
);
```

## Testing

### Manual Testing

1. **Create two users in different browsers**
   ```
   Browser 1: Display Name = "Alice"
   Browser 2: Display Name = "Bob"
   ```

2. **Create/Join same conversation**
   - Alice creates "Team Chat"
   - Bob joins "Team Chat"

3. **Exchange messages**
   - Alice sends "Hello Bob"
   - Bob's browser receives message (via polling)
   - Bob sends "Hi Alice"
   - Alice receives message

4. **Test error scenarios**
   - Send empty message (blocked)
   - Disconnect network, try to send (error shown)
   - Create user without name (validation error)

## Assumptions & Design Decisions

### 1. **Polling for Real-Time Updates**
   - Used HTTP polling (2-second intervals) instead of WebSockets for simplicity
   - Production would use Socket.io for true real-time messaging
   - Vonage would handle actual SMS/communication infrastructure

### 2. **Database: MongoDB**
   - Chosen for schema flexibility and ease of setup
   - Production would add Redis for caching and faster message retrieval

### 3. **Authentication**
   - Simple session token per user (UUID)
   - Production would implement JWT tokens with expiration
   - No password-based auth (user creation via display name only)

### 4. **Message Persistence**
   - All messages stored in MongoDB for history
   - No message encryption (add in production)

### 5. **Vonage Integration**
   - Client initialized but SMS features not activated in this demo
   - Production would integrate with Vonage SMS/Conversation API for multi-channel messaging

### 6. **Scalability Considerations**
   - Backend is stateless (can run multiple instances)
   - Add MongoDB sharding for large scale
   - Implement Redis pub/sub for distributed messaging
   - Use Vonage API for actual messaging (not HTTP polling)

### 7. **Security Notes**
   - CORS enabled (configure for production)
   - No rate limiting (add in production)
   - Input validation on both client and server
   - XSS protection via React's default text rendering

## Deployment (Optional - AWS)

### Frontend (AWS S3 + CloudFront)
```bash
cd frontend
npm run build
# Upload build/ folder to S3
# Configure CloudFront distribution
```

### Backend (AWS Elastic Beanstalk)
```bash
cd backend
# Install EB CLI
eb init
eb create vonage-chat-env
eb deploy
```

### Database (MongoDB Atlas)
- Create cluster on MongoDB Atlas
- Update MONGODB_URI in backend .env

## Troubleshooting

**Backend won't start**
- Check MongoDB is running: `mongod`
- Verify PORT 5000 is not in use
- Check .env file has correct MongoDB URI

**Frontend shows "No response from server"**
- Ensure backend is running on port 5000
- Check REACT_APP_API_URL in frontend .env
- Verify CORS is enabled in Express

**Messages not appearing**
- Check browser console for errors
- Verify conversation ID is correct
- Check MongoDB for message records: `db.messages.find()`

**Vonage client errors**
- Verify API credentials in .env
- Check private key path is correct
- Review Vonage console for account status

## Contributing

1. Create feature branch: `git checkout -b feature/your-feature`
2. Commit changes: `git commit -am 'Add feature'`
3. Push to branch: `git push origin feature/your-feature`
4. Submit pull request

## License

MIT

## Support

For issues or questions:
1. Check error messages in browser console
2. Review backend logs (Terminal 1)
3. Verify .env configuration
4. Check MongoDB connection status
