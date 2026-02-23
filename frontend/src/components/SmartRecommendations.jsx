import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useTask } from '../context/TaskContext';
import { 
  getSmartRecommendations, 
  predictOverdueRisk,
  calculateProductivityScore,
  generateTaskSummary
} from '../utils/smartFeatures';
import { 
  Brain, 
  TrendingUp, 
  AlertCircle, 
  CheckCircle2, 
  Clock, 
  Zap,
  Target,
  Award
} from 'lucide-react';

const SmartRecommendations = () => {
  const { tasks } = useTask();
  const [recommendations, setRecommendations] = useState(null);
  const [productivityScore, setProductivityScore] = useState(0);
  const [atRiskTasks, setAtRiskTasks] = useState([]);

  useEffect(() => {
    if (tasks && tasks.length > 0) {
      // Get smart recommendations
      const recs = getSmartRecommendations(tasks);
      setRecommendations(recs);

      // Calculate productivity score
      const completedTasks = tasks.filter(t => t.status === 'completed');
      const score = calculateProductivityScore(completedTasks, tasks);
      setProductivityScore(score);

      // Find at-risk tasks
      const risks = tasks
        .map(task => ({
          ...task,
          riskData: predictOverdueRisk(task)
        }))
        .filter(t => ['high', 'critical', 'overdue'].includes(t.riskData.risk))
        .sort((a, b) => b.riskData.score - a.riskData.score);
      
      setAtRiskTasks(risks);
    }
  }, [tasks]);

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-500';
    if (score >= 60) return 'text-blue-500';
    if (score >= 40) return 'text-yellow-500';
    return 'text-red-500';
  };

  const getScoreBgColor = (score) => {
    if (score >= 80) return 'bg-green-500/10';
    if (score >= 60) return 'bg-blue-500/10';
    if (score >= 40) return 'bg-yellow-500/10';
    return 'bg-red-500/10';
  };

  const getRiskColor = (risk) => {
    switch (risk) {
      case 'overdue': return 'text-red-600';
      case 'critical': return 'text-red-500';
      case 'high': return 'text-orange-500';
      case 'medium': return 'text-yellow-500';
      default: return 'text-green-500';
    }
  };

  const getRiskBg = (risk) => {
    switch (risk) {
      case 'overdue': return 'bg-red-500/10 border-red-500/30';
      case 'critical': return 'bg-red-500/10 border-red-500/20';
      case 'high': return 'bg-orange-500/10 border-orange-500/20';
      case 'medium': return 'bg-yellow-500/10 border-yellow-500/20';
      default: return 'bg-green-500/10 border-green-500/20';
    }
  };

  return (
    <div className="space-y-6">
      {/* Productivity Score Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`p-6 rounded-2xl border ${getScoreBgColor(productivityScore)} ${getScoreColor(productivityScore)} 
                   backdrop-blur-lg shadow-xl`}
      >
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Award className="w-6 h-6" />
              <h3 className="text-lg font-semibold">Productivity Score</h3>
            </div>
            <p className="text-sm opacity-70">Your overall performance</p>
          </div>
          <div className="text-right">
            <div className={`text-5xl font-bold ${getScoreColor(productivityScore)}`}>
              {productivityScore}
            </div>
            <div className="text-sm opacity-70 mt-1">out of 100</div>
          </div>
        </div>
        
        {/* Progress bar */}
        <div className="mt-4 h-2 bg-white/10 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${productivityScore}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className={`h-full ${getScoreColor(productivityScore).replace('text-', 'bg-')}`}
          />
        </div>
      </motion.div>

      {/* Smart Recommendations */}
      {recommendations && recommendations.recommendations.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-blue-500/10 to-purple-500/10 backdrop-blur-lg 
                     rounded-2xl p-6 border border-blue-500/20 shadow-xl"
        >
          <div className="flex items-center gap-3 mb-4">
            <Brain className="w-6 h-6 text-blue-400" />
            <h3 className="text-lg font-semibold text-blue-400">AI Recommendations</h3>
          </div>
          
          <p className="text-sm opacity-80 mb-4">{recommendations.message}</p>
          
          <div className="space-y-3">
            {recommendations.recommendations.map((rec, index) => (
              <motion.div
                key={rec.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex items-start gap-3 p-3 rounded-lg bg-white/5 hover:bg-white/10 
                         transition-all duration-300 border border-white/10"
              >
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-500/20 flex items-center 
                              justify-center text-blue-400 font-semibold text-sm">
                  {index + 1}
                </div>
                <div className="flex-1">
                  <h4 className="font-medium mb-1">{rec.title}</h4>
                  <p className="text-xs opacity-70">{rec.reason}</p>
                  {rec.dueDate && (
                    <div className="flex items-center gap-1 mt-1 text-xs opacity-60">
                      <Clock className="w-3 h-3" />
                      {new Date(rec.dueDate).toLocaleDateString()}
                    </div>
                  )}
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize
                                ${rec.priority === 'urgent' ? 'bg-red-500/20 text-red-400' :
                                  rec.priority === 'high' ? 'bg-orange-500/20 text-orange-400' :
                                  rec.priority === 'medium' ? 'bg-yellow-500/20 text-yellow-400' :
                                  'bg-green-500/20 text-green-400'}`}>
                  {rec.priority}
                </span>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* At-Risk Tasks Warning */}
      {atRiskTasks.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gradient-to-br from-red-500/10 to-orange-500/10 backdrop-blur-lg 
                     rounded-2xl p-6 border border-red-500/20 shadow-xl"
        >
          <div className="flex items-center gap-3 mb-4">
            <AlertCircle className="w-6 h-6 text-red-400" />
            <h3 className="text-lg font-semibold text-red-400">At-Risk Tasks</h3>
          </div>
          
          <p className="text-sm opacity-80 mb-4">
            {atRiskTasks.length} task{atRiskTasks.length > 1 ? 's' : ''} need{atRiskTasks.length === 1 ? 's' : ''} your attention
          </p>
          
          <div className="space-y-2">
            {atRiskTasks.slice(0, 5).map((task, index) => (
              <motion.div
                key={task._id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className={`p-3 rounded-lg border ${getRiskBg(task.riskData.risk)} 
                          hover:scale-[1.02] transition-all duration-300`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <h4 className="font-medium mb-1">{task.title}</h4>
                    <div className="flex items-center gap-2 text-xs opacity-70">
                      {task.dueDate && (
                        <>
                          <Clock className="w-3 h-3" />
                          Due: {new Date(task.dueDate).toLocaleDateString()}
                          {task.riskData.daysUntilDue !== undefined && (
                            <span className={getRiskColor(task.riskData.risk)}>
                              ({task.riskData.daysUntilDue < 0 
                                ? `${Math.abs(task.riskData.daysUntilDue)} days overdue` 
                                : `${task.riskData.daysUntilDue} days left`})
                            </span>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold uppercase
                                  ${getRiskColor(task.riskData.risk)} ${getRiskBg(task.riskData.risk)}`}>
                    {task.riskData.risk}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Quick Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={CheckCircle2}
          label="Completed"
          value={tasks.filter(t => t.status === 'completed').length}
          color="green"
        />
        <StatCard
          icon={Clock}
          label="In Progress"
          value={tasks.filter(t => t.status === 'in-progress').length}
          color="blue"
        />
        <StatCard
          icon={Target}
          label="Pending"
          value={tasks.filter(t => t.status === 'pending').length}
          color="yellow"
        />
        <StatCard
          icon={AlertCircle}
          label="At Risk"
          value={atRiskTasks.length}
          color="red"
        />
      </div>
    </div>
  );
};

// Stat Card Component
const StatCard = ({ icon: Icon, label, value, color }) => {
  const colors = {
    green: 'text-green-500 bg-green-500/10 border-green-500/20',
    blue: 'text-blue-500 bg-blue-500/10 border-blue-500/20',
    yellow: 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20',
    red: 'text-red-500 bg-red-500/10 border-red-500/20',
  };

  return (
    <motion.div
      whileHover={{ scale: 1.05, y: -4 }}
      className={`p-4 rounded-xl border backdrop-blur-lg ${colors[color]} shadow-lg`}
    >
      <Icon className="w-5 h-5 mb-2" />
      <div className="text-2xl font-bold mb-1">{value}</div>
      <div className="text-xs opacity-70">{label}</div>
    </motion.div>
  );
};

export default SmartRecommendations;
