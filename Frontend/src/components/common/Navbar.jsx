import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Zap, Menu, X, LayoutDashboard, LogOut } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white">
            <Zap className="h-5 w-5" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight text-ink">
              EV Buddy
            </span>
            <span className="hidden text-xs font-medium text-brand-700 sm:block">
              Find. Book. Charge. Earn.
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-7 md:flex">
          <a href="#how-it-works" className="text-sm font-medium text-ink-secondary hover:text-brand-700">
            How It Works
          </a>
          <a href="#featured" className="text-sm font-medium text-ink-secondary hover:text-brand-700">
            Chargers
          </a>
          <a href="#benefits" className="text-sm font-medium text-ink-secondary hover:text-brand-700">
            Benefits
          </a>
          <a href="#faq" className="text-sm font-medium text-ink-secondary hover:text-brand-700">
            FAQ
          </a>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {isAuthenticated ? (
            <>
              <Link to="/dashboard" className="btn-primary">
                <LayoutDashboard className="h-4 w-4" />
                Dashboard ({user?.name?.split(" ")[0] || "Account"})
              </Link>
              <button onClick={handleLogout} className="btn-secondary">
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login?role=ev_user" className="btn-secondary">
                Login as EV User
              </Link>
              <Link to="/login?role=provider" className="btn-primary">
                Login as Charger Provider
              </Link>
            </>
          )}
        </div>

        <button
          onClick={() => setOpen((prev) => !prev)}
          className="rounded-lg border border-slate-200 p-2 text-ink md:hidden"
          aria-label="Toggle Menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            <a href="#how-it-works" onClick={() => setOpen(false)} className="text-sm font-medium text-ink-secondary">
              How It Works
            </a>
            <a href="#featured" onClick={() => setOpen(false)} className="text-sm font-medium text-ink-secondary">
              Chargers
            </a>
            <a href="#benefits" onClick={() => setOpen(false)} className="text-sm font-medium text-ink-secondary">
              Benefits
            </a>
            <a href="#faq" onClick={() => setOpen(false)} className="text-sm font-medium text-ink-secondary">
              FAQ
            </a>
            <div className="mt-2 flex flex-col gap-2 border-t border-slate-200 pt-3">
              {isAuthenticated ? (
                <>
                  <Link to="/dashboard" onClick={() => setOpen(false)} className="btn-primary w-full">
                    Dashboard
                  </Link>
                  <button onClick={handleLogout} className="btn-secondary w-full">
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login?role=ev_user" onClick={() => setOpen(false)} className="btn-secondary w-full">
                    Login as EV User
                  </Link>
                  <Link to="/login?role=provider" onClick={() => setOpen(false)} className="btn-primary w-full">
                    Login as Charger Provider
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}