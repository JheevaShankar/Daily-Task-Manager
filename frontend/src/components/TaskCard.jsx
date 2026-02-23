import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MoreVertical, Pencil, Trash2, Check, Flame, Zap, Pin, FileText, CheckCircle2, Rocket, Clock as ClockIcon, AlertCircle, Calendar, Tag as TagIcon } from 'lucide-react';
import { useTask } from '../context/TaskContext';
import { format, isPast, differenceInDays } from 'date-fns';
import ConfirmDialog from './ConfirmDialog';
import Tooltip from './Tooltip';
import EditingIndicator from './EditingIndicator';

const TaskCard = ({ task, onEdit, index = 0 }) => {
  const { updateTask, deleteTask } = useTask();
  const [showActions, setShowActions] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [tiltStyle, setTiltStyle] = useState({});

  // 3D Tilt Effect on Mouse Move
  const handleMouseMove = (e) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = ((y - centerY) / centerY) * -10;
    const rotateY = ((x - centerX) / centerX) * 10;

    setTiltStyle({
      transform: `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(10px)`,
      transition: 'none'
    });
  };

  const handleMouseLeave = () => {
    setTiltStyle({
      transform: 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0px)',
      transition: 'transform 0.5s cubic-bezier(0.23, 1, 0.32, 1)'
    });
  };

  const isOverdue = isPast(new Date(task.dueDate)) && task.status !== 'Completed';
  const daysUntilDue = differenceInDays(new Date(task.dueDate), new Date());
  const isCompleted = task.status === 'Completed';

  const getPriorityConfig = (priority) => {
    switch (priority) {
      case 'High':
        return {
          badge: 'bg-red-500/20 text-red-400 border border-red-500/30',
          icon: Flame,
          gradient: 'from-red-500/10 to-transparent'
        };
      case 'Medium':
        return {
          badge: 'bg-yellow-400/20 text-yellow-300 border border-yellow-400/30',
          icon: Zap,
          gradient: 'from-yellow-400/10 to-transparent'
        };
      case 'Low':
        return {
          badge: 'bg-green-500/20 text-green-400 border border-green-500/30',
          icon: Pin,
          gradient: 'from-green-500/10 to-transparent'
        };
      default:
        return {
          badge: 'bg-slate-700 text-slate-300 border border-slate-600',
          icon: FileText,
          gradient: 'from-slate-800/10 to-transparent'
        };
    }
  };

  const getStatusConfig = (status) => {
    switch (status) {
      case 'Completed':
        return {
          badge: 'bg-green-500/20 text-green-400 border border-green-500/30',
          icon: CheckCircle2,
          dot: 'bg-green-500'
        };
      case 'In Progress':
        return {
          badge: 'bg-sky-400/20 text-sky-400 border border-sky-400/30',
          icon: Rocket,
          dot: 'bg-sky-400'
        };
      case 'Pending':
        return {
          badge: 'bg-yellow-400/20 text-yellow-300 border border-yellow-400/30',
          icon: ClockIcon,
          dot: 'bg-yellow-400'
        };
      default:
        return {
          badge: 'bg-slate-700 text-slate-400 border border-slate-600',
          icon: FileText,
          dot: 'bg-slate-400'
        };
    }
  };

  const priorityConfig = getPriorityConfig(task.priority);
  const statusConfig = getStatusConfig(task.status);

  const handleStatusChange = async (newStatus) => {
    await updateTask(task._id, { ...task, status: newStatus });
  };

  const handleDelete = async () => {
    await deleteTask(task._id);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -100 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={tiltStyle}
      className={`relative overflow-hidden rounded-2xl bg-slate-800 border border-slate-700
                 shadow-sm hover:shadow-md transition-all duration-200 hover:scale-[1.01]
                 ${isCompleted ? 'opacity-70' : ''}`}
    >
      {/* Priority Gradient Background */}
      <div className={`absolute inset-0 bg-gradient-to-br ${priorityConfig.gradient} opacity-50`}></div>
      
      {/* Status Dot Indicator */}
      <div className={`absolute top-0 left-0 w-1 h-full ${statusConfig.dot}`}></div>

      {/* Content */}
      <div className="relative p-5">
        {/* Header: Title & Actions */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex-1">
            {/* Editing Indicator */}
            <div className="mb-2">
              <EditingIndicator taskId={task._id} />
            </div>
            
            <h3 className={`text-lg font-semibold mb-1 ${isCompleted ? 'line-through text-slate-500' : 'text-white'}`}>
              {task.title}
            </h3>
          </div>

          {/* Actions Dropdown */}
          <div className="relative flex-shrink-0">
            <Tooltip content="More actions">
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowActions(!showActions)}
                className="p-2 hover:bg-slate-700 rounded-lg transition-colors"
              >
                <MoreVertical size={20} className="text-slate-400" />
              </motion.button>
            </Tooltip>

            <AnimatePresence>
              {showActions && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setShowActions(false)} />
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: -10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: -10 }}
                    className="absolute right-0 mt-2 w-48 bg-slate-800 rounded-lg shadow-xl z-20 
                             border border-slate-700 overflow-hidden"
                  >
                    <button
                      onClick={() => { onEdit(task); setShowActions(false); }}
                      className="w-full px-4 py-3 text-left text-sm hover:bg-slate-700 
                               text-slate-200 flex items-center gap-2 transition-colors"
                    >
                      <Pencil size={16} />
                      Edit Task
                    </button>
                    <div className="border-t border-slate-700"></div>
                    <button
                      onClick={() => { setShowDeleteDialog(true); setShowActions(false); }}
                      className="w-full px-4 py-3 text-left text-sm hover:bg-red-500/10 
                               text-red-400 flex items-center gap-2 transition-colors"
                    >
                      <Trash2 size={16} />
                      Delete
                    </button>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Description */}
        {task.description && (
          <p className={`text-sm mb-4 line-clamp-2 ${isCompleted ? 'text-slate-500' : 'text-slate-400'}`}>
            {task.description}
          </p>
        )}

        {/* Badges Row */}
        <div className="flex flex-wrap gap-2 mb-4">
          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${priorityConfig.badge}`}>
            <priorityConfig.icon size={14} />
            <span>{task.priority}</span>
          </span>
          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${statusConfig.badge}`}>
            <statusConfig.icon size={14} />
            <span>{task.status}</span>
          </span>
          {isOverdue && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium 
                       bg-red-500/20 text-red-400 border border-red-500/30"
            >
              <AlertCircle size={14} />
              <span>Overdue</span>
            </motion.span>
          )}
        </div>

        {/* Tags */}
        {task.tags && task.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {task.tags.slice(0, 3).map((tag, i) => (
              <span
                key={i}
                className="px-2 py-1 bg-slate-700 text-slate-300 
                         text-xs rounded-md border border-slate-600"
              >
                #{tag}
              </span>
            ))}
            {task.tags.length > 3 && (
              <span className="px-2 py-1 text-xs text-slate-400">
                +{task.tags.length - 3} more
              </span>
            )}
          </div>
        )}

        {/* Footer: Due Date & Actions */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-700">
          <div className="flex items-center gap-2">
            <Calendar size={16} className="text-slate-400" />
            <span className={`text-xs ${isOverdue ? 'text-red-400 font-medium' : 'text-slate-300'}`}>
              {format(new Date(task.dueDate), 'MMM dd, yyyy')}
              {daysUntilDue >= 0 && daysUntilDue <= 7 && !isCompleted && (
                <span className="ml-1 text-yellow-400">
                  ({daysUntilDue === 0 ? 'Today' : daysUntilDue === 1 ? 'Tomorrow' : `${daysUntilDue}d left`})
                </span>
              )}
            </span>
          </div>

          {/* Quick Action Button */}
          {!isCompleted && (
            <Tooltip content="Mark as complete">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleStatusChange('Completed')}
                className="px-3 py-1.5 bg-green-500/20 hover:bg-green-500/30
                         text-green-400 text-xs font-medium rounded-lg 
                         transition-all duration-200 flex items-center gap-1"
              >
                <Check size={14} />
                Complete
              </motion.button>
            </Tooltip>
          )}
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        onConfirm={handleDelete}
        title="Delete Task"
        message={`Are you sure you want to delete "${task.title}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
      />
    </motion.div>
  );
};

export default TaskCard;
