import { useEffect, useState } from "react";
import api from "../api/axios";
import Sidebar from "../components/Sidebar";
import BuySubscription from "../components/BuySubscription";

function formatDate(d) {
  return new Date(d).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

function daysRemaining(expiresAt) {
  const ms = new Date(expiresAt) - new Date();
  return Math.max(0, Math.ceil(ms / (1000 * 60 * 60 * 24)));
}

export default function SubscriptionPage() {
  const [data, setData] = useState(null); // { workspace, subscription, isActive } | "NO_WORKSPACE"
  const [catalog, setCatalog] = useState(null); // { plans, addOns }
  const [busyKey, setBusyKey] = useState(null);
  const [status, setStatus] = useState("");

  async function load() {
    try {
      const [subRes, catRes] = await Promise.all([
        api.get("/subscriptions/mine"),
        api.get("/subscriptions/plans"),
      ]);
      setData(subRes.data);
      setCatalog(catRes.data);
    } catch (err) {
      if (err.response?.status === 404) {
        const catRes = await api.get("/subscriptions/plans");
        setCatalog(catRes.data);
        setData("NO_WORKSPACE");
      }
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleChangePlan(planKey) {
    setBusyKey(planKey);
    setStatus("");
    try {
      await api.post("/subscriptions/change-plan", { plan: planKey });
      setStatus(`Switched to ${catalog.plans[planKey].label}.`);
      await load();
    } catch (err) {
      setStatus(err.response?.data?.error || "Could not change plan");
    } finally {
      setBusyKey(null);
    }
  }

  async function handleAddon(addonKey) {
    setBusyKey(addonKey);
    setStatus("");
    try {
      await api.post("/subscriptions/addon", { addonKey });
      setStatus(`Added ${catalog.addOns[addonKey].label}.`);
      await load();
    } catch (err) {
      setStatus(err.response?.data?.error || "Could not add add-on");
    } finally {
      setBusyKey(null);
    }
  }

  if (!data || !catalog) {
    return (
      <div className="flex min-h-screen">
        <Sidebar />
        <div className="flex-1 px-8 py-8 text-sm text-mist">Loading…</div>
      </div>
    );
  }

  if (data === "NO_WORKSPACE") {
    return (
      <div className="flex min-h-screen">
        <Sidebar />
        <div className="flex-1">
          <BuySubscription onSuccess={load} />
        </div>
      </div>
    );
  }

  const { workspace, subscription, isActive } = data;
  const currentPlanKey = subscription.plan;

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1 px-8 py-8 max-w-4xl">
        <h1 className="text-2xl font-bold text-ink mb-1">Subscription</h1>
        <p className="text-sm text-mist mb-8">{workspace.name}</p>

        {/* Current status card */}
        <div className={`border rounded-xl p-5 mb-8 ${isActive ? "border-line bg-white" : "border-red-200 bg-red-50"}`}>
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-mist mb-1">Current plan</p>
              <p className="text-lg font-bold text-ink">{catalog.plans[currentPlanKey]?.label || currentPlanKey}</p>
            </div>
            <span
              className={`text-xs font-medium px-3 py-1 rounded-full ${
                isActive ? "bg-teal-50 text-teal-700" : "bg-red-100 text-red-700"
              }`}
            >
              {isActive ? "Active" : "Expired"}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 mt-4 text-sm">
            <div>
              <p className="text-mist text-xs mb-0.5">Storage limit</p>
              <p className="text-ink font-medium">{(subscription.storageLimitMB / 1024).toFixed(1)} GB</p>
            </div>
            <div>
              <p className="text-mist text-xs mb-0.5">{isActive ? "Renews / expires" : "Expired on"}</p>
              <p className="text-ink font-medium">
                {formatDate(subscription.expiresAt)}
                {isActive && ` · ${daysRemaining(subscription.expiresAt)} days left`}
              </p>
            </div>
          </div>
        </div>

        {status && <p className="text-sm text-teal-700 mb-4">{status}</p>}

        {/* Plan catalog */}
        <h2 className="text-sm font-semibold uppercase tracking-wide text-mist mb-3">Plans</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
          {Object.entries(catalog.plans).map(([key, plan]) => {
            const isCurrent = key === currentPlanKey;
            return (
              <div
                key={key}
                className={`border rounded-xl p-5 flex flex-col ${
                  isCurrent ? "border-teal-600 ring-1 ring-teal-600/20" : "border-line"
                }`}
              >
                <h3 className="font-display font-bold text-ink">{plan.label}</h3>
                <p className="text-2xl font-bold text-ink mt-2">Free</p>
                <ul className="text-sm text-mist mt-3 space-y-1 flex-1">
                  <li>{(plan.storageLimitMB / 1024).toFixed(1)} GB storage</li>
                  <li>{plan.durationDays} days</li>
                  <li>4 members per project</li>
                </ul>
                <button
                  onClick={() => handleChangePlan(key)}
                  disabled={isCurrent || busyKey === key}
                  className={`mt-4 text-sm font-medium rounded-lg py-2 transition-colors ${
                    isCurrent
                      ? "bg-teal-50 text-teal-700 cursor-default"
                      : "bg-teal-600 text-white hover:bg-teal-700 disabled:opacity-50"
                  }`}
                >
                  {isCurrent ? "Current plan" : busyKey === key ? "Switching…" : "Switch to this plan"}
                </button>
              </div>
            );
          })}
        </div>

        {/* Add-ons */}
        <h2 className="text-sm font-semibold uppercase tracking-wide text-mist mb-3">Add-ons</h2>
        <p className="text-xs text-mist mb-3">
          Layer extra storage or days on top of your current plan without switching tiers.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {Object.entries(catalog.addOns).map(([key, addon]) => (
            <div key={key} className="border border-line rounded-xl p-4 flex items-center justify-between">
              <span className="text-sm text-ink font-medium">{addon.label}</span>
              <button
                onClick={() => handleAddon(key)}
                disabled={busyKey === key}
                className="text-sm font-medium border border-line rounded-lg px-3 py-1.5 hover:border-teal-600 hover:text-teal-700 transition-colors disabled:opacity-50"
              >
                {busyKey === key ? "Adding…" : "Add"}
              </button>
            </div>
          ))}
        </div>

        {subscription.addOns?.length > 0 && (
          <div className="mt-6">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-mist mb-2">Active add-ons</h2>
            <ul className="text-sm text-mist space-y-1">
              {subscription.addOns.map((a, i) => (
                <li key={i}>
                  {a.key} · {formatDate(a.purchasedAt)}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
