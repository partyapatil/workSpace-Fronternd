import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../api/axios";
import Sidebar from "../components/Sidebar";
import ConnectionsTab from "../components/tabs/ConnectionsTab";
import TeamTab from "../components/tabs/TeamTab";
import PlaceholderTab from "../components/tabs/PlaceholderTab";

// Each tab declares the permission it needs. The backend sends the caller's
// actual permission list for this project — we just filter against it.
// This keeps "who sees what" driven by the same RBAC data the API enforces,
// instead of a second, easy-to-drift copy of role logic on the frontend.
const TAB_DEFS = [
  { key: "connections", label: "Connections", permission: "customer:read" },
  { key: "meter", label: "Meter", permission: "reading:read" },
  { key: "payments", label: "Payments", permission: "payment:read" },
  { key: "reports", label: "Reports", permission: "report:read" },
  { key: "configuration", label: "Configuration", permission: "config:manage" },
  { key: "team", label: "Team", permission: "member:manage" },
];

export default function ProjectPage() {
  const { projectId } = useParams();
  const [data, setData] = useState(null); // { project, role, permissions }
  const [activeTab, setActiveTab] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get(`/projects/${projectId}`)
      .then((res) => {
        setData(res.data);
        const visible = TAB_DEFS.filter(
          (t) => res.data.permissions.includes("*") || res.data.permissions.includes(t.permission)
        );
        setActiveTab(visible[0]?.key || null);
      })
      .catch((err) => setError(err.response?.data?.error || "Could not load project"));
  }, [projectId]);

  if (error) {
    return (
      <div className="flex min-h-screen">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex min-h-screen">
        <Sidebar />
        <div className="flex-1 px-8 py-8 text-sm text-mist">Loading project…</div>
      </div>
    );
  }

  const { project, role, permissions } = data;
  const can = (perm) => permissions.includes("*") || permissions.includes(perm);
  const visibleTabs = TAB_DEFS.filter((t) => can(t.permission));

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1">
        <div className="px-8 py-6 border-b border-line bg-white">
          <Link to="/dashboard" className="text-xs text-mist hover:text-teal-700 transition-colors">
            ← Back to dashboard
          </Link>
          <div className="flex items-center gap-3 mt-2">
            <h1 className="text-2xl font-bold text-ink">{project.name}</h1>
            <span className="text-xs bg-teal-50 text-teal-700 px-2 py-0.5 rounded-full font-medium">
              {role}
            </span>
          </div>
        </div>

        <div className="px-8 pt-4 border-b border-line bg-white flex gap-1">
          {visibleTabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setActiveTab(t.key)}
              className={`px-4 py-2.5 text-sm font-medium rounded-t-lg border-b-2 transition-colors ${
                activeTab === t.key
                  ? "border-teal-600 text-teal-700"
                  : "border-transparent text-mist hover:text-ink"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="px-8 py-8 max-w-5xl">
          {activeTab === "connections" && (
            <ConnectionsTab projectId={projectId} permissions={permissions} />
          )}
          {activeTab === "meter" && (
            <PlaceholderTab
              title="Meter readings"
              description="Bulk upload and reading history will live here — wired the same way Connections is, once the endpoints exist."
            />
          )}
          {activeTab === "payments" && (
            <PlaceholderTab
              title="Payments"
              description="Payment collection and history for this project's connections."
            />
          )}
          {activeTab === "reports" && (
            <PlaceholderTab
              title="Reports"
              description="Collection summaries and arrears reports for supervisors and admins."
            />
          )}
          {activeTab === "configuration" && (
            <PlaceholderTab
              title="Configuration"
              description="Billing heads, tariff structure, and project-level settings — Admin only."
            />
          )}
          {activeTab === "team" && <TeamTab projectId={projectId} />}
        </div>
      </div>
    </div>
  );
}
