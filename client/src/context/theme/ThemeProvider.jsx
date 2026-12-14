import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { applyThemeToDom } from './applyThemeToDom';
import { getInitialColorTheme, getInitialMode } from './themeStorage';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [mode, setMode] = useState(getInitialMode);
  const [colorTheme, setColorTheme] = useState(getInitialColorTheme);

  useEffect(() => {
    const timer = applyThemeToDom({ colorTheme, mode });

    return () => clearTimeout(timer);
  }, [mode, colorTheme]);

  const toggleTheme = useCallback(() => {
    setMode((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const value = useMemo(
    () => ({
      theme: mode,
      toggleTheme,
      mode,
      setMode,
      colorTheme,
      setColorTheme,
    }),
    [colorTheme, mode, toggleTheme]
  );

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);

