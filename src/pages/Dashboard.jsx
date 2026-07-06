import { useWorkspace } from "../context/WorkspaceContext";
import Sidebar from "../components/Sidebar";
import WorkspaceSwitcher from "../components/WorkspaceSwitcher";
import BuySubscription from "../components/BuySubscription";
import ProjectList from "../components/ProjectList";

export default function Dashboard() {
  const { workspaces, loadingWorkspaces, refreshWorkspaces } = useWorkspace();

  // Checks OWNERSHIP, not just presence in the list — someone can have
  // invited-only workspaces and still need the "buy subscription" option.
  const hasOwnWorkspace = workspaces.some((w) => w.isOwner);
  const hasAnyWorkspace = workspaces.length > 0;

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1">
        <WorkspaceSwitcher />

        {loadingWorkspaces ? (
          <p className="px-8 py-6 text-sm text-mist">Loading…</p>
        ) : !hasAnyWorkspace ? (
          <BuySubscription onSuccess={refreshWorkspaces} />
        ) : (
          <>
            {!hasOwnWorkspace && (
              <div className="mx-8 mt-6 border border-amber-200 bg-amber-50 rounded-xl px-5 py-4">
                <p className="text-sm text-amber-900 mb-3">
                  You don't own a workspace yet — buy a subscription to create your own and start inviting people.
                </p>
                <BuySubscription compact onSuccess={refreshWorkspaces} />
              </div>
            )}
            <ProjectList />
          </>
        )}
      </div>
    </div>
  );
}
