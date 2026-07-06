import { useEffect, useState } from "react";
import api from "../../api/axios";

const MAX_MEMBERS = 4; // mirrors backend config/plans.js MAX_MEMBERS_PER_PROJECT
const ROLES = ["Admin", "Cashier", "Supervisor", "MeterReader"];

export default function TeamTab({ projectId }) {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("Supervisor");
  const [status, setStatus] = useState("");
  const [savingUserId, setSavingUserId] = useState(null);

  async function load() {
    setLoading(true);
    try {
      const res = await api.get(`/projects/${projectId}/members`);
      setMembers(res.data.members);
    } catch (err) {
      setStatus(err.response?.data?.error || "Failed to load members");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId]);

  async function handleInvite(e) {
    e.preventDefault();
    setStatus("Sending invite…");
    try {
      await api.post(`/projects/${projectId}/invite`, { email: inviteEmail, role: inviteRole });
      setInviteEmail("");
      setStatus("Invited.");
      await load();
    } catch (err) {
      setStatus(err.response?.data?.error || "Invite failed");
    }
  }

  async function handleRoleChange(userId, role) {
    setSavingUserId(userId);
    try {
      await api.patch(`/projects/${projectId}/members/${userId}`, { role });
      await load();
    } catch (err) {
      setStatus(err.response?.data?.error || "Role change failed");
    } finally {
      setSavingUserId(null);
    }
  }

  async function handleRemove(userId) {
    setStatus("Removing…");
    try {
      await api.delete(`/projects/${projectId}/members/${userId}`);
      setStatus("");
      await load();
    } catch (err) {
      setStatus(err.response?.data?.error || "Remove failed");
    }
  }

  const atCap = members.length >= MAX_MEMBERS;

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-lg font-bold text-ink">Team</h2>
        <span className="text-xs text-mist">
          {members.length} / {MAX_MEMBERS} members
        </span>
      </div>

      {atCap ? (
        <p className="text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mb-6">
          This project has reached its member limit ({MAX_MEMBERS}). Remove someone before inviting another.
        </p>
      ) : (
        <form onSubmit={handleInvite} className="flex flex-wrap gap-2 mb-6">
          <input
            placeholder="user@email.com"
            value={inviteEmail}
            onChange={(e) => setInviteEmail(e.target.value)}
            className="border border-line rounded-lg px-3 py-2 text-sm flex-1 min-w-[200px] focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-600"
          />
          <select
            value={inviteRole}
            onChange={(e) => setInviteRole(e.target.value)}
            className="border border-line rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-600"
          >
            {ROLES.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
          <button
            type="submit"
            className="bg-teal-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-teal-700 transition-colors"
          >
            Invite
          </button>
        </form>
      )}

      {status && <p className="text-xs text-mist mb-4">{status}</p>}

      {loading ? (
        <p className="text-sm text-mist">Loading…</p>
      ) : (
        <div className="border border-line rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-mist text-xs uppercase tracking-wide">
              <tr>
                <th className="text-left px-4 py-2 font-semibold">Name</th>
                <th className="text-left px-4 py-2 font-semibold">Email</th>
                <th className="text-left px-4 py-2 font-semibold">Role</th>
                <th className="w-24"></th>
              </tr>
            </thead>
            <tbody>
              {members.map((m) => (
                <tr key={m.membershipId} className="border-t border-line">
                  <td className="px-4 py-2.5 text-ink">{m.name}</td>
                  <td className="px-4 py-2.5 text-mist">{m.email}</td>
                  <td className="px-4 py-2.5">
                    <select
                      value={m.role}
                      disabled={savingUserId === m.userId}
                      onChange={(e) => handleRoleChange(m.userId, e.target.value)}
                      className="text-xs bg-teal-50 text-teal-700 rounded-full px-2 py-1 font-medium border-none focus:outline-none focus:ring-2 focus:ring-teal-600/30"
                    >
                      {ROLES.map((r) => (
                        <option key={r} value={r}>{r}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    <button
                      onClick={() => handleRemove(m.userId)}
                      className="text-xs font-medium text-red-600 hover:underline"
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
