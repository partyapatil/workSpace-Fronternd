import { createContext, useContext, useEffect, useState, useCallback } from "react";
import api from "../api/axios";

const WorkspaceContext = createContext(null);

export function WorkspaceProvider({ children }) {
  const [workspaces, setWorkspaces] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [projects, setProjects] = useState({ selfProjects: [], invitedProjects: [], subscriptionActive: true });
  const [loadingWorkspaces, setLoadingWorkspaces] = useState(true);
  const [loadingProjects, setLoadingProjects] = useState(false);

  const loadWorkspaces = useCallback(async () => {
    setLoadingWorkspaces(true);
    try {
      const res = await api.get("/workspaces/mine");
      setWorkspaces(res.data.workspaces);
      // Auto-select the first workspace (prefer the owned one, which the
      // backend already places first) so the dashboard isn't empty on load.
      if (res.data.workspaces.length > 0) {
        setSelectedId((prev) => prev || res.data.workspaces[0].id);
      }
    } finally {
      setLoadingWorkspaces(false);
    }
  }, []);

  const loadProjects = useCallback(async (workspaceId) => {
    if (!workspaceId) return;
    setLoadingProjects(true);
    try {
      const res = await api.get(`/workspaces/${workspaceId}/projects`);
      setProjects(res.data);
    } finally {
      setLoadingProjects(false);
    }
  }, []);

  useEffect(() => {
    loadWorkspaces();
  }, [loadWorkspaces]);

  useEffect(() => {
    if (selectedId) loadProjects(selectedId);
  }, [selectedId, loadProjects]);

  const selectedWorkspace = workspaces.find((w) => w.id === selectedId) || null;

  return (
    <WorkspaceContext.Provider
      value={{
        workspaces,
        selectedId,
        setSelectedId,
        selectedWorkspace,
        projects,
        loadingWorkspaces,
        loadingProjects,
        refreshWorkspaces: loadWorkspaces,
        refreshProjects: () => loadProjects(selectedId),
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error("useWorkspace must be used inside WorkspaceProvider");
  return ctx;
}
