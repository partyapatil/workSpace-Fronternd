import { useEffect, useState } from "react";
import api from "../api/axios";
import Sidebar from "../components/Sidebar";

function formatDate(d) {
  return new Date(d).toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// Turns "member.role_changed" + meta into a readable line, without a giant
// switch statement per action — most actions follow the same {actor} {verb} pattern.
function describe(entry) {
  const actor = entry.actor?.name || "Someone";
  const project = entry.project?.name;
  switch (entry.action) {
    case "project.created":
      return `${actor} created project "${entry.meta.name}"`;
    case "project.deleted":
      return `${actor} deleted project "${entry.meta.name}"`;
    case "member.invited":
      return `${actor} invited ${entry.meta.targetEmail} to ${project} as ${entry.meta.role}`;
    case "member.removed":
      return `${actor} removed a ${entry.meta.role} from ${project}`;
    case "member.role_changed":
      return `${actor} changed a member's role in ${project} from ${entry.meta.from} to ${entry.meta.to}`;
    case "subscription.purchased":
      return `${actor} purchased the ${entry.meta.plan} plan`;
    case "subscription.plan_changed":
      return `${actor} switched the plan to ${entry.meta.plan}`;
    case "subscription.addon_purchased":
      return `${actor} added the ${entry.meta.addonKey} add-on`;
    default:
      return `${actor} performed ${entry.action}`;
  }
}

export default function AuditLogPage() {
  const [state, setState] = useState("loading"); // loading | ready | not_owner
  const [entries, setEntries] = useState([]);

  useEffect(() => {
    async function load() {
      try {
        const wsRes = await api.get("/workspaces/mine");
        const owned = wsRes.data.workspaces.find((w) => w.isOwner);
        if (!owned) {
          setState("not_owner");
          return;
        }
        const logRes = await api.get(`/workspaces/${owned.id}/audit-log`);
        setEntries(logRes.data.entries);
        setState("ready");
      } catch {
        setState("not_owner");
      }
    }
    load();
  }, []);

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1 px-8 py-8 max-w-3xl">
        <h1 className="text-2xl font-bold text-ink mb-1">Activity Log</h1>
        <p className="text-sm text-mist mb-8">Recent actions across your workspace.</p>

        {state === "loading" && <p className="text-sm text-mist">Loading…</p>}

        {state === "not_owner" && (
          <div className="border border-dashed border-line rounded-xl py-16 text-center text-mist text-sm">
            You need to own a workspace to view its activity log.
          </div>
        )}

        {state === "ready" && (
          <div className="space-y-2">
            {entries.length === 0 && (
              <p className="text-sm text-mist">No activity recorded yet.</p>
            )}
            {entries.map((e) => (
              <div key={e.id} className="border border-line rounded-lg px-4 py-3 text-sm">
                <p className="text-ink">{describe(e)}</p>
                <p className="text-xs text-mist mt-0.5">{formatDate(e.createdAt)}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
