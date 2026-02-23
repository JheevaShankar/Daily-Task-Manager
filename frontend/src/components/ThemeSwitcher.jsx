import { useState, useRef, useEffect } from 'react';
import { useTheme, THEMES } from '../context/ThemeContext';
import { Palette, Moon, Sparkles, Droplet } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const ThemeSwitcher = () => {
  const { currentTheme, setTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const themes = [
    {
      value: THEMES.DARK,
      label: 'Dark',
      icon: Moon,
      description: 'Classic dark mode',
      gradient: 'from-slate-900 to-slate-800',
      textColor: 'text-slate-200',
    },
    {
      value: THEMES.GLASS,
      label: 'Glass',
      icon: Droplet,
      description: 'Glassmorphism style',
      gradient: 'from-blue-500/20 to-purple-500/20 backdrop-blur-xl',
      textColor: 'text-white',
    },
    {
      value: THEMES.NEON,
      label: 'Neon',
      icon: Sparkles,
      description: 'Cyberpunk vibes',
      gradient: 'from-cyan-500/20 to-pink-500/20',
      textColor: 'text-cyan-400',
    },
  ];

  const currentThemeData = themes.find(t => t.value === currentTheme) || themes[0];
  const Icon = currentThemeData.icon;

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleThemeChange = (themeValue) => {
    setTheme(themeValue);
    setIsOpen(false);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Toggle Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 dark:bg-slate-800/50 
                   border border-white/20 dark:border-slate-700 hover:bg-white/20 dark:hover:bg-slate-700/50 
                   transition-all duration-300 backdrop-blur-lg shadow-lg hover:shadow-xl
                   group relative overflow-hidden"
        aria-label="Theme switcher"
      >
        {/* Background gradient on hover */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent 
                        translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
        
        <Icon className="w-5 h-5 text-primary-400 relative z-10 group-hover:rotate-180 transition-transform duration-500" />
        <span className="text-sm font-medium text-slate-700 dark:text-slate-200 relative z-10 hidden sm:inline">
          {currentThemeData.label}
        </span>
        <motion.svg
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.3 }}
          className="w-4 h-4 text-slate-500 dark:text-slate-400 relative z-10"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </motion.svg>
      </motion.button>

      {/* Dropdown Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="absolute right-0 mt-2 w-64 rounded-2xl bg-white dark:bg-slate-800 
                       border border-slate-200 dark:border-slate-700 shadow-2xl backdrop-blur-xl 
                       overflow-hidden z-50"
          >
            {/* Header */}
            <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-700 bg-gradient-to-r 
                           from-primary-50 to-purple-50 dark:from-slate-800 dark:to-slate-700">
              <div className="flex items-center gap-2">
                <Palette className="w-5 h-5 text-primary-500" />
                <h3 className="font-semibold text-sm text-slate-800 dark:text-slate-200">
                  Choose Theme
                </h3>
              </div>
            </div>

            {/* Theme Options */}
            <div className="p-2 space-y-1">
              {themes.map((theme) => {
                const ThemeIcon = theme.icon;
                const isActive = currentTheme === theme.value;

                return (
                  <motion.button
                    key={theme.value}
                    whileHover={{ scale: 1.02, x: 4 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleThemeChange(theme.value)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300
                               ${isActive 
                                 ? 'bg-gradient-to-r ' + theme.gradient + ' ring-2 ring-primary-400 shadow-lg' 
                                 : 'hover:bg-slate-100 dark:hover:bg-slate-700/50'
                               }`}
                  >
                    {/* Icon Circle */}
                    <div className={`flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center
                                   ${isActive 
                                     ? 'bg-white/20 shadow-lg' 
                                     : 'bg-slate-200 dark:bg-slate-700'
                                   } transition-colors duration-300`}>
                      <ThemeIcon className={`w-5 h-5 ${isActive ? theme.textColor : 'text-slate-600 dark:text-slate-400'}`} />
                    </div>

                    {/* Text */}
                    <div className="flex-1 text-left">
                      <div className="flex items-center gap-2">
                        <span className={`font-semibold text-sm ${isActive ? theme.textColor : 'text-slate-800 dark:text-slate-200'}`}>
                          {theme.label}
                        </span>
                        {isActive && (
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="w-2 h-2 rounded-full bg-primary-400 shadow-lg shadow-primary-400/50"
                          />
                        )}
                      </div>
                      <p className={`text-xs ${isActive ? 'text-white/80' : 'text-slate-500 dark:text-slate-400'}`}>
                        {theme.description}
                      </p>
                    </div>

                    {/* Checkmark */}
                    {isActive && (
                      <motion.svg
                        initial={{ scale: 0, rotate: -180 }}
                        animate={{ scale: 1, rotate: 0 }}
                        className="w-5 h-5 text-primary-400 flex-shrink-0"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </motion.svg>
                    )}
                  </motion.button>
                );
              })}
            </div>

            {/* Footer */}
            <div className="px-4 py-2 border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50">
              <p className="text-xs text-slate-500 dark:text-slate-400 text-center">
                Theme persists across sessions
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ThemeSwitcher;
