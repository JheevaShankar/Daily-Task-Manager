import { createContext, useState, useContext, useEffect } from 'react';

const ThemeContext = createContext(null);

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

// Available themes: dark, glass, neon
export const THEMES = {
  DARK: 'dark',
  GLASS: 'glass',
  NEON: 'neon'
};

export const ThemeProvider = ({ children }) => {
  // Initialize theme from localStorage or default to 'dark'
  const [currentTheme, setCurrentTheme] = useState(() => {
    const saved = localStorage.getItem('theme');
    return saved && Object.values(THEMES).includes(saved) ? saved : THEMES.DARK;
  });

  // Legacy support for isDarkMode
  const [isDarkMode, setIsDarkMode] = useState(true);

  useEffect(() => {
    // Remove all theme classes
    document.documentElement.classList.remove('dark', 'glass', 'neon');
    
    // Add current theme class
    document.documentElement.classList.add(currentTheme);
    
    // Save to localStorage
    localStorage.setItem('theme', currentTheme);
    
    // Update isDarkMode for backward compatibility
    setIsDarkMode(currentTheme === THEMES.DARK);
  }, [currentTheme]);

  const setTheme = (themeName) => {
    if (Object.values(THEMES).includes(themeName)) {
      setCurrentTheme(themeName);
    }
  };

  // Legacy toggle function (toggles between dark and glass)
  const toggleTheme = () => {
    setCurrentTheme(prev => prev === THEMES.DARK ? THEMES.GLASS : THEMES.DARK);
  };

  const value = {
    currentTheme,
    setTheme,
    isDarkMode, // Legacy support
    toggleTheme, // Legacy support
    themes: THEMES,
  };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};
