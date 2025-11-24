# Quick Start Guide

## Prerequisites
- **Node.js** v14+ and npm
- **MongoDB** (local installation or MongoDB Atlas account)
- **Git** (optional, for cloning)

## Installation (5 minutes)

### Step 1: Download & Navigate
```bash
# Extract the project or clone it
cd vonage-chat-app
```

### Step 2: Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create and configure .env file
cp .env.example .env

# Edit .env with these values:
# MONGODB_URI=mongodb://localhost:27017/vonage-chat
# VONAGE_API_KEY=<your-key>
# VONAGE_API_SECRET=<your-secret>
# VONAGE_APPLICATION_ID=<your-app-id>
# PORT=5000
```

### Step 3: Frontend Setup

```bash
cd ../frontend

# Install dependencies
npm install

# Verify .env (usually doesn't need changes)
# cat .env.example
```

## Running the Application

### Terminal 1: Start MongoDB
```bash
# If you have MongoDB installed locally
mongod

# OR skip this if using MongoDB Atlas (update MONGODB_URI in backend/.env)
```

### Terminal 2: Start Backend
```bash
cd backend
npm start

# Expected output:
# MongoDB connected: localhost
# Vonage client initialized successfully
# Server running on http://localhost:5000
```

### Terminal 3: Start Frontend
```bash
cd frontend
npm start

# Opens http://localhost:3000 automatically
```

## First Run Test

### Scenario: Two Users Chatting

1. **Open Application**
   - Frontend loads at http://localhost:3000

2. **Browser Window 1 - User "Alice"**
   - Enter display name: `Alice`
   - Click "Create User"
   - Enter conversation name: `Team Chat`
   - Click "Create Conversation"
   - Chat interface appears

3. **Browser Window 2 - User "Bob"** (new tab/window)
   - Go to http://localhost:3000
   - Enter display name: `Bob`
   - Click "Create User"
   - Click "Or join an existing conversation"
   - Select "Team Chat"
   - Click "Join"
   - Chat interface appears

4. **Test Chat**
   - Alice types: "Hello Bob!" → Click Send
   - Bob's window updates (within 2 seconds)
   - Bob types: "Hi Alice!" → Click Send
   - Alice's window updates

5. **Verify Success**
   - Messages appear with sender name and timestamp
   - Messages are stored in MongoDB

## Troubleshooting

| Issue | Solution |
|-------|----------|
| `MongoDB connection error` | Ensure `mongod` is running or update MONGODB_URI to MongoDB Atlas |
| `Cannot find module '@vonage/server-sdk'` | Run `npm install` in backend folder |
| `Port 5000 already in use` | Change PORT in backend/.env or kill process: `lsof -ti:5000 \| xargs kill` |
| `CORS error in browser` | Backend not running; check Terminal 2 |
| `Messages not appearing` | Check polling - refresh browser or wait 2 seconds |
| `Cannot get /api/messages` | Wrong API_URL in frontend .env; should be `http://localhost:5000/api` |

## Development Commands

### Backend
```bash
cd backend

npm start          # Start server
npm run dev        # Start with auto-reload (requires nodemon)
npm test          # Run tests (not configured yet)
```

### Frontend
```bash
cd frontend

npm start         # Development server
npm run build     # Production build
npm test          # Run tests
```

## MongoDB Commands (if using local)

```bash
# Connect to MongoDB CLI
mongosh

# Show databases
show databases

# Use vonage-chat database
use vonage-chat

# Show collections
show collections

# View users
db.users.find().pretty()

# View conversations
db.conversations.find().pretty()

# View messages
db.messages.find().pretty()

# Count messages in conversation
db.messages.countDocuments({conversationId: ObjectId("...")})
```

## API Testing (Using Curl)

### Create User
```bash
curl -X POST http://localhost:5000/api/users \
  -H "Content-Type: application/json" \
  -d '{"displayName":"TestUser"}'
```

### Create Conversation
```bash
# Replace USER_ID with ID from create user response
curl -X POST http://localhost:5000/api/conversations \
  -H "Content-Type: application/json" \
  -d '{
    "conversationName":"Test Room",
    "createdByUserId":"USER_ID",
    "description":"Test Description"
  }'
```

### Send Message
```bash
curl -X POST http://localhost:5000/api/messages \
  -H "Content-Type: application/json" \
  -d '{
    "conversationId":"CONV_ID",
    "userId":"USER_ID",
    "senderName":"TestUser",
    "content":"Hello World"
  }'
```

## Environment Variables Reference

### Backend (.env)
```
MONGODB_URI          # MongoDB connection string
VONAGE_API_KEY       # From Vonage dashboard
VONAGE_API_SECRET    # From Vonage dashboard
VONAGE_APPLICATION_ID # From Vonage dashboard
VONAGE_PRIVATE_KEY_PATH # Path to private key file
PORT                 # Server port (default: 5000)
NODE_ENV             # development/production
```

### Frontend (.env)
```
REACT_APP_API_URL    # Backend API URL (default: http://localhost:5000/api)
```

## Production Deployment (Optional)

### Build Frontend
```bash
cd frontend
npm run build
# Creates optimized build in build/ folder
```

### Deploy to Heroku (Backend)
```bash
cd backend
heroku create vonage-chat-app
heroku config:set MONGODB_URI=<your-mongodb-uri>
heroku config:set VONAGE_API_KEY=<your-key>
git push heroku main
```

### Deploy Frontend to Vercel
```bash
cd frontend
npm install -g vercel
vercel
# Follow prompts
```

## Common Issues & Solutions

### "Database connection error"
- **Check MongoDB is running**: `ps aux | grep mongod`
- **Try local MongoDB**: `mongod --dbpath /usr/local/var/mongodb`
- **Or use MongoDB Atlas**: Change MONGODB_URI to cloud connection string

### "Port 5000 in use"
```bash
# Find process using port
lsof -i :5000

# Kill it
kill -9 <PID>

# Or change PORT in .env to 5001, 5002, etc.
```

### "Cannot find module"
```bash
# In affected directory
rm -rf node_modules package-lock.json
npm install
```

### "Module not found: axios"
```bash
cd frontend
npm install axios
```

### "EADDRINUSE: address already in use"
```bash
# Kill all Node processes
pkill -f node

# Then restart backend
npm start
```

## Next Steps

1. **Customize**: Edit colors in CSS files
2. **Add Features**: Check DESIGN.md for architecture
3. **Deploy**: Follow production deployment section
4. **Scale**: Implement WebSockets or use Vonage's real API

## Support

For detailed information, see:
- `README.md` - Full documentation
- `DESIGN.md` - Architecture details
- Backend routes at `backend/routes/`
- Frontend components at `frontend/src/components/`

## File Cleanup

Before production, remove:
```bash
# Backend
rm backend/.env.example

# Frontend  
rm frontend/.env.example
```

Happy coding! 🚀
