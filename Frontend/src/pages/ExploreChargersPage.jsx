import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal, MapPin, Star } from "lucide-react";
import api from "../services/api";

export default function ExploreChargersPage() {
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [chargingType, setChargingType] = useState("");
  const [connectorType, setConnectorType] = useState("");
  const [chargers, setChargers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchChargers = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (query.trim()) params.set("q", query.trim());
      if (chargingType) params.set("chargingType", chargingType);
      if (connectorType) params.set("connectorType", connectorType);
      const { data } = await api.get(`/chargers?${params.toString()}`);
      setChargers(data?.data || []);
    } catch {
      setChargers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchChargers();
  }, [chargingType, connectorType]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">Explore Chargers</h1>
        <p className="text-sm text-ink-secondary">
          Filter by location, connector type, and AC/DC speed.
        </p>
      </div>

      <div className="card p-4">
        <div className="grid gap-3 md:grid-cols-4">
          <div className="relative md:col-span-2">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              className="input-field pl-10"
              placeholder="City, area, or station name..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <select
            className="input-field"
            value={chargingType}
            onChange={(e) => setChargingType(e.target.value)}
          >
            <option value="">All Types (AC / DC)</option>
            <option value="AC">AC</option>
            <option value="DC">DC Fast</option>
          </select>

          <select
            className="input-field"
            value={connectorType}
            onChange={(e) => setConnectorType(e.target.value)}
          >
            <option value="">All Connectors</option>
            <option value="CCS2">CCS2</option>
            <option value="Type 2">Type 2</option>
            <option value="CHAdeMO">CHAdeMO</option>
            <option value="GB/T">GB/T</option>
          </select>
        </div>
        <div className="mt-3 flex justify-end">
          <button onClick={fetchChargers} className="btn-primary">
            <SlidersHorizontal className="h-4 w-4" />
            Apply Search
          </button>
        </div>
      </div>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="card h-48 animate-pulse bg-white p-5" />
          ))}
        </div>
      ) : chargers.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-3">
          {chargers.map((station) => (
            <div key={station._id} className="card p-5">
              <div className="flex items-center justify-between">
                <span className="rounded-md bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-800">
                  {station.chargingType} · {station.powerKw} kW
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-ink">
                  <Star className="h-3.5 w-3.5 fill-brand-600 text-brand-600" />
                  {station.averageRating?.toFixed(1) || "New"}
                </span>
              </div>
              <h3 className="mt-3 text-base font-semibold text-ink">{station.name}</h3>
              <p className="mt-1 flex items-center gap-1 text-xs text-ink-secondary">
                <MapPin className="h-3.5 w-3.5 text-brand-600" />
                {station.address}, {station.city}
              </p>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="text-sm font-bold text-ink">₹{station.pricePerKwh}/kWh</span>
                <span className="text-xs font-medium text-ink-muted">{station.connectorType}</span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card p-8 text-center">
          <p className="text-sm font-medium text-ink">No matching chargers found.</p>
          <p className="mt-1 text-xs text-ink-secondary">
            Adjust your filters or connect the backend `/api/v1/chargers` endpoint to view live listings.
          </p>
        </div>
      )}
    </div>
  );
}