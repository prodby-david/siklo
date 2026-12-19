"use client";

import { createContext, useContext, useState, ReactNode } from "react";
import { SidebarContextType } from "../../types/sidebar.types";

const SidebarContext = createContext<SidebarContextType | undefined>(undefined);

export function SidebarProvider({ children }: { children: ReactNode }) {
  const [isCollapsed, setIsCollapsed] = useState(true);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);

  const expandSidebar = () => setIsCollapsed(false);
  const collapseSidebar = () => setIsCollapsed(true);
  const openNotifications = () => setIsNotificationOpen(true);
  const closeNotifications = () => setIsNotificationOpen(false);

  return (
    <SidebarContext.Provider
      value={{
        isCollapsed,
        expandSidebar,
        collapseSidebar,
        isNotificationOpen,
        openNotifications,
        closeNotifications,
      }}
    >
      {children}
    </SidebarContext.Provider>
  );
}

export function useSidebarContext() {
  const context = useContext(SidebarContext);
  if (!context) {
    throw new Error("useSidebarContext must be used within a SidebarProvider");
  }
  return context;
}
