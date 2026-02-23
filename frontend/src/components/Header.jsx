import { useState } from 'react';
import { Search, ChevronDown, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTask } from '../context/TaskContext';
import ThemeSwitcher from './ThemeSwitcher';
import LiveIndicators from './LiveIndicators';

const Header = ({ title = 'Dashboard' }) => {
  const { user, logout } = useAuth();
  const { updateFilters } = useTask();
  const [searchTerm, setSearchTerm] = useState('');
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const handleSearch = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    updateFilters({ search: value });
  };

  return (
    <header className="sticky top-0 z-30 bg-slate-800 shadow-sm border-b border-slate-700">
      <div className="flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4">
        {/* Left: Page Title */}
        <div className="flex-shrink-0">
          <h1 className="text-xl sm:text-2xl font-bold text-white">
            {title}
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
            Welcome back, {user?.name}!
          </p>
        </div>

        {/* Center: Search Bar (hidden on mobile) */}
        <div className="hidden lg:flex flex-1 max-w-md mx-8">
          <div className="relative w-full">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search size={20} className="text-slate-400" />
            </div>
            <input
              type="text"
              placeholder="Search tasks..."
              value={searchTerm}
              onChange={handleSearch}
              className="block w-full pl-10 pr-3 py-2 bg-slate-700 text-slate-200 placeholder-slate-400 
                       rounded-lg border-0 focus:outline-none focus:ring-2 focus:ring-sky-400
                       transition-all duration-200"
            />
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2 sm:gap-4">
          {/* Live Indicators */}
          <LiveIndicators />
          
          {/* Theme Switcher */}
          <div data-tutorial="theme-switcher">
            <ThemeSwitcher />
          </div>

          {/* User Profile Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              className="flex items-center gap-2 sm:gap-3 p-1 rounded-lg hover:bg-slate-700 
                       transition-all duration-200"
              style={{ transformStyle: 'preserve-3d' }}
            >
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-sky-400 
                           flex items-center justify-center text-slate-900 font-semibold text-sm sm:text-base shadow-sm
                           ring-2 ring-slate-800"
                           style={{ transformStyle: 'preserve-3d' }}>
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <div className="hidden md:block text-left">
                <p className="text-sm font-medium text-white">
                  {user?.name}
                </p>
                <p className="text-xs text-slate-400 truncate max-w-[150px]">
                  {user?.email}
                </p>
              </div>
              <ChevronDown size={16} className="hidden md:block text-slate-400" />
            </button>

            {/* Dropdown Menu */}
            {showProfileMenu && (
              <>
                <div 
                  className="fixed inset-0 z-10" 
                  onClick={() => setShowProfileMenu(false)}
                />
                <div className="absolute right-0 mt-2 w-56 rounded-lg shadow-lg bg-slate-800 
                             ring-1 ring-slate-700 z-20 animate-fadeIn border border-slate-700">
                  <div className="p-4 border-b border-slate-700">
                    <p className="text-sm font-medium text-white">
                      {user?.name}
                    </p>
                    <p className="text-xs text-slate-400 mt-1">
                      {user?.email}
                    </p>
                    <div className="mt-2">
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium 
                                   bg-sky-400/10 text-sky-400">
                        {user?.role || 'User'}
                      </span>
                    </div>
                  </div>
                  <div className="py-1">
                    <button
                      onClick={() => {
                        logout();
                        setShowProfileMenu(false);
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-red-400 
                               hover:bg-red-500/10 transition-colors duration-200
                               flex items-center gap-2"
                    >
                      <LogOut size={16} />
                      Sign out
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Search Bar */}
      <div className="lg:hidden px-4 pb-3">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <svg className="h-5 w-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <input
            type="text"
            placeholder="Search tasks..."
            value={searchTerm}
            onChange={handleSearch}
            className="block w-full pl-10 pr-3 py-2 bg-slate-700 text-slate-200 placeholder-slate-400 
                     rounded-lg border-0 focus:outline-none focus:ring-2 focus:ring-sky-400
                     transition-all duration-200 text-sm"
          />
        </div>
      </div>
    </header>
  );
};

export default Header;
