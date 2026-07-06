import { useState } from "react";
import api from "../api/axios";

// Decoupled from WorkspaceContext on purpose — this component is used both
// inside the Dashboard (where WorkspaceProvider exists) and on the standalone
// Subscription page (which doesn't wrap it). Callers pass onSuccess instead.
export default function BuySubscription({ compact = false, onSuccess }) {
  const [name, setName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleBuy(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await api.post("/subscriptions/purchase", { plan: "basic", workspaceName: name || undefined });
      if (onSuccess) await onSuccess();
    } catch (err) {
      setError(err.response?.data?.error || "Purchase failed");
    } finally {
      setSubmitting(false);
    }
  }

  if (compact) {
    return (
      <form onSubmit={handleBuy} className="flex gap-2 items-center flex-wrap">
        <input
          placeholder="Workspace name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="text-sm border border-line rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-600"
        />
        <button
          type="submit"
          disabled={submitting}
          className="text-sm font-medium bg-teal-600 text-white px-4 py-1.5 rounded-lg hover:bg-teal-700 transition-colors disabled:opacity-50"
        >
          {submitting ? "Purchasing…" : "Buy Basic Plan"}
        </button>
        {error && <span className="text-xs text-red-600">{error}</span>}
      </form>
    );
  }

  return (
    <div className="max-w-md mx-auto mt-24 text-center">
      <h2 className="font-display font-bold text-2xl text-ink mb-2">Start your workspace</h2>
      <p className="text-mist text-sm mb-8">
        Buy a subscription to create your own workspace and start adding projects.
      </p>
      <form onSubmit={handleBuy} className="flex gap-2">
        <input
          placeholder="Workspace name (e.g. Sigma Water)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="flex-1 border border-line rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-600"
        />
        <button
          type="submit"
          disabled={submitting}
          className="bg-teal-600 text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-teal-700 transition-colors disabled:opacity-50"
        >
          {submitting ? "Purchasing…" : "Buy Basic Plan"}
        </button>
      </form>
      {error && <p className="text-sm text-red-600 mt-3">{error}</p>}
    </div>
  );
}
