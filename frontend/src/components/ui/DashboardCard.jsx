import { motion } from 'framer-motion';

/**
 * Reusable Dashboard Card Component
 * Supports all themes: Dark, Glass, and Neon
 */
const DashboardCard = ({ 
  children, 
  title,
  subtitle,
  icon: Icon,
  action,
  className = '',
  hoverable = true,
  ...props 
}) => {
  const baseClasses = `
    bg-slate-800 border border-slate-700 
    rounded-2xl shadow-sm p-5
    transition-all duration-200
  `;

  const hoverClasses = hoverable ? 'hover:shadow-md hover:scale-[1.01]' : '';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`${baseClasses} ${hoverClasses} ${className}`}
      {...props}
    >
      {/* Header */}
      {(title || Icon || action) && (
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            {Icon && (
              <div className="p-2 bg-sky-400/10 rounded-lg">
                <Icon size={20} className="text-sky-400" />
              </div>
            )}
            <div>
              {title && (
                <h3 className="text-lg font-semibold text-white">{title}</h3>
              )}
              {subtitle && (
                <p className="text-sm text-slate-400">{subtitle}</p>
              )}
            </div>
          </div>
          {action && <div>{action}</div>}
        </div>
      )}

      {/* Content */}
      <div>{children}</div>
    </motion.div>
  );
};

export default DashboardCard;
