import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ClipboardList, CheckCircle2, Hourglass, AlertCircle, Plus, Brain, TrendingUp } from 'lucide-react';
import { useTask } from '../context/TaskContext';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import StatsCard from '../components/StatsCard';
import FilterBar from '../components/FilterBar';
import TaskList from '../components/TaskList';
import TaskForm from '../components/TaskForm';
import SkeletonLoader from '../components/SkeletonLoader';
import Tooltip from '../components/Tooltip';
import SmartRecommendations from '../components/SmartRecommendations';
import ProductivityDashboard from '../components/ProductivityDashboard';
import TutorialOverlay from '../components/TutorialOverlay';
import useKeyboardShortcuts from '../hooks/useKeyboardShortcuts';

const Dashboard = () => {
  const { tasks, stats, loading, filters, updateFilters } = useTask();
  const [activeTab, setActiveTab] = useState('all');
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [showSmartView, setShowSmartView] = useState(false);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [showTutorial, setShowTutorial] = useState(false);

  // Check if user has seen tutorial
  useEffect(() => {
    const hasSeenTutorial = localStorage.getItem('hasSeenTutorial');
    if (!hasSeenTutorial) {
      // Show tutorial after a short delay
      setTimeout(() => setShowTutorial(true), 1000);
    }
  }, []);

  const handleTutorialComplete = () => {
    setShowTutorial(false);
    localStorage.setItem('hasSeenTutorial', 'true');
  };

  // Keyboard shortcuts
  useKeyboardShortcuts([
    {
      keys: { ctrl: true, key: 'n' },
      callback: () => {
        if (!showTaskForm) {
          handleCreateTask();
        }
      }
    },
    {
      keys: { key: 'Escape' },
      callback: () => {
        if (showTaskForm) {
          handleCloseForm();
        }
      },
      preventDefault: false
    }
  ]);

  // Update filters based on active tab
  useEffect(() => {
    switch (activeTab) {
      case 'pending':
        updateFilters({ status: 'Pending' });
        break;
      case 'inProgress':
        updateFilters({ status: 'In Progress' });
        break;
      case 'completed':
        updateFilters({ status: 'Completed' });
        break;
      default:
        updateFilters({ status: 'all' });
    }
  }, [activeTab]);

  const handleCreateTask = () => {
    setSelectedTask(null);
    setShowTaskForm(true);
  };

  const handleEditTask = (task) => {
    setSelectedTask(task);
    setShowTaskForm(true);
  };

  const handleCloseForm = () => {
    setShowTaskForm(false);
    setSelectedTask(null);
  };

  return (
    <div className="min-h-screen bg-slate-900">
      <Header title="Dashboard" />

      <div className="flex">
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] mx-auto w-full">
          {/* Smart Features Toggle */}
          <div className="flex flex-wrap gap-3 mb-6">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowSmartView(!showSmartView)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all duration-300
                         ${showSmartView 
                           ? 'bg-purple-500 text-white shadow-lg shadow-purple-500/50' 
                           : 'bg-purple-500/10 text-purple-400 hover:bg-purple-500/20 border border-purple-500/30'}`}
            >
              <Brain className="w-5 h-5" />
              <span className="font-medium">AI Insights</span>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowAnalytics(!showAnalytics)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all duration-300
                         ${showAnalytics 
                           ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/50' 
                           : 'bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 border border-blue-500/30'}`}
            >
              <TrendingUp className="w-5 h-5" />
              <span className="font-medium">Analytics</span>
            </motion.button>
          </div>

          {/* Smart Recommendations Section */}
          {showSmartView && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-8"
            >
              <SmartRecommendations />
            </motion.div>
          )}

          {/* Productivity Analytics Section */}
          {showAnalytics && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-8"
            >
              <ProductivityDashboard />
            </motion.div>
          )}

          {/* Stats Cards */}
          <div className="stats-cards grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
            <StatsCard
              title="Total Tasks"
              value={stats.totalTasks}
              icon={ClipboardList}
              color="bg-blue-100 dark:bg-blue-900"
              description="All tasks in your workspace"
            />
            <StatsCard
              title="Completed"
              value={stats.completedTasks}
              icon={CheckCircle2}
              color="bg-green-100 dark:bg-green-900"
              description="Tasks you've finished"
            />
            <StatsCard
              title="Pending"
              value={stats.pendingTasks}
              icon={Hourglass}
              color="bg-yellow-100 dark:bg-yellow-900"
              description="Tasks waiting to start"
            />
            <StatsCard
              title="Overdue"
              value={stats.overdueTasks}
              icon={AlertCircle}
              color="bg-red-100 dark:bg-red-900"
              description="Tasks past due date"
            />
          </div>

          {/* Create Task Button */}
          <div className="mb-6">
            <Tooltip content="Create a new task (Ctrl+N)">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleCreateTask}
                data-tutorial="new-task-btn"
                className="btn btn-primary flex items-center gap-2 transition-all duration-200 ease-in-out"
                style={{ transformStyle: 'preserve-3d' }}
              >
                <Plus size={20} strokeWidth={2} />
                <span className="font-semibold">Create New Task</span>
              </motion.button>
            </Tooltip>
          </div>

          {/* Filter Bar */}
          <FilterBar />

          {/* Task List */}
          {loading ? (
            <div>
              <div className="mb-4">
                <div className="h-4 w-32 bg-slate-700 rounded animate-pulse"></div>
              </div>
              <SkeletonLoader count={6} />
            </div>
          ) : (
            <div>
              {/* Results Count */}
              {tasks.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mb-4 flex items-center justify-between"
                >
                  <p className="text-sm text-slate-400">
                    Showing <span className="font-semibold text-white">{tasks.length}</span> task{tasks.length !== 1 ? 's' : ''}
                  </p>
                </motion.div>
              )}
              <TaskList tasks={tasks} onEdit={handleEditTask} />
            </div>
          )}
        </main>
      </div>

      {/* Task Form Modal */}
      {showTaskForm && (
        <TaskForm task={selectedTask} onClose={handleCloseForm} />
      )}

      {/* Tutorial Overlay */}
      {showTutorial && (
        <TutorialOverlay onComplete={handleTutorialComplete} />
      )}
    </div>
  );
};

export default Dashboard;
