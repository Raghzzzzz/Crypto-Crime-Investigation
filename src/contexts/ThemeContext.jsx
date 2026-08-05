import React, { createContext, useState, useEffect } from 'react';

export const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [themeMode, setThemeMode] = useState(() => {
    return localStorage.getItem('sentinel_theme') || 'dark';
  });

  useEffect(() => {
    localStorage.setItem('sentinel_theme', themeMode);
    if (themeMode === 'light') {
      document.body.classList.add('light-theme');
    } else {
      document.body.classList.remove('light-theme');
    }
  }, [themeMode]);

  const toggleTheme = (newMode) => {
    const target = newMode || (themeMode === 'dark' ? 'light' : 'dark');
    setThemeMode(target);
  };

  return (
    <ThemeContext.Provider value={{ themeMode, toggleTheme, setThemeMode }}>
      {children}
    </ThemeContext.Provider>
  );
}
