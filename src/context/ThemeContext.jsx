import React, { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    
    const savedTheme = localStorage.getItem('pokedex-theme');
    return savedTheme ? savedTheme : 'dark';
  });

  useEffect(() => {
    
    localStorage.setItem('pokedex-theme', theme);
    
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    console.warn('[ThemeContext] useTheme fue llamado fuera del ThemeProvider. Usando fallback.');
    return { theme: 'dark', toggleTheme: () => {} };
  }
  return context;
}
