import { useWorkspace } from "../context/WorkspaceContext";

export default function WorkspaceSwitcher() {
  const { workspaces, selectedId, setSelectedId, loadingWorkspaces } = useWorkspace();

  if (loadingWorkspaces) {
    return <div className="px-8 py-5 text-sm text-mist">Loading workspaces…</div>;
  }

  if (workspaces.length === 0) return null;

  return (
    <div className="px-8 py-5 border-b border-line bg-white flex items-center gap-3">
      <span className="text-xs font-semibold uppercase tracking-wide text-mist">Workspace</span>
      <select
        value={selectedId || ""}
        onChange={(e) => setSelectedId(e.target.value)}
        className="text-sm font-medium text-ink border border-line rounded-lg px-3 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-600"
      >
        {workspaces.map((w) => (
          <option key={w.id} value={w.id}>
            {w.name} {w.isOwner ? "· Owner" : "· Invited"}
          </option>
        ))}
      </select>
    </div>
  );
}
