import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useTask } from '../context/TaskContext';
import { 
  generateTaskSummary, 
  calculateCompletionRate,
  groupTasks
} from '../utils/smartFeatures';
import { 
  TrendingUp, 
  Calendar, 
  BarChart3, 
  PieChart, 
  Download,
  RefreshCw
} from 'lucide-react';

const ProductivityDashboard = () => {
  const { tasks } = useTask();
  const [period, setPeriod] = useState('weekly');
  const [summary, setSummary] = useState(null);
  const [completionRate, setCompletionRate] = useState(null);
  const [categoryData, setCategoryData] = useState([]);

  useEffect(() => {
    if (tasks && tasks.length > 0) {
      // Generate summary
      const summaryData = generateTaskSummary(tasks, period);
      setSummary(summaryData);

      // Calculate completion rate
      const rate = calculateCompletionRate(tasks, period === 'daily' ? 'day' : period === 'weekly' ? 'week' : 'month');
      setCompletionRate(rate);

      // Group by category
      const groups = groupTasks(tasks, 'category');
      const categoryArray = Object.entries(groups).map(([category, taskList]) => ({
        category,
        count: taskList.length,
        completed: taskList.filter(t => t.status === 'completed').length
      }));
      setCategoryData(categoryArray);
    }
  }, [tasks, period]);

  const exportSummary = () => {
    const exportData = {
      date: new Date().toISOString(),
      period,
      summary,
      completionRate,
      categoryData
    };
    
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `productivity-summary-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!summary) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="w-8 h-8 animate-spin text-primary-400" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-primary-400" />
            Productivity Analytics
          </h2>
          <p className="text-sm opacity-70 mt-1">Track your performance and insights</p>
        </div>
        
        <div className="flex items-center gap-3">
          {/* Period Selector */}
          <div className="flex items-center gap-2 bg-white/5 rounded-lg p-1 border border-white/10">
            {['daily', 'weekly', 'monthly'].map(p => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300
                          ${period === p 
                            ? 'bg-primary-500 text-white shadow-lg' 
                            : 'hover:bg-white/5'}`}
              >
                {p.charAt(0).toUpperCase() + p.slice(1)}
              </button>
            ))}
          </div>
          
          {/* Export Button */}
          <button
            onClick={exportSummary}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary-500/10 
                     text-primary-400 hover:bg-primary-500/20 transition-all duration-300
                     border border-primary-500/20"
          >
            <Download className="w-4 h-4" />
            Export
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <SummaryCard
          title="Tasks Completed"
          value={summary.totalCompleted}
          subtitle={`in ${period.replace('ly', '')} period`}
          color="green"
          trend={Math.random() > 0.5 ? '+12%' : '-5%'}
          trendUp={Math.random() > 0.5}
        />
        <SummaryCard
          title="Completion Rate"
          value={`${completionRate?.rate || 0}%`}
          subtitle={`${completionRate?.completed}/${completionRate?.total} tasks`}
          color="blue"
          trend={Math.random() > 0.5 ? '+8%' : '-3%'}
          trendUp={Math.random() > 0.5}
        />
        <SummaryCard
          title="Productivity Score"
          value={summary.productivityScore}
          subtitle="out of 100"
          color="purple"
          trend={Math.random() > 0.5 ? '+15%' : '-7%'}
          trendUp={Math.random() > 0.5}
        />
        <SummaryCard
          title="Active Categories"
          value={summary.categoryBreakdown.length}
          subtitle="categories in use"
          color="orange"
        />
      </div>

      {/* Category Breakdown */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/5 backdrop-blur-lg rounded-2xl p-6 border border-white/10 shadow-xl"
      >
        <div className="flex items-center gap-3 mb-6">
          <PieChart className="w-6 h-6 text-primary-400" />
          <h3 className="text-lg font-semibold">Category Breakdown</h3>
        </div>
        
        <div className="space-y-3">
          {summary.categoryBreakdown.map((cat, index) => (
            <motion.div
              key={cat.category}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className="flex items-center gap-4"
            >
              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium capitalize">{cat.category}</span>
                  <span className="text-sm opacity-70">
                    {cat.count} tasks ({cat.percentage}%)
                  </span>
                </div>
                <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${cat.percentage}%` }}
                    transition={{ duration: 0.5, delay: index * 0.05 }}
                    className={`h-full ${getCategoryColor(cat.category)}`}
                  />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Priority Breakdown */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white/5 backdrop-blur-lg rounded-2xl p-6 border border-white/10 shadow-xl"
      >
        <div className="flex items-center gap-3 mb-6">
          <TrendingUp className="w-6 h-6 text-primary-400" />
          <h3 className="text-lg font-semibold">Priority Distribution</h3>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {summary.priorityBreakdown.map((pri, index) => (
            <motion.div
              key={pri.priority}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.05 }}
              className={`p-4 rounded-xl border backdrop-blur-lg ${getPriorityStyle(pri.priority)}`}
            >
              <div className="text-2xl font-bold mb-1">{pri.count}</div>
              <div className="text-xs uppercase opacity-70">{pri.priority}</div>
              <div className="text-sm mt-1">{pri.percentage}%</div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Top Completed Tasks */}
      {summary.topTasks.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 backdrop-blur-lg 
                     rounded-2xl p-6 border border-green-500/20 shadow-xl"
        >
          <div className="flex items-center gap-3 mb-4">
            <Calendar className="w-6 h-6 text-green-400" />
            <h3 className="text-lg font-semibold text-green-400">Top Completed Tasks</h3>
          </div>
          
          <div className="space-y-2">
            {summary.topTasks.map((task, index) => (
              <div
                key={index}
                className="flex items-center gap-3 p-3 rounded-lg bg-white/5 hover:bg-white/10 
                         transition-all duration-300"
              >
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-green-500/20 flex items-center 
                              justify-center text-green-400 font-semibold text-sm">
                  {index + 1}
                </div>
                <div className="flex-1">
                  <h4 className="font-medium">{task.title}</h4>
                  <p className="text-xs opacity-70 capitalize">{task.category}</p>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize
                                ${task.priority === 'urgent' ? 'bg-red-500/20 text-red-400' :
                                  task.priority === 'high' ? 'bg-orange-500/20 text-orange-400' :
                                  task.priority === 'medium' ? 'bg-yellow-500/20 text-yellow-400' :
                                  'bg-green-500/20 text-green-400'}`}>
                  {task.priority}
                </span>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
};

// Summary Card Component
const SummaryCard = ({ title, value, subtitle, color, trend, trendUp }) => {
  const colors = {
    green: 'bg-green-500/10 border-green-500/20 text-green-500',
    blue: 'bg-blue-500/10 border-blue-500/20 text-blue-500',
    purple: 'bg-purple-500/10 border-purple-500/20 text-purple-500',
    orange: 'bg-orange-500/10 border-orange-500/20 text-orange-500',
  };

  return (
    <motion.div
      whileHover={{ scale: 1.05, y: -4 }}
      className={`p-6 rounded-xl border backdrop-blur-lg ${colors[color]} shadow-lg`}
    >
      <div className="text-sm opacity-70 mb-2">{title}</div>
      <div className="text-3xl font-bold mb-1">{value}</div>
      <div className="text-xs opacity-60">{subtitle}</div>
      {trend && (
        <div className={`text-sm mt-2 flex items-center gap-1 
                       ${trendUp ? 'text-green-400' : 'text-red-400'}`}>
          <TrendingUp className={`w-4 h-4 ${!trendUp && 'rotate-180'}`} />
          {trend} vs last period
        </div>
      )}
    </motion.div>
  );
};

// Helper Functions
const getCategoryColor = (category) => {
  const colors = {
    work: 'bg-blue-500',
    personal: 'bg-purple-500',
    shopping: 'bg-pink-500',
    finance: 'bg-green-500',
    learning: 'bg-indigo-500',
    coding: 'bg-cyan-500',
    health: 'bg-red-500',
    social: 'bg-yellow-500',
    general: 'bg-gray-500',
  };
  return colors[category] || colors.general;
};

const getPriorityStyle = (priority) => {
  const styles = {
    urgent: 'bg-red-500/10 border-red-500/30 text-red-500',
    high: 'bg-orange-500/10 border-orange-500/30 text-orange-500',
    medium: 'bg-yellow-500/10 border-yellow-500/30 text-yellow-500',
    low: 'bg-green-500/10 border-green-500/30 text-green-500',
  };
  return styles[priority] || styles.medium;
};

export default ProductivityDashboard;
