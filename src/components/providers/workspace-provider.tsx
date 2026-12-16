"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { Workspace } from "@/types/database";

interface WorkspaceContextValue {
  workspaces: Workspace[];
  activeWorkspace: Workspace | null;
  workspaceId: string;
  userId: string;
  isLoading: boolean;
  dbReady: boolean;
  dbError: string | null;
  setActiveWorkspaceId: (id: string) => void;
  refreshWorkspaces: () => Promise<void>;
}

const WorkspaceContext = createContext<WorkspaceContextValue>({
  workspaces: [],
  activeWorkspace: null,
  workspaceId: "",
  userId: "",
  isLoading: true,
  dbReady: false,
  dbError: null,
  setActiveWorkspaceId: () => {},
  refreshWorkspaces: async () => {},
});

const STORAGE_KEY = "socialflow_active_workspace_id";

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [activeId, setActiveId] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);
  const [dbReady, setDbReady] = useState(false);
  const [dbError, setDbError] = useState<string | null>(null);

  const refreshWorkspaces = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/workspaces");
      const data = await res.json();

      if (data.error) {
        setDbReady(false);
        setDbError(data.error);
        setWorkspaces([]);
      } else {
        setDbReady(true);
        setDbError(null);
        const list: Workspace[] = data.workspaces || [];
        setWorkspaces(list);

        if (list.length > 0) {
          const saved =
            typeof window !== "undefined" ? localStorage.getItem(STORAGE_KEY) : null;
          const matched = list.find((w) => w.id === saved) || list[0];
          setActiveId(matched.id);
          if (typeof window !== "undefined") {
            localStorage.setItem(STORAGE_KEY, matched.id);
          }
        }
      }
    } catch (err) {
      setDbReady(false);
      setDbError(err instanceof Error ? err.message : "Lỗi kết nối máy chủ");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => { void refreshWorkspaces(); }, 0);
    return () => window.clearTimeout(timer);
  }, [refreshWorkspaces]);

  const setActiveWorkspaceId = (id: string) => {
    setActiveId(id);
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEY, id);
    }
  };

  const activeWorkspace = workspaces.find((w) => w.id === activeId) || workspaces[0] || null;

  return (
    <WorkspaceContext.Provider
      value={{
        workspaces,
        activeWorkspace,
        workspaceId: activeWorkspace?.id || "",
        userId: activeWorkspace?.owner_id || "",
        isLoading,
        dbReady,
        dbError,
        setActiveWorkspaceId,
        refreshWorkspaces,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  return useContext(WorkspaceContext);
}