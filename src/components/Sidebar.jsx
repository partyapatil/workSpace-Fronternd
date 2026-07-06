import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const NAV_ITEMS = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/subscription", label: "Subscription" },
  { to: "/sessions", label: "Sessions" },
  { to: "/audit-log", label: "Activity Log" },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const location = useLocation();

  return (
    <aside className="w-56 shrink-0 min-h-screen border-r border-line bg-white flex flex-col">
      <div className="px-5 py-6">
        <Link to="/dashboard" className="font-display font-extrabold text-lg text-ink tracking-tight">
          Aqua<span className="text-teal-600">Ctrl</span>
        </Link>
      </div>

      <nav className="flex-1 px-3 space-y-1">
        {NAV_ITEMS.map((item) => {
          const active = location.pathname === item.to;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`block px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                active ? "bg-teal-50 text-teal-700" : "text-ink hover:bg-teal-50 hover:text-teal-700"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-line px-4 py-4">
        <p className="text-sm font-medium text-ink truncate">{user?.name}</p>
        <p className="text-xs text-mist truncate mb-3">{user?.email}</p>
        <button
          onClick={logout}
          className="w-full text-sm font-medium border border-line rounded-lg py-1.5 text-mist hover:text-ink hover:border-mist transition-colors"
        >
          Log out
        </button>
      </div>
    </aside>
  );
}
