import { createContext, useContext, useEffect, useMemo } from 'react';

const ThemeContext = createContext(null);

/**
 * Forces Dark Mode across the workspace until Light Mode designs are finalized.
 */
export function ThemeProvider({ children }) {
  const mode = 'dark';
  const theme = 'dark';

  useEffect(() => {
    try {
      localStorage.setItem('second_brain_theme', 'dark');
    } catch {
      // ignore storage errors
    }

    const root = document.documentElement;
    root.dataset.theme = 'dark';
    root.classList.remove('theme-light');
    root.classList.add('theme-dark', 'dark');
  }, []);

  const value = useMemo(
    () => ({
      mode,
      theme,
      setMode: () => {},
    }),
    [],
  );

  return (
    <ThemeContext.Provider value={value}>
      <div className="theme-shell theme-dark" data-theme="dark">
        {children}
      </div>
    </ThemeContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useTheme = () => useContext(ThemeContext);
