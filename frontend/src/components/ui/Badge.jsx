/**
 * Reusable Badge Component
 * Supports all themes: Dark, Glass, and Neon
 */
const Badge = ({ 
  children, 
  variant = 'default',
  size = 'md',
  icon: Icon,
  className = '',
}) => {
  // Variant styles
  const variants = {
    default: 'bg-slate-700 text-slate-200 border-slate-600',
    primary: 'bg-sky-400/10 text-sky-400 border-sky-400/20',
    success: 'bg-green-500/10 text-green-400 border-green-500/20',
    warning: 'bg-yellow-400/10 text-yellow-400 border-yellow-400/20',
    danger: 'bg-red-500/10 text-red-400 border-red-500/20',
    purple: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
  };

  // Size styles
  const sizes = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-xs px-2.5 py-1',
    lg: 'text-sm px-3 py-1.5',
  };

  return (
    <span className={`
      inline-flex items-center gap-1 
      rounded-full font-medium border
      transition-all duration-200
      ${variants[variant]}
      ${sizes[size]}
      ${className}
    `}>
      {Icon && <Icon size={12} />}
      {children}
    </span>
  );
};

export default Badge;
