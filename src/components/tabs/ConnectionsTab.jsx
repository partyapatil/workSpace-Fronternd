import { useEffect, useState } from "react";
import api from "../../api/axios";

export default function ConnectionsTab({ projectId, permissions }) {
  const [connections, setConnections] = useState([]);
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("");

  const can = (perm) => permissions.includes("*") || permissions.includes(perm);

  async function load() {
    setLoading(true);
    try {
      const res = await api.get(`/projects/${projectId}/customers`);
      setConnections(res.data.customers);
    } catch (err) {
      setStatus(err.response?.data?.error || "Failed to load connections");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId]);

  async function handleCreate(e) {
    e.preventDefault();
    if (!name.trim()) return;
    setStatus("Adding…");
    try {
      await api.post(`/projects/${projectId}/customers`, { name, address });
      setName("");
      setAddress("");
      setStatus("");
      await load();
    } catch (err) {
      setStatus(err.response?.data?.error || "Could not add connection");
    }
  }

  async function handleDelete(id) {
    setStatus("Removing…");
    try {
      await api.delete(`/projects/${projectId}/customers/${id}`);
      setStatus("");
      await load();
    } catch (err) {
      setStatus(err.response?.data?.error || "Could not remove connection");
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-lg font-bold text-ink">Connections</h2>
        {status && <span className="text-xs text-mist">{status}</span>}
      </div>

      {can("customer:create") && (
        <form onSubmit={handleCreate} className="flex flex-wrap gap-2 mb-6">
          <input
            placeholder="Connection holder name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="border border-line rounded-lg px-3 py-2 text-sm flex-1 min-w-[180px] focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-600"
          />
          <input
            placeholder="Address (optional)"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="border border-line rounded-lg px-3 py-2 text-sm flex-1 min-w-[180px] focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-600"
          />
          <button
            type="submit"
            className="bg-teal-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-teal-700 transition-colors"
          >
            Add connection
          </button>
        </form>
      )}

      {loading ? (
        <p className="text-sm text-mist">Loading…</p>
      ) : connections.length === 0 ? (
        <div className="border border-dashed border-line rounded-xl py-12 text-center text-mist text-sm">
          No connections yet.
        </div>
      ) : (
        <div className="border border-line rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-mist text-xs uppercase tracking-wide">
              <tr>
                <th className="text-left px-4 py-2 font-semibold">Name</th>
                <th className="text-left px-4 py-2 font-semibold">Address</th>
                {can("customer:delete") && <th className="w-24"></th>}
              </tr>
            </thead>
            <tbody>
              {connections.map((c) => (
                <tr key={c._id} className="border-t border-line">
                  <td className="px-4 py-2.5 text-ink">{c.name}</td>
                  <td className="px-4 py-2.5 text-mist">{c.address || "—"}</td>
                  {can("customer:delete") && (
                    <td className="px-4 py-2.5 text-right">
                      <button
                        onClick={() => handleDelete(c._id)}
                        className="text-xs font-medium text-red-600 hover:underline"
                      >
                        Delete
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
