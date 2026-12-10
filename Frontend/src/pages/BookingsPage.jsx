import { useEffect, useState } from "react";
import api from "../services/api";

export default function BookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/bookings/me")
      .then(({ data }) => setBookings(data?.data || []))
      .catch(() => setBookings([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">My Bookings</h1>
        <p className="text-sm text-ink-secondary">Track upcoming, active, and completed charging slots.</p>
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <p className="p-6 text-sm text-ink-muted">Loading bookings...</p>
        ) : bookings.length > 0 ? (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-surface-muted text-xs uppercase text-ink-muted">
              <tr>
                <th className="px-5 py-3">Station</th>
                <th className="px-5 py-3">Date &amp; Slot</th>
                <th className="px-5 py-3">Amount</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bookings.map((b) => (
                <tr key={b._id}>
                  <td className="px-5 py-3.5 font-medium text-ink">{b.chargerName}</td>
                  <td className="px-5 py-3.5 text-ink-secondary">{b.date} · {b.slot}</td>
                  <td className="px-5 py-3.5 font-semibold text-ink">₹{b.amount}</td>
                  <td className="px-5 py-3.5">
                    <span className="rounded-md bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-800">
                      {b.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="p-6 text-sm text-ink-secondary">No bookings found yet.</p>
        )}
      </div>
    </div>
  );
}