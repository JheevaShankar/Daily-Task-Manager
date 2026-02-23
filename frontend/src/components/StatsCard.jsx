import { motion } from 'framer-motion';

const StatsCard = ({ title, value, icon: Icon, color, trend, description }) => {
  // Color variants for different card types
  const colorVariants = {
    'bg-blue-100 dark:bg-blue-900': {
      bg: 'bg-sky-400/10',
      icon: 'bg-sky-400',
      text: 'text-sky-400',
      border: 'border-sky-400/20'
    },
    'bg-green-100 dark:bg-green-900': {
      bg: 'bg-green-500/10',
      icon: 'bg-green-500',
      text: 'text-green-500',
      border: 'border-green-500/20'
    },
    'bg-yellow-100 dark:bg-yellow-900': {
      bg: 'bg-yellow-400/10',
      icon: 'bg-yellow-400',
      text: 'text-yellow-400',
      border: 'border-yellow-400/20'
    },
    'bg-red-100 dark:bg-red-900': {
      bg: 'bg-red-500/10',
      icon: 'bg-red-500',
      text: 'text-red-500',
      border: 'border-red-500/20'
    }
  };

  const variant = colorVariants[color] || colorVariants['bg-blue-100 dark:bg-blue-900'];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      whileHover={{ 
        y: -8, 
        scale: 1.02,
        transition: { duration: 0.3 } 
      }}
      className={`relative overflow-hidden rounded-2xl bg-slate-800 border border-slate-700
                 shadow-sm hover:shadow-md transition-all duration-200 p-5`}
      style={{ transformStyle: 'preserve-3d' }}
    >
      {/* Background Pattern */}
      <div className={`absolute inset-0 ${variant.bg} opacity-50`}>
        <div className="absolute -right-4 -top-4 w-24 h-24 rounded-full bg-current opacity-10"></div>
        <div className="absolute -right-8 -bottom-8 w-32 h-32 rounded-full bg-current opacity-10"></div>
      </div>

      {/* Content */}
      <div className="relative flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-slate-400 mb-2">
            {title}
          </p>
          <p className={`text-4xl font-bold ${variant.text} mb-1`}>
            {value}
          </p>
          {description && (
            <p className="text-xs text-slate-500 mt-2">
              {description}
            </p>
          )}
        </div>

        {/* Icon */}
        <motion.div
          whileHover={{ 
            scale: 1.15, 
            rotate: 10,
            transition: { duration: 0.3 }
          }}
          className={`w-14 h-14 rounded-xl ${variant.icon} flex items-center justify-center 
                     text-slate-900 shadow-sm`}
          style={{ transformStyle: 'preserve-3d' }}
        >
          {Icon && <Icon size={28} strokeWidth={2} />}
        </motion.div>
      </div>

      {/* Trend Indicator (optional) */}
      {trend && (
        <div className="mt-4 flex items-center gap-1">
          <svg 
            className={`w-4 h-4 ${trend.direction === 'up' ? 'text-green-500 rotate-0' : 'text-red-500 rotate-180'}`} 
            fill="currentColor" 
            viewBox="0 0 20 20"
          >
            <path fillRule="evenodd" d="M5.293 7.707a1 1 0 010-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 01-1.414 1.414L11 5.414V17a1 1 0 11-2 0V5.414L6.707 7.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
          </svg>
          <span className={`text-xs font-medium ${trend.direction === 'up' ? 'text-green-600' : 'text-red-600'}`}>
            {trend.value}
          </span>
          <span className="text-xs text-slate-400">vs last week</span>
        </div>
      )}
    </motion.div>
  );
};

export default StatsCard;
