import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  Zap,
  LayoutDashboard,
  Compass,
  Car,
  Calendar,
  Wallet,
  User,
  PlugZap,
  Plus,
  IndianRupee,
  LogOut,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const USER_NAV = [
  { to: "/dashboard", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/dashboard/explore", label: "Explore Chargers", icon: Compass },
  { to: "/dashboard/garage", label: "My Garage", icon: Car },
  { to: "/dashboard/bookings", label: "My Bookings", icon: Calendar },
  { to: "/dashboard/wallet", label: "Wallet", icon: Wallet },
  { to: "/dashboard/profile", label: "Profile & Settings", icon: User },
];

const PROVIDER_NAV = [
  { to: "/dashboard/provider", label: "Provider Overview", icon: IndianRupee, end: true },
  { to: "/dashboard/provider/add-charger", label: "Add Charger", icon: Plus },
];

export default function DashboardLayout() {
  const { user, isProvider, logout } = useAuth();
  const navigate = useNavigate();

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
      isActive
        ? "bg-brand-50 text-brand-800"
        : "text-ink-secondary hover:bg-slate-100 hover:text-ink"
    }`;

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <div className="flex min-h-screen bg-surface-muted">
      {/* Unified Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white lg:flex">
        <div className="flex h-16 items-center gap-2.5 border-b border-slate-200 px-5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white">
            <Zap className="h-4 w-4" />
          </div>
          <span className="text-base font-bold text-ink">EV Buddy</span>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-5">
          <p className="px-3 text-xs font-semibold uppercase tracking-wider text-ink-muted">
            EV User
          </p>
          <nav className="mt-2 space-y-1">
            {USER_NAV.map(({ to, label, icon: Icon, end }) => (
              <NavLink key={to} to={to} end={end} className={linkClass}>
                <Icon className="h-4 w-4" />
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="mt-6 border-t border-slate-200 pt-5">
            <p className="px-3 text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Charger Provider
            </p>
            {isProvider ? (
              <nav className="mt-2 space-y-1">
                {PROVIDER_NAV.map(({ to, label, icon: Icon, end }) => (
                  <NavLink key={to} to={to} end={end} className={linkClass}>
                    <Icon className="h-4 w-4" />
                    {label}
                  </NavLink>
                ))}
              </nav>
            ) : (
              <div className="mt-2 rounded-lg border border-slate-200 bg-surface-muted p-3">
                <p className="text-xs text-ink-secondary">
                  Own a charger? Enable provider tools on this same account.
                </p>
                <NavLink to="/dashboard/profile" className="btn-primary mt-2.5 w-full py-1.5 text-xs">
                  <PlugZap className="h-3.5 w-3.5" />
                  Become a Provider
                </NavLink>
              </div>
            )}
          </div>
        </div>

        <div className="border-t border-slate-200 p-4">
          <div className="mb-3">
            <p className="truncate text-sm font-semibold text-ink">{user?.name || "EV Buddy User"}</p>
            <p className="truncate text-xs text-ink-muted">{user?.email}</p>
          </div>
          <button onClick={handleLogout} className="btn-secondary w-full py-2 text-xs">
            <LogOut className="h-3.5 w-3.5" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
        <Outlet />
      </main>
    </div>
  );
}