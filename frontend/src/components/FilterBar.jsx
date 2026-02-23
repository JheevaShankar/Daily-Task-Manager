import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Filter, Tag, ArrowUpDown, ChevronDown, Flame, Zap, Pin, Calendar, Clock as ClockIcon, Target, BarChart3, RotateCcw, X } from 'lucide-react';
import { useTask } from '../context/TaskContext';

const FilterBar = () => {
  const { filters, updateFilters } = useTask();
  const [showFilters, setShowFilters] = useState(false);

  const priorityOptions = [
    { value: 'all', label: 'All Priorities', icon: '📋', color: 'text-gray-600' },
    { value: 'High', label: 'High', icon: '🔥', color: 'text-red-600' },
    { value: 'Medium', label: 'Medium', icon: '⚡', color: 'text-yellow-600' },
    { value: 'Low', label: 'Low', icon: '📌', color: 'text-green-600' },
  ];

  const sortOptions = [
    { value: 'createdAt', label: 'Created Date', icon: '📅' },
    { value: 'dueDate', label: 'Due Date', icon: '⏰' },
    { value: 'priority', label: 'Priority', icon: '🎯' },
    { value: 'status', label: 'Status', icon: '📊' },
  ];

  return (
    <div className="mb-6">
      {/* Mobile Filter Toggle */}
      <div className="lg:hidden mb-4">
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowFilters(!showFilters)}
          className="w-full flex items-center justify-between px-4 py-3 bg-slate-800 
                   rounded-lg border border-slate-700 shadow-sm"
        >
          <span className="flex items-center gap-2 text-slate-300 font-medium">
            <Filter size={20} />
            Filters & Sort
          </span>
          <ChevronDown 
            size={20}
            className={`text-slate-400 transition-transform duration-200 ${showFilters ? 'rotate-180' : ''}`}
          />
        </motion.button>
      </div>

      {/* Filter Panel */}
      <AnimatePresence>
        {(showFilters || window.innerWidth >= 1024) && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="bg-slate-800 rounded-2xl border border-slate-700 
                          shadow-sm p-4 sm:p-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {/* Priority Filter */}
                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold text-slate-300 mb-2">
                    <Tag size={16} />
                    Priority
                  </label>
                  <select
                    value={filters.priority}
                    onChange={(e) => updateFilters({ priority: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-700 border border-slate-600 
                             rounded-lg text-slate-200 focus:outline-none focus:ring-2 
                             focus:ring-sky-400 focus:border-transparent transition-all duration-200
                             text-sm font-medium cursor-pointer hover:bg-slate-600"
                  >
                    {priorityOptions.map(opt => (
                      <option key={opt.value} value={opt.value}>
                        {opt.icon} {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Sort By */}
                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold text-slate-300 mb-2">
                    <ArrowUpDown size={16} />
                    Sort By
                  </label>
                  <select
                    value={filters.sortBy}
                    onChange={(e) => updateFilters({ sortBy: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-700 border border-slate-600 
                             rounded-lg text-slate-200 focus:outline-none focus:ring-2 
                             focus:ring-sky-400 focus:border-transparent transition-all duration-200
                             text-sm font-medium cursor-pointer hover:bg-slate-600"
                  >
                    {sortOptions.map(opt => (
                      <option key={opt.value} value={opt.value}>
                        {opt.icon} {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Quick Actions */}
                <div className="sm:col-span-2 lg:col-span-1 flex items-end gap-2">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => updateFilters({ search: '', priority: 'all', sortBy: 'createdAt' })}
                    className="flex-1 px-4 py-2.5 bg-slate-700 hover:bg-slate-600 
                             text-slate-300 rounded-lg text-sm font-medium 
                             transition-all duration-200 flex items-center justify-center gap-2"
                  >
                    <RotateCcw size={16} />
                    Reset
                  </motion.button>
                </div>
              </div>

              {/* Active Filters Display */}
              {(filters.priority !== 'all' || filters.search) && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4 pt-4 border-t border-slate-700"
                >
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-medium text-slate-400">Active filters:</span>
                    {filters.search && (
                      <span className="inline-flex items-center gap-1 px-2 py-1 bg-sky-400/10 
                                   text-sky-400 rounded-md text-xs font-medium border border-sky-400/20">
                        Search: "{filters.search}"
                        <button 
                          onClick={() => updateFilters({ search: '' })}
                          className="hover:bg-sky-400/20 rounded-full p-0.5"
                        >
                          <X size={12} />
                        </button>
                      </span>
                    )}
                    {filters.priority !== 'all' && (
                      <span className="inline-flex items-center gap-1 px-2 py-1 bg-purple-500/10 
                                   text-purple-400 rounded-md text-xs font-medium border border-purple-500/20">
                        Priority: {filters.priority}
                        <button 
                          onClick={() => updateFilters({ priority: 'all' })}
                          className="hover:bg-purple-500/20 rounded-full p-0.5"
                        >
                          <X size={12} />
                        </button>
                      </span>
                    )}
                  </div>
                </motion.div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default FilterBar;
