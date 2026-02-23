import { createContext, useContext, useEffect, useState } from 'react';
import io from 'socket.io-client';
import { useAuth } from './AuthContext';
import { toast } from 'react-hot-toast';

const SocketContext = createContext(null);

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [activeUsers, setActiveUsers] = useState([]);
  const [editingUsers, setEditingUsers] = useState({}); // { taskId: { userId, userName } }
  const { user } = useAuth();

  useEffect(() => {
    if (!user) {
      // Disconnect if user logs out
      if (socket) {
        socket.disconnect();
        setSocket(null);
        setIsConnected(false);
      }
      return;
    }

    // Connect to Socket.io server
    const SOCKET_URL = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';
    const newSocket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    newSocket.on('connect', () => {
      console.log('Socket.io connected');
      setIsConnected(true);
      // Join user's personal room
      newSocket.emit('join', user._id || user.id);
    });

    newSocket.on('disconnect', () => {
      console.log('Socket.io disconnected');
      setIsConnected(false);
    });

    newSocket.on('connect_error', (error) => {
      console.error('Socket.io connection error:', error);
      setIsConnected(false);
    });

    // Real-time event listeners
    newSocket.on('activeUsers', (users) => {
      setActiveUsers(users);
    });

    newSocket.on('userEditing', ({ taskId, userId, userName }) => {
      setEditingUsers(prev => ({
        ...prev,
        [taskId]: { userId, userName },
      }));
    });

    newSocket.on('userStoppedEditing', ({ taskId }) => {
      setEditingUsers(prev => {
        const updated = { ...prev };
        delete updated[taskId];
        return updated;
      });
    });

    newSocket.on('taskUpdated', ({ task, updatedBy }) => {
      if (updatedBy !== user._id && updatedBy !== user.id) {
        toast.success(`Task "${task.title}" was updated`, {
          icon: '📝',
          duration: 3000,
        });
      }
    });

    newSocket.on('taskCreated', ({ task, createdBy }) => {
      if (createdBy !== user._id && createdBy !== user.id) {
        toast.success(`New task created: "${task.title}"`, {
          icon: '✨',
          duration: 3000,
        });
      }
    });

    newSocket.on('taskDeleted', ({ taskTitle, deletedBy }) => {
      if (deletedBy !== user._id && deletedBy !== user.id) {
        toast.info(`Task "${taskTitle}" was deleted`, {
          icon: '🗑️',
          duration: 3000,
        });
      }
    });

    setSocket(newSocket);

    // Cleanup on unmount
    return () => {
      newSocket.disconnect();
    };
  }, [user]);

  // Helper functions
  const emitTaskEditing = (taskId) => {
    if (socket && user) {
      socket.emit('userEditing', {
        taskId,
        userId: user._id || user.id,
        userName: user.name,
      });
    }
  };

  const emitTaskStoppedEditing = (taskId) => {
    if (socket) {
      socket.emit('userStoppedEditing', { taskId });
    }
  };

  const emitTaskUpdate = (task) => {
    if (socket && user) {
      socket.emit('taskUpdated', {
        task,
        updatedBy: user._id || user.id,
      });
    }
  };

  const emitTaskCreated = (task) => {
    if (socket && user) {
      socket.emit('taskCreated', {
        task,
        createdBy: user._id || user.id,
      });
    }
  };

  const emitTaskDeleted = (taskTitle) => {
    if (socket && user) {
      socket.emit('taskDeleted', {
        taskTitle,
        deletedBy: user._id || user.id,
      });
    }
  };

  const value = {
    socket,
    isConnected,
    activeUsers,
    editingUsers,
    emitTaskEditing,
    emitTaskStoppedEditing,
    emitTaskUpdate,
    emitTaskCreated,
    emitTaskDeleted,
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};
