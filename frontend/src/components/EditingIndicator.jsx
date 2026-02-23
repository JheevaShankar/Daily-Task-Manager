import { useSocket } from '../context/SocketContext';
import { Edit3 } from 'lucide-react';
import { motion } from 'framer-motion';

const EditingIndicator = ({ taskId }) => {
  const { editingUsers } = useSocket();
  const editingUser = editingUsers[taskId];

  if (!editingUser) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-amber-500/10 border border-amber-500/20"
    >
      <Edit3 className="w-3 h-3 text-amber-400 animate-pulse" />
      <span className="text-xs font-medium text-amber-400">
        {editingUser.userName} is editing...
      </span>
    </motion.div>
  );
};

export default EditingIndicator;
