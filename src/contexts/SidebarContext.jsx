import React, { createContext, useContext, useState } from 'react';

const SidebarContext = createContext();

export function useSidebar() {
  return useContext(SidebarContext);
}

export function SidebarProvider({ children }) {
  const [taskStats, setTaskStats] = useState({
    total: 0,
    pending: 0,
    completed: 0,
    reminders: 0
  });

  const [themeColor, setThemeColor] = useState('blue');
  const [fontSize, setFontSize] = useState('medium');

  const updateTaskStats = (stats) => {
    setTaskStats(stats);
  };

  const value = {
    taskStats,
    updateTaskStats,
    themeColor,
    setThemeColor,
    fontSize,
    setFontSize
  };

  return (
    <SidebarContext.Provider value={value}>
      {children}
    </SidebarContext.Provider>
  );
} 