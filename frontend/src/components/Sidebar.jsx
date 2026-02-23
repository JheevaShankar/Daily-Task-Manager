import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { LayoutDashboard, BarChart3, Calendar, Settings as SettingsIcon, ListTodo, Clock, Rocket, CheckCircle, Menu, X } from 'lucide-react';

const Sidebar = ({ activeTab, setActiveTab, activeView }) => {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Main navigation items
  const mainMenuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
    { id: 'analytics', label: 'Analytics', icon: BarChart3, path: '/analytics' },
    { id: 'calendar', label: 'Calendar', icon: Calendar, path: '/calendar' },
    { id: 'settings', label: 'Settings', icon: SettingsIcon, path: '/settings' },
  ];

  // Task filter items (only shown on dashboard)
  const filterItems = [
    { id: 'all', label: 'All Tasks', icon: ListTodo },
    { id: 'pending', label: 'Pending', icon: Clock },
    { id: 'inProgress', label: 'In Progress', icon: Rocket },
    { id: 'completed', label: 'Completed', icon: CheckCircle },
  ];

  // Determine active view from location if not provided
  const currentView = activeView || location.pathname.split('/')[1] || 'dashboard';
  const isDashboard = location.pathname === '/dashboard';

  const handleNavigate = (path) => {
    navigate(path);
    setIsOpen(false);
  };

  const handleFilterClick = (filterId) => {
    if (setActiveTab) {
      setActiveTab(filterId);
      setIsOpen(false);
    }
  };

  return (
    <>
      {/* Mobile Menu Button */}
      <motion.button
        whileTap={{ scale: 0.95 }}
        whileHover={{ scale: 1.05, rotate: 5 }}
        onClick={() => setIsOpen(!isOpen)}
        className="md:hidden fixed bottom-6 left-6 z-50 p-4 bg-sky-400 hover:bg-sky-500 
                 text-slate-900 rounded-full shadow-lg transition-all duration-300"
        style={{ transformStyle: 'preserve-3d' }}
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </motion.button>

      {/* Sidebar */}
      <AnimatePresence>
        {(isOpen || true) && (
          <aside
            className={`
              fixed md:static inset-y-0 left-0 z-40
              w-72 bg-slate-800 border-r border-slate-700
              transform transition-all duration-300 ease-in-out shadow-xl md:shadow-none
              ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
            `}
          >
            <div className="h-full flex flex-col">
              {/* Logo/Brand */}
              <div className="p-6 border-b border-slate-700">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-sky-400 
                               flex items-center justify-center text-slate-900 text-xl font-bold shadow-sm"
                               style={{ transformStyle: 'preserve-3d' }}>
                    ✓
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-white">
                      Task Manager
                    </h2>
                    <p className="text-xs text-slate-400">
                      Stay organized
                    </p>
                  </div>
                </div>
              </div>

              {/* Navigation Content */}
              <div className="flex-1 overflow-y-auto p-4">
                <div className="mb-6">
                  <h3 className="px-3 mb-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Main Menu
                  </h3>

                  <nav className="space-y-1">
                    {mainMenuItems.map((item, index) => (
                      <motion.button
                        key={item.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        whileHover={{ x: 6, scale: 1.02 }}
                        onClick={() => handleNavigate(item.path)}
                        className={`
                          w-full flex items-center gap-3 px-4 py-3 rounded-xl 
                          transition-all duration-200 group relative overflow-hidden
                          ${
                            currentView === item.id
                              ? 'bg-sky-400/10 text-sky-400 font-medium'
                              : 'text-slate-300 hover:bg-slate-700'
                          }
                        `}
                        style={{ transformStyle: 'preserve-3d' }}
                      >
                        {currentView === item.id && (
                          <motion.div
                            layoutId="activeNavIndicator"
                            className="absolute inset-0 bg-sky-400/10"
                            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                          />
                        )}
                        <item.icon size={22} className="relative" strokeWidth={2} />
                        <span className="relative font-medium">{item.label}</span>
                        {currentView === item.id && (
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="relative ml-auto w-2 h-2 rounded-full bg-white"
                          />
                        )}
                      </motion.button>
                    ))}
                  </nav>
                </div>

                {/* Task Filters (only on dashboard) */}
                {isDashboard && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                  >
                    <hr className="border-slate-700 mb-4" />
                    <h3 className="px-3 mb-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                      Filter Tasks
                    </h3>
                    <nav className="space-y-1">
                      {filterItems.map((item, index) => (
                        <motion.button
                          key={item.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.3 + index * 0.05 }}
                          whileHover={{ x: 4 }}
                          onClick={() => handleFilterClick(item.id)}
                          className={`
                            w-full flex items-center gap-3 px-4 py-2.5 rounded-lg 
                            transition-all duration-200
                            ${
                              activeTab === item.id
                                ? 'bg-sky-400/10 text-sky-400 font-medium'
                                : 'text-slate-400 hover:bg-slate-700'
                            }
                          `}
                        >
                          <item.icon size={20} strokeWidth={2} />
                          <span className="text-sm">{item.label}</span>
                          {activeTab === item.id && (
                            <motion.div
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              className="ml-auto w-1.5 h-1.5 rounded-full bg-sky-400"
                            />
                          )}
                        </motion.button>
                      ))}
                    </nav>
                  </motion.div>
                )}
              </div>

              {/* Footer Info */}
              <div className="p-4 border-t border-slate-700">
                <div className="px-3 py-2 rounded-lg bg-sky-400/10 border border-sky-400/20">
                  <p className="text-xs font-medium text-sky-400">
                    💡 Pro Tip
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    Use drag & drop to reorder tasks
                  </p>
                </div>
              </div>
            </div>
          </aside>
        )}
      </AnimatePresence>

      {/* Overlay for mobile */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-30 md:hidden"
            onClick={() => setIsOpen(false)}
          />
        )}
      </AnimatePresence>
    </>
  );
};

export default Sidebar;
