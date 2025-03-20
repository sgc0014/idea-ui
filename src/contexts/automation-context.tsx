import { createContext, useContext, ReactNode, useState } from 'react';

interface AutomationContextType {
  selectedTab: string;
  setSelectedTab: (tab: string) => void;
  isSidebarOpen: boolean;
  setIsSidebarOpen: (open: boolean) => void;
}

const AutomationContext = createContext<AutomationContextType | undefined>(undefined);

export function AutomationProvider({ children }: { children: ReactNode }) {
  const [selectedTab, setSelectedTab] = useState('canvas');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <AutomationContext.Provider value={{ 
      selectedTab, 
      setSelectedTab,
      isSidebarOpen,
      setIsSidebarOpen
    }}>
      {children}
    </AutomationContext.Provider>
  );
}

export function useAutomation() {
  const context = useContext(AutomationContext);
  if (context === undefined) {
    throw new Error('useAutomation must be used within an AutomationProvider');
  }
  return context;
} 