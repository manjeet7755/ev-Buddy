import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { PlugZap, IndianRupee, Calendar, Star, Plus } from "lucide-react";
import api from "../services/api";

export default function ProviderOverview() {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/provider/overview")
      .then(({ data }) => setOverview(data?.data || null))
      .catch(() => setOverview(null))
      .finally(() => setLoading(false));
  }, []);

  const metrics = [
    { label: "Active Chargers", value: overview?.activeChargers ?? 0, icon: PlugZap },
    { label: "Total Bookings", value: overview?.totalBookings ?? 0, icon: Calendar },
    { label: "Available Withdrawal", value: `₹${overview?.availableBalance ?? 0}`, icon: IndianRupee },
    { label: "Average Rating", value: overview?.averageRating ?? "—", icon: Star },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink">Charger Provider Overview</h1>
          <p className="text-sm text-ink-secondary">
            Monitor listings, bookings, net earnings, and withdrawals.
          </p>
        </div>
        <Link to="/dashboard/provider/add-charger" className="btn-primary">
          <Plus className="h-4 w-4" />
          Add Charger
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map(({ label, value, icon: Icon }) => (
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
    </div>
  );
}