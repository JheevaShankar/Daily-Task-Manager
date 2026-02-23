import { useState, useEffect } from 'react';
import { X, Save, AlertCircle, Sparkles, Lightbulb, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTask } from '../context/TaskContext';
import { format } from 'date-fns';
import { suggestPriority, detectCategory, expandDescription } from '../utils/smartFeatures';

const TaskForm = ({ task, onClose }) => {
  const { createTask, updateTask } = useTask();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'Medium',
    status: 'Pending',
    dueDate: '',
    tags: '',
    category: '',
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [suggestions, setSuggestions] = useState({
    priority: null,
    category: null,
    description: null,
  });

  useEffect(() => {
    if (task) {
      setFormData({
        title: task.title,
        description: task.description || '',
        priority: task.priority,
        status: task.status,
        dueDate: format(new Date(task.dueDate), 'yyyy-MM-dd'),
        tags: task.tags?.join(', ') || '',
        category: task.category || '',
      });
    }
  }, [task]);

  // 🧠 Smart Suggestions Effect
  useEffect(() => {
    if (formData.title && formData.title.length > 3) {
      // Generate smart suggestions
      const taskData = {
        title: formData.title,
        description: formData.description,
        dueDate: formData.dueDate,
        tags: formData.tags.split(',').map(t => t.trim()),
      };

      const suggestedPriority = suggestPriority(taskData);
      const suggestedCategory = detectCategory(taskData);
      const suggestedDescription = expandDescription(formData.title);

      setSuggestions({
        priority: suggestedPriority !== formData.priority.toLowerCase() ? suggestedPriority : null,
        category: suggestedCategory !== formData.category ? suggestedCategory : null,
        description: !formData.description && suggestedDescription ? suggestedDescription : null,
      });
    } else {
      setSuggestions({ priority: null, category: null, description: null });
    }
  }, [formData.title, formData.dueDate, formData.tags]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: '',
      });
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    }
    
    if (!formData.dueDate) {
      newErrors.dueDate = 'Due date is required';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const taskData = {
      ...formData,
      tags: formData.tags
        .split(',')
        .map((tag) => tag.trim())
        .filter((tag) => tag !== ''),
    };

    let result;
    if (task) {
      result = await updateTask(task._id, taskData);
    } else {
      result = await createTask(taskData);
    }

    setLoading(false);
    if (result.success) {
      onClose();
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 perspective-container"
        onClick={onClose}
        style={{ perspective: '1000px' }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9, rotateX: -15, y: 50 }}
          animate={{ opacity: 1, scale: 1, rotateX: 0, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, rotateX: 15, y: 50 }}
          transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-slate-800 border border-slate-700 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-lg"
          style={{ transformStyle: 'preserve-3d' }}
        >
          <div className="p-6">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-2xl font-bold text-white">
                  {task ? 'Edit Task' : 'Create New Task'}
                </h2>
                <p className="text-sm text-slate-400 mt-1">
                  {task ? 'Update your task details' : 'Fill in the details to create a new task'}
                </p>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-slate-700 rounded-full transition-colors"
                type="button"
              >
                <X size={24} className="text-slate-400" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  className={`input ${errors.title ? 'border-red-500 focus:ring-red-500' : ''}`}
                  placeholder="Enter task title"
                />
                <AnimatePresence>
                  {errors.title && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="flex items-center gap-1 mt-2 text-red-400 text-sm"
                    >
                      <AlertCircle size={14} />
                      <span>{errors.title}</span>
                    </motion.div>
                  )}
                </AnimatePresence>
                
                {/* 🧠 Smart Priority Suggestion */}
                <AnimatePresence>
                  {suggestions.priority && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="flex items-center gap-2 mt-2"
                    >
                      <Sparkles className="w-4 h-4 text-purple-400" />
                      <span className="text-sm text-purple-400">AI suggests:</span>
                      <button
                        type="button"
                        onClick={() => setFormData({...formData, priority: suggestions.priority.charAt(0).toUpperCase() + suggestions.priority.slice(1)})}
                        className="px-3 py-1 rounded-full text-xs font-medium capitalize
                                 bg-purple-500/20 text-purple-400 hover:bg-purple-500/30
                                 transition-all duration-300 border border-purple-500/30"
                      >
                        {suggestions.priority} priority
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* 🏷️ Smart Category Suggestion */}
                <AnimatePresence>
                  {suggestions.category && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="flex items-center gap-2 mt-2"
                    >
                      <Zap className="w-4 h-4 text-blue-400" />
                      <span className="text-sm text-blue-400">Category:</span>
                      <button
                        type="button"
                        onClick={() => setFormData({...formData, category: suggestions.category})}
                        className="px-3 py-1 rounded-full text-xs font-medium capitalize
                                 bg-blue-500/20 text-blue-400 hover:bg-blue-500/30
                                 transition-all duration-300 border border-blue-500/30"
                      >
                        {suggestions.category}
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">
                Description
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                className="input"
                rows="3"
                placeholder="Enter task description"
              />
              
              {/* 🤖 Smart Description Suggestion */}
              <AnimatePresence>
                {suggestions.description && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="mt-2"
                  >
                    <button
                      type="button"
                      onClick={() => setFormData({...formData, description: suggestions.description})}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm
                               bg-green-500/10 text-green-400 hover:bg-green-500/20
                               transition-all duration-300 border border-green-500/20 w-full text-left"
                    >
                      <Lightbulb className="w-4 h-4 flex-shrink-0" />
                      <div>
                        <div className="font-medium mb-1">AI-generated description:</div>
                        <div className="text-xs opacity-80">{suggestions.description}</div>
                      </div>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">
                  Priority *
                </label>
                <select
                  name="priority"
                  value={formData.priority}
                  onChange={handleChange}
                  className="input"
                  required
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">
                  Status *
                </label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="input"
                  required
                >
                  <option value="Pending">Pending</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Due Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                name="dueDate"
                value={formData.dueDate}
                onChange={handleChange}
                className={`input ${errors.dueDate ? 'border-red-500 focus:ring-red-500' : ''}`}
              />
              <AnimatePresence>
                {errors.dueDate && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="flex items-center gap-1 mt-2 text-red-400 text-sm"
                  >
                    <AlertCircle size={14} />
                    <span>{errors.dueDate}</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">
                Tags (comma separated)
              </label>
              <input
                type="text"
                name="tags"
                value={formData.tags}
                onChange={handleChange}
                className="input"
                placeholder="e.g., work, urgent, personal"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">
                Category
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="input"
              >
                <option value="">Select a category</option>
                <option value="work">Work</option>
                <option value="personal">Personal</option>
                <option value="shopping">Shopping</option>
                <option value="finance">Finance</option>
                <option value="learning">Learning</option>
                <option value="coding">Coding</option>
                <option value="health">Health</option>
                <option value="social">Social</option>
                <option value="general">General</option>
              </select>
            </div>

            <div className="flex gap-3 pt-6 border-t border-slate-700">
              <motion.button
                type="submit"
                disabled={loading}
                whileHover={{ scale: loading ? 1 : 1.02 }}
                whileTap={{ scale: loading ? 1 : 0.98 }}
                className="flex-1 btn btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-all duration-200"
                style={{ transformStyle: 'preserve-3d' }}
              >
                {loading ? (
                  <>
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    >
                      <Save size={18} />
                    </motion.div>
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Save size={18} />
                    <span>{task ? 'Update Task' : 'Create Task'}</span>
                  </>
                )}
              </motion.button>
              <motion.button
                type="button"
                onClick={onClose}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="flex-1 btn btn-secondary flex items-center justify-center gap-2 transition-all duration-200"
                style={{ transformStyle: 'preserve-3d' }}
              >
                <X size={18} />
                <span>Cancel</span>
              </motion.button>
            </div>
          </form>
        </div>
      </motion.div>
    </motion.div>
  </AnimatePresence>
  );
};

export default TaskForm;
