import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Calendar, Wallet, Zap, Car } from "lucide-react";
import api from "../services/api";

export default function DashboardOverview() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/dashboard/user")
      .then(({ data }) => setStats(data?.data || null))
      .catch(() => setStats(null))
      .finally(() => setLoading(false));
  }, []);

  const cards = [
    { label: "Total Bookings", value: stats?.totalBookings ?? 0, icon: Calendar },
    { label: "Upcoming Bookings", value: stats?.upcomingBookings ?? 0, icon: Zap },
    { label: "Saved Vehicles", value: stats?.totalVehicles ?? 0, icon: Car },
    { label: "Wallet Balance", value: `₹${stats?.walletBalance ?? 0}`, icon: Wallet },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink">EV User Overview</h1>
          <p className="text-sm text-ink-secondary">
            Manage your vehicles, bookings, and charging wallet in one place.
          </p>
        </div>
        <div className="flex gap-2.5">
          <Link to="/dashboard/explore" className="btn-primary">
            Find Chargers
          </Link>
          <Link to="/dashboard/garage" className="btn-secondary">
            Manage Garage
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ label, value, icon: Icon }) => (
          <div key={label} className="card p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                {label}
              </span>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                <Icon className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-3 text-2xl font-bold text-ink">
              {loading ? "—" : value}
            </p>
          </div>
        ))}
      </div>

      <div className="card p-6">
        <h2 className="text-base font-semibold text-ink">Recent Charging Activity</h2>
        {loading ? (
          <p className="mt-3 text-sm text-ink-muted">Loading activity...</p>
        ) : stats?.recentBookings?.length ? (
          <ul className="mt-4 divide-y divide-slate-100">
            {stats.recentBookings.map((booking) => (
              <li key={booking._id} className="flex items-center justify-between py-3 text-sm">
                <div>
                  <p className="font-medium text-ink">{booking.chargerName}</p>
                  <p className="text-xs text-ink-muted">{booking.date} · {booking.slot}</p>
                </div>
                <span className="rounded-md bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-800">
                  {booking.status}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-ink-secondary">
            No charging sessions recorded yet. Explore nearby chargers to book your first slot.
          </p>
        )}
      </div>
    </div>
  );
}