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

export default function SessionsPage() {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [revokingId, setRevokingId] = useState(null);

  async function load() {
    setLoading(true);
    const res = await api.get("/auth/sessions");
    setSessions(res.data.sessions);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleRevoke(id) {
    setRevokingId(id);
    try {
      await api.delete(`/auth/sessions/${id}`);
      await load();
    } finally {
      setRevokingId(null);
    }
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1 px-8 py-8 max-w-3xl">
        <h1 className="text-2xl font-bold text-ink mb-1">Active Sessions</h1>
        <p className="text-sm text-mist mb-8">
          Every device currently logged into your account. Revoke any you don't recognize.
        </p>

        {loading ? (
          <p className="text-sm text-mist">Loading…</p>
        ) : (
          <div className="space-y-3">
            {sessions.map((s) => (
              <div
                key={s.id}
                className="border border-line rounded-xl p-4 flex items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-ink truncate">
                    {s.userAgent || "Unknown device"}
                    {s.isCurrent && (
                      <span className="ml-2 text-xs bg-teal-50 text-teal-700 px-2 py-0.5 rounded-full font-medium">
                        This device
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-mist mt-1">
                    IP {s.ip || "unknown"} · signed in {formatDate(s.createdAt)} · expires {formatDate(s.expiresAt)}
                  </p>
                </div>

                {!s.isCurrent && (
                  <button
                    onClick={() => handleRevoke(s.id)}
                    disabled={revokingId === s.id}
                    className="text-xs font-medium text-red-600 border border-red-200 bg-red-50 rounded-lg px-3 py-1.5 hover:bg-red-100 transition-colors disabled:opacity-50 whitespace-nowrap"
                  >
                    {revokingId === s.id ? "Revoking…" : "Revoke"}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
