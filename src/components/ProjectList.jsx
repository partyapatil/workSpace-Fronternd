import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api/axios";
import { useWorkspace } from "../context/WorkspaceContext";

export default function ProjectList() {
  const navigate = useNavigate();
  const { selectedId, selectedWorkspace, projects, loadingProjects, refreshProjects } = useWorkspace();
  const [newProjectName, setNewProjectName] = useState("");
  const [creating, setCreating] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  async function handleCreateProject(e) {
    e.preventDefault();
    if (!newProjectName.trim()) return;
    setCreating(true);
    try {
      await api.post(`/workspaces/${selectedId}/projects`, { name: newProjectName });
      setNewProjectName("");
      await refreshProjects();
    } finally {
      setCreating(false);
    }
  }

  async function handleDelete(projectId, projectName) {
    if (!window.confirm(`Delete "${projectName}"? This removes all members and connections in it.`)) return;
    setDeletingId(projectId);
    try {
      await api.delete(`/workspaces/${selectedId}/projects/${projectId}`);
      await refreshProjects();
    } finally {
      setDeletingId(null);
    }
  }

  if (loadingProjects) return <p className="px-8 py-6 text-sm text-mist">Loading projects…</p>;
  if (!selectedWorkspace) return null;

  const list = selectedWorkspace.isOwner ? projects.selfProjects : projects.invitedProjects;
  const sectionLabel = selectedWorkspace.isOwner ? "My Projects" : "Invited Projects";
  const locked = !projects.subscriptionActive;

  return (
    <div className="px-8 py-8 max-w-5xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-ink">{selectedWorkspace.name}</h1>
          <p className="text-sm text-mist mt-1">{sectionLabel}</p>
        </div>

        {selectedWorkspace.isOwner && !locked && (
          <form onSubmit={handleCreateProject} className="flex gap-2">
            <input
              placeholder="New project name"
              value={newProjectName}
              onChange={(e) => setNewProjectName(e.target.value)}
              className="border border-line rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-600"
            />
            <button
              type="submit"
              disabled={creating}
              className="bg-teal-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-teal-700 transition-colors disabled:opacity-50 whitespace-nowrap"
            >
              {creating ? "Creating…" : "+ New Project"}
            </button>
          </form>
        )}
      </div>

      {locked && (
        <div className="border border-red-200 bg-red-50 rounded-xl px-5 py-4 mb-6">
          <p className="text-sm text-red-800 mb-1 font-medium">
            {selectedWorkspace.isOwner ? "Your subscription has expired." : "This workspace's subscription has expired."}
          </p>
          <p className="text-xs text-red-700 mb-3">
            Projects below are read-only previews — nobody can open them until the subscription is renewed.
          </p>
          {selectedWorkspace.isOwner && (
            <Link
              to="/subscription"
              className="inline-block text-sm font-medium bg-red-600 text-white px-4 py-1.5 rounded-lg hover:bg-red-700 transition-colors"
            >
              Renew subscription
            </Link>
          )}
        </div>
      )}

      {list.length === 0 && (
        <div className="border border-dashed border-line rounded-xl py-16 text-center text-mist text-sm">
          {selectedWorkspace.isOwner
            ? "No projects yet — create your first one above."
            : "No project access here yet."}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {list.map((p) => (
          <div
            key={p._id}
            onClick={() => !locked && navigate(`/projects/${p._id}`)}
            className={`group bg-white border border-line rounded-xl p-5 transition-all ${
              locked
                ? "opacity-50 cursor-not-allowed"
                : "cursor-pointer hover:border-teal-600/40 hover:shadow-sm"
            }`}
          >
            <div className="flex items-start justify-between">
              <h3 className="font-display font-bold text-ink">{p.name}</h3>
              {p.myRole && (
                <span className="text-xs bg-teal-50 text-teal-700 px-2 py-0.5 rounded-full font-medium">
                  {p.myRole}
                </span>
              )}
            </div>
            <p className="text-xs text-mist mt-2">{locked ? "Locked" : "Click to open"}</p>

            {selectedWorkspace.isOwner && !locked && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleDelete(p._id, p.name);
                }}
                disabled={deletingId === p._id}
                className="mt-4 text-xs font-medium text-red-600 border border-red-200 bg-red-50 rounded-lg px-2.5 py-1 hover:bg-red-100 transition-colors disabled:opacity-50"
              >
                {deletingId === p._id ? "Deleting…" : "Delete project"}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
