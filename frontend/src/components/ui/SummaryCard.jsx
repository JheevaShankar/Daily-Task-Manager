import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';

/**
 * Reusable Summary Card Component for metrics and stats
 * Supports color variations and trend indicators
 */
const SummaryCard = ({ 
  title,
  value,
  icon: Icon,
  color = 'blue',
  trend,
  description,
  className = '',
  index = 0,
}) => {
  // Color variants
  const colors = {
    blue: {
      bg: 'bg-sky-400/10',
      border: 'border-sky-400/20',
      icon: 'bg-sky-400 text-slate-900',
      text: 'text-sky-400',
    },
    green: {
      bg: 'bg-green-500/10',
      border: 'border-green-500/20',
      icon: 'bg-green-500 text-white',
      text: 'text-green-400',
    },
    yellow: {
      bg: 'bg-yellow-400/10',
      border: 'border-yellow-400/20',
      icon: 'bg-yellow-400 text-slate-900',
      text: 'text-yellow-400',
    },
    red: {
      bg: 'bg-red-500/10',
      border: 'border-red-500/20',
      icon: 'bg-red-500 text-white',
      text: 'text-red-400',
    },
    purple: {
      bg: 'bg-purple-500/10',
      border: 'border-purple-500/20',
      icon: 'bg-purple-500 text-white',
      text: 'text-purple-400',
    },
  };

  const colorScheme = colors[color] || colors.blue;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className={`
        ${colorScheme.bg} ${colorScheme.border}
        border rounded-2xl p-5
        transition-all duration-200
        hover:scale-[1.02] hover:shadow-lg
        ${className}
      `}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-slate-400 mb-1">
            {title}
          </p>
          <div className="flex items-baseline gap-2">
            <h3 className={`text-3xl font-bold ${colorScheme.text}`}>
              {value}
            </h3>
            {trend && (
              <div className={`flex items-center gap-1 text-xs font-medium ${
                trend.direction === 'up' ? 'text-green-400' : 'text-red-400'
              }`}>
                {trend.direction === 'up' ? (
                  <TrendingUp size={14} />
                ) : (
                  <TrendingDown size={14} />
                )}
                <span>{trend.value}</span>
              </div>
            )}
          </div>
          {description && (
            <p className="text-xs text-slate-400 mt-2">
              {description}
            </p>
          )}
        </div>
        {Icon && (
          <div className={`p-3 rounded-xl ${colorScheme.icon} shadow-lg`}>
            <Icon size={24} strokeWidth={2} />
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default SummaryCard;
