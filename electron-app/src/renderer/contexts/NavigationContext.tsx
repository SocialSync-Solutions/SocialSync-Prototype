import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';

interface NavigationContextType {
  navigationStack: string[];
  navigateTo: (path: string) => void;
  goBack: () => void;
  canGoBack: boolean;
}

const NavigationContext = createContext<NavigationContextType | undefined>(undefined);

export const NavigationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const navigate = useNavigate();
  const [navigationStack, setNavigationStack] = useState<string[]>([]);

  const navigateTo = useCallback((path: string) => {
    setNavigationStack(prev => [...prev, window.location.pathname]);
    navigate(path);
  }, [navigate]);

  const goBack = useCallback(() => {
    if (navigationStack.length > 0) {
      const previousPath = navigationStack[navigationStack.length - 1];
      setNavigationStack(prev => prev.slice(0, -1));
      navigate(previousPath);
    } else {
      navigate(-1);
    }
  }, [navigate, navigationStack]);

  const value = {
    navigationStack,
    navigateTo,
    goBack,
    canGoBack: navigationStack.length > 0,
  };

  return (
    <NavigationContext.Provider value={value}>
      {children}
    </NavigationContext.Provider>
  );
};

export const useNavigation = () => {
  const context = useContext(NavigationContext);
  if (!context) {
    throw new Error('useNavigation must be used within a NavigationProvider');
  }
  return context;
};