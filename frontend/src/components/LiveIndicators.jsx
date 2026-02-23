import { useSocket } from '../context/SocketContext';
import { Users, Wifi, WifiOff } from 'lucide-react';
import { motion } from 'framer-motion';

const LiveIndicators = () => {
  const { isConnected, activeUsers } = useSocket();

  return (
    <div className="flex items-center gap-4">
      {/* Connection Status */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex items-center gap-2"
      >
        {isConnected ? (
          <div className="flex items-center gap-1.5 text-green-400" title="Real-time updates active">
            <Wifi className="w-4 h-4" />
            <span className="text-xs font-medium hidden sm:inline">Live</span>
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 text-slate-500" title="Reconnecting...">
            <WifiOff className="w-4 h-4" />
            <span className="text-xs font-medium hidden sm:inline">Offline</span>
          </div>
        )}
      </motion.div>

      {/* Active Users Count */}
      {isConnected && activeUsers.length > 0 && (
        <motion.div
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-sky-500/10 border border-sky-500/20"
          title={`${activeUsers.length} active user${activeUsers.length !== 1 ? 's' : ''}`}
        >
          <Users className="w-4 h-4 text-sky-400" />
          <span className="text-xs font-semibold text-sky-400">
            {activeUsers.length}
          </span>
        </motion.div>
      )}
    </div>
  );
};

export default LiveIndicators;
