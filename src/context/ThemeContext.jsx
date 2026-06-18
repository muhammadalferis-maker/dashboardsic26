import { createContext, useContext } from 'react';

// Simplified ThemeContext to match the clean, white-based design.
// Removed dark mode as it contradicts the design request.

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  // Always light mode now
  const dark = false;
  
  return (
    <ThemeContext.Provider value={{ dark, toggle: () => {} }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
