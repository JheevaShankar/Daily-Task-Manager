# Real-Time Features Guide

The Daily Task Manager now includes comprehensive real-time collaboration features powered by Socket.io. This guide explains how these features work and how to use them.

## Features Overview

### 1. Live Connection Status
- **Visual Indicator**: Green "Live" badge with pulse animation when connected
- **Offline Detection**: Gray indicator shown when disconnected
- **Auto-Reconnection**: Automatically attempts to reconnect if connection is lost
- **Location**: Top-right corner of the header (next to theme switcher)

### 2. Active Users Counter
- **Real-Time Count**: Shows how many users are currently online
- **User Tracking**: Displays total active users across all sessions
- **Visual Badge**: Blue badge with user icon and count
- **Updates**: Automatically updates when users join or leave

### 3. Task Editing Indicators
- **Who's Editing**: Shows when another user is editing a specific task
- **Visual Feedback**: Amber badge appears on task cards with user's name
- **Real-Time Updates**: Instantly notifies other users when editing starts/stops
- **Conflict Prevention**: Helps prevent simultaneous edits

### 4. Live Task Notifications
- **Task Created**: Toast notification when someone creates a new task
- **Task Updated**: Notification when a task is modified by another user
- **Task Deleted**: Alert when a task is removed
- **Smart Filtering**: Only shows notifications for changes made by other users (not your own)

### 5. Instant Updates
- **Automatic Refresh**: Task list updates automatically when changes occur
- **No Page Reload**: Changes appear without refreshing the page
- **Cross-Device Sync**: Updates appear on all your devices simultaneously

## Technical Architecture

### Frontend Components

#### LiveIndicators Component
```jsx
<LiveIndicators />
```
- Displays connection status
- Shows active user count
- Auto-updates in real-time

#### EditingIndicator Component
```jsx
<EditingIndicator taskId={task._id} />
```
- Shows who's editing a specific task
- Appears/disappears automatically
- Integrates with TaskCard component

### Socket Events

#### Client → Server Events

| Event | Payload | Description |
|-------|---------|-------------|
| `join` | `userId` | User joins their personal room |
| `joinTask` | `taskId` | User starts viewing/editing a task |
| `leaveTask` | `taskId` | User stops viewing/editing a task |
| `userEditing` | `{taskId, userId, userName}` | User starts editing a task |
| `userStoppedEditing` | `{taskId}` | User stops editing a task |
| `taskCreated` | `{task, createdBy}` | New task was created |
| `taskUpdated` | `{task, updatedBy}` | Task was modified |
| `taskDeleted` | `{taskTitle, deletedBy}` | Task was removed |

#### Server → Client Events

| Event | Payload | Description |
|-------|---------|-------------|
| `activeUsers` | `Array<{userId, socketId}>` | List of currently active users |
| `userEditing` | `{taskId, userId, userName}` | Someone started editing a task |
| `userStoppedEditing` | `{taskId}` | Someone stopped editing a task |
| `taskCreated` | `{task, createdBy}` | Task creation broadcast |
| `taskUpdated` | `{task, updatedBy}` | Task update broadcast |
| `taskDeleted` | `{taskTitle, deletedBy}` | Task deletion broadcast |

### Context API Integration

#### SocketContext
Provides real-time functionality throughout the app:

```javascript
const {
  socket,              // Socket.io instance
  isConnected,         // Connection status
  activeUsers,         // Array of active users
  editingUsers,        // Object mapping taskId → editing user
  emitTaskEditing,     // Function to emit editing event
  emitTaskStoppedEditing, // Function to stop editing
  emitTaskUpdate,      // Function to emit update
  emitTaskCreated,     // Function to emit creation
  emitTaskDeleted      // Function to emit deletion
} = useSocket();
```

#### TaskContext Integration
Task operations automatically emit socket events:
- `createTask()` → broadcasts task creation
- `updateTask()` → broadcasts task update
- `deleteTask()` → broadcasts task deletion

## Usage Examples

### Example 1: Display Connection Status

```jsx
import { useSocket } from '../context/SocketContext';

function MyComponent() {
  const { isConnected } = useSocket();
  
  return (
    <div>
      {isConnected ? 'Connected ✓' : 'Disconnected ✗'}
    </div>
  );
}
```

### Example 2: Show Active Users

```jsx
import { useSocket } from '../context/SocketContext';

function ActiveUsersBadge() {
  const { activeUsers } = useSocket();
  
  return (
    <div>
      {activeUsers.length} user{activeUsers.length !== 1 ? 's' : ''} online
    </div>
  );
}
```

### Example 3: Implement Editing Indicator

```jsx
import { useSocket } from '../context/SocketContext';

function TaskEditor({ taskId }) {
  const { emitTaskEditing, emitTaskStoppedEditing, editingUsers } = useSocket();
  
  const handleFocus = () => {
    emitTaskEditing(taskId);
  };
  
  const handleBlur = () => {
    emitTaskStoppedEditing(taskId);
  };
  
  const editor = editingUsers[taskId];
  
  return (
    <div>
      {editor && <p>{editor.userName} is editing...</p>}
      <textarea onFocus={handleFocus} onBlur={handleBlur} />
    </div>
  );
}
```

### Example 4: Listen for Real-Time Updates

```jsx
import { useSocket } from '../context/SocketContext';
import { useEffect } from 'react';

function TaskList() {
  const { socket } = useSocket();
  
  useEffect(() => {
    if (!socket) return;
    
    socket.on('taskUpdated', ({ task, updatedBy }) => {
      console.log(`Task ${task.title} was updated by ${updatedBy}`);
      // Update local state
    });
    
    return () => {
      socket.off('taskUpdated');
    };
  }, [socket]);
  
  return <div>...</div>;
}
```

## Configuration

### Backend Configuration

**Environment Variables** (`backend/.env`):
```env
CLIENT_URL=http://localhost:8080  # Frontend URL for CORS
PORT=5000                         # Backend port
```

**Socket.io Setup** (`backend/server.js`):
```javascript
const io = socketio(server, {
  cors: {
    origin: process.env.CLIENT_URL,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true,
  },
});
```

### Frontend Configuration

**Environment Variables** (`frontend/.env`):
```env
VITE_API_URL=http://localhost:5000
VITE_SOCKET_URL=http://localhost:5000
```

**Socket.io Client** (SocketContext.jsx):
```javascript
const socket = io(SOCKET_URL, {
  transports: ['websocket', 'polling'],
  reconnectionAttempts: 5,
  reconnectionDelay: 1000,
});
```

## Performance Considerations

### Client-Side
- **Throttling**: Editing events can be throttled to reduce network traffic
- **Debouncing**: Consider debouncing rapid updates
- **Cleanup**: Socket listeners are properly cleaned up on unmount
- **Selective Listening**: Only listen to events for visible tasks

### Server-Side
- **Room-Based Broadcasting**: Events are sent to specific rooms (not all users)
- **Active User Tracking**: Uses efficient Map data structure
- **Event Filtering**: Only broadcasts relevant events
- **Connection Pooling**: Reuses connections efficiently

## Scalability

### Current Implementation
- In-memory storage for active users
- Single server instance
- Suitable for small to medium deployments (hundreds of concurrent users)

### Scaling for Production

For larger deployments, consider:

1. **Redis Adapter**:
   ```bash
   npm install @socket.io/redis-adapter redis
   ```
   
   ```javascript
   const { createAdapter } = require("@socket.io/redis-adapter");
   const { createClient } = require("redis");
   
   const pubClient = createClient({ url: "redis://localhost:6379" });
   const subClient = pubClient.duplicate();
   
   io.adapter(createAdapter(pubClient, subClient));
   ```

2. **Load Balancing**:
   - Use sticky sessions (session affinity)
   - Or use Redis adapter to sync across multiple servers

3. **Database Integration**:
   - Store active users in Redis instead of memory
   - Persist important events for offline users

## Troubleshooting

### Connection Issues

**Problem**: "Socket.io disconnected" error

**Solutions**:
1. Check if backend server is running
2. Verify `VITE_API_URL` in frontend `.env`
3. Check CORS configuration in backend
4. Ensure firewall allows WebSocket connections
5. Check browser console for detailed errors

### Events Not Received

**Problem**: Real-time updates not appearing

**Solutions**:
1. Verify user is logged in (authentication required)
2. Check socket connection status (`isConnected`)
3. Inspect network tab for WebSocket frames
4. Verify event names match between client/server
5. Check if user joined appropriate rooms

### Performance Issues

**Problem**: App becomes slow with many users

**Solutions**:
1. Implement event throttling/debouncing
2. Limit broadcasting to specific rooms
3. Consider Redis adapter for scaling
4. Profile and optimize event handlers
5. Implement pagination for active users list

## Security Considerations

### Authentication
- Users must be authenticated to connect
- Socket connections are tied to user sessions
- JWT tokens can be validated on socket connection

### Authorization
- Verify users can only edit their own tasks
- Check permissions before broadcasting updates
- Sanitize all user inputs before broadcasting

### Rate Limiting
- Implement rate limiting on socket events
- Prevent spam/abuse of real-time features
- Throttle rapid successive events

## Browser Compatibility

The real-time features work on all modern browsers:
- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Opera (latest)

**Fallback**: If WebSocket is not available, Socket.io automatically falls back to long-polling.

## Testing

### Manual Testing
1. Open app in two different browser windows
2. Log in as different users (or same user in different sessions)
3. Create/update/delete tasks in one window
4. Verify notifications appear in other window
5. Check editing indicators work correctly

### Automated Testing
```javascript
// Example test using socket.io-client
const io = require('socket.io-client');
const socket = io('http://localhost:5000');

socket.on('connect', () => {
  console.log('Connected');
  socket.emit('join', 'userId123');
});

socket.on('taskCreated', (data) => {
  console.log('Task created:', data);
  // Assert expected behavior
});
```

## Future Enhancements

Potential improvements for real-time features:

1. **Presence Indicators**: Show which users are viewing each task
2. **Typing Indicators**: Real-time typing indicators in comments
3. **Collaborative Editing**: Multiple users editing same task simultaneously
4. **Activity Feed**: Live feed of all team activities
5. **Video/Voice Chat**: Integrated communication for team collaboration
6. **Screen Sharing**: Share screens during task discussions
7. **Cursor Positions**: Show other users' cursor positions
8. **Undo/Redo Sync**: Synchronized undo/redo across users

## Resources

- [Socket.io Documentation](https://socket.io/docs/)
- [Socket.io Client API](https://socket.io/docs/v4/client-api/)
- [Socket.io Server API](https://socket.io/docs/v4/server-api/)
- [Scaling Socket.io](https://socket.io/docs/v4/using-multiple-nodes/)

## Support

For issues or questions about real-time features:
1. Check browser console for errors
2. Review server logs
3. Verify configuration settings
4. Test connection with simple Socket.io client
5. Refer to Socket.io documentation

For more help, see the main README.md or create an issue in the repository.
