import React, { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    // Intentar leer el localStorage, si no hay, usar 'dark' por defecto
    const savedTheme = localStorage.getItem('pokedex-theme');
    return savedTheme ? savedTheme : 'dark';
  });

  useEffect(() => {
    // Guardar preferencia
    localStorage.setItem('pokedex-theme', theme);
    // Aplicar el data-attribute en el elemento raíz (html)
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
  return useContext(ThemeContext);
}
