import { useEffect, useState } from "react";
import { Car, Plus, Trash2, CheckCircle2 } from "lucide-react";
import api from "../services/api";

const INITIAL_VEHICLE = {
  manufacturer: "",
  model: "",
  registrationNumber: "",
  batteryCapacityKwh: "",
  estimatedRangeKm: "",
  connectorType: "CCS2",
  acChargingLimitKw: "",
  dcChargingLimitKw: "",
};

export default function GaragePage() {
  const [vehicles, setVehicles] = useState([]);
  const [form, setForm] = useState(INITIAL_VEHICLE);
  const [submitting, setSubmitting] = useState(false);

  const loadVehicles = async () => {
    try {
      const { data } = await api.get("/vehicles");
      setVehicles(data?.data || []);
    } catch {
      setVehicles([]);
    }
  };

  useEffect(() => {
    loadVehicles();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post("/vehicles", {
        ...form,
        batteryCapacityKwh: Number(form.batteryCapacityKwh),
        estimatedRangeKm: Number(form.estimatedRangeKm),
        acChargingLimitKw: Number(form.acChargingLimitKw),
        dcChargingLimitKw: Number(form.dcChargingLimitKw),
      });
      setForm(INITIAL_VEHICLE);
      await loadVehicles();
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    await api.delete(`/vehicles/${id}`);
    await loadVehicles();
  };

  const handleSetDefault = async (id) => {
    await api.patch(`/vehicles/${id}/default`);
    await loadVehicles();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">My Garage</h1>
        <p className="text-sm text-ink-secondary">
          Add your EVs so EV Buddy matches compatible connectors and calculates accurate route stops.
        </p>
      </div>

      <form onSubmit={handleAdd} className="card p-6">
        <h2 className="text-base font-semibold text-ink">Add Electric Vehicle</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <input
            className="input-field"
            placeholder="Manufacturer (e.g., Tata)"
            required
            value={form.manufacturer}
            onChange={(e) => setForm({ ...form, manufacturer: e.target.value })}
          />
          <input
            className="input-field"
            placeholder="Model (e.g., Nexon EV)"
            required
            value={form.model}
            onChange={(e) => setForm({ ...form, model: e.target.value })}
          />
          <input
            className="input-field"
            placeholder="Reg. No. (optional)"
            value={form.registrationNumber}
            onChange={(e) => setForm({ ...form, registrationNumber: e.target.value })}
          />
          <select
            className="input-field"
            value={form.connectorType}
            onChange={(e) => setForm({ ...form, connectorType: e.target.value })}
          >
            <option value="CCS2">CCS2</option>
            <option value="Type 2">Type 2</option>
            <option value="CHAdeMO">CHAdeMO</option>
            <option value="GB/T">GB/T</option>
          </select>
          <input
            type="number"
            className="input-field"
            placeholder="Battery (kWh)"
            required
            value={form.batteryCapacityKwh}
            onChange={(e) => setForm({ ...form, batteryCapacityKwh: e.target.value })}
          />
          <input
            type="number"
            className="input-field"
            placeholder="Est. Range (km)"
            required
            value={form.estimatedRangeKm}
            onChange={(e) => setForm({ ...form, estimatedRangeKm: e.target.value })}
          />
          <input
            type="number"
            className="input-field"
            placeholder="AC Limit (kW)"
            required
            value={form.acChargingLimitKw}
            onChange={(e) => setForm({ ...form, acChargingLimitKw: e.target.value })}
          />
          <input
            type="number"
            className="input-field"
            placeholder="DC Limit (kW)"
            required
            value={form.dcChargingLimitKw}
            onChange={(e) => setForm({ ...form, dcChargingLimitKw: e.target.value })}
          />
        </div>
        <button type="submit" disabled={submitting} className="btn-primary mt-4">
          <Plus className="h-4 w-4" />
          {submitting ? "Saving..." : "Add Vehicle"}
        </button>
      </form>

      <div className="grid gap-4 md:grid-cols-2">
        {vehicles.map((v) => (
          <div key={v._id} className="card p-5">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                  <Car className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-ink">
                    {v.manufacturer} {v.model}
                  </h3>
                  <p className="text-xs text-ink-muted">
                    {v.connectorType} · {v.batteryCapacityKwh} kWh · {v.estimatedRangeKm} km range
                  </p>
                </div>
              </div>
              <button
                onClick={() => handleDelete(v._id)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                aria-label="Delete vehicle"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
              <span className="text-xs text-ink-secondary">
                AC: {v.acChargingLimitKw} kW · DC: {v.dcChargingLimitKw} kW
              </span>
              {v.isDefault ? (
                <span className="inline-flex items-center gap-1 rounded-md bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-800">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Default
                </span>
              ) : (
                <button
                  onClick={() => handleSetDefault(v._id)}
                  className="text-xs font-semibold text-brand-700 hover:underline"
                >
                  Set as default
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}