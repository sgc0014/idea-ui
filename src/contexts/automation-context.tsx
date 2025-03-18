import { createContext, useContext, ReactNode, useState } from 'react';

interface AutomationContextType {
  selectedTab: string;
  setSelectedTab: (tab: string) => void;
}

const AutomationContext = createContext<AutomationContextType | undefined>(undefined);

export function AutomationProvider({ children }: { children: ReactNode }) {
  const [selectedTab, setSelectedTab] = useState('canvas');

  return (
    <AutomationContext.Provider value={{ selectedTab, setSelectedTab }}>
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