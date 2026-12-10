import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

export default function AddChargerPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    description: "",
    address: "",
    city: "",
    state: "",
    postalCode: "",
    latitude: "",
    longitude: "",
    category: "Private",
    connectorType: "CCS2",
    powerKw: "",
    chargingType: "DC",
    pricePerKwh: "",
    numberOfPoints: 1,
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post("/chargers", {
        ...form,
        powerKw: Number(form.powerKw),
        pricePerKwh: Number(form.pricePerKwh),
        numberOfPoints: Number(form.numberOfPoints),
        latitude: Number(form.latitude),
        longitude: Number(form.longitude),
      });
      navigate("/dashboard/provider");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">Add Charging Station</h1>
        <p className="text-sm text-ink-secondary">
          Listings are submitted for admin approval before going live publicly.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="card space-y-4 p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <input
            className="input-field"
            placeholder="Station Name"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <select
            className="input-field"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
          >
            <option value="Private">Private</option>
            <option value="Commercial">Commercial</option>
          </select>
        </div>

        <textarea
          rows={3}
          className="input-field"
          placeholder="Description & access instructions"
          required
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <input
            className="input-field"
            placeholder="Street Address"
            required
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
          />
          <input
            className="input-field"
            placeholder="City"
            required
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
          />
          <input
            className="input-field"
            placeholder="State"
            required
            value={form.state}
            onChange={(e) => setForm({ ...form, state: e.target.value })}
          />
          <input
            className="input-field"
            placeholder="Postal Code"
            required
            value={form.postalCode}
            onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
          />
          <input
            type="number"
            step="any"
            className="input-field"
            placeholder="Latitude"
            required
            value={form.latitude}
            onChange={(e) => setForm({ ...form, latitude: e.target.value })}
          />
          <input
            type="number"
            step="any"
            className="input-field"
            placeholder="Longitude"
            required
            value={form.longitude}
            onChange={(e) => setForm({ ...form, longitude: e.target.value })}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-4">
          <select
            className="input-field"
            value={form.chargingType}
            onChange={(e) => setForm({ ...form, chargingType: e.target.value })}
          >
            <option value="AC">AC</option>
            <option value="DC">DC</option>
          </select>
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
            placeholder="Power (kW)"
            required
            value={form.powerKw}
            onChange={(e) => setForm({ ...form, powerKw: e.target.value })}
          />
          <input
            type="number"
            className="input-field"
            placeholder="Price (₹/kWh)"
            required
            value={form.pricePerKwh}
            onChange={(e) => setForm({ ...form, pricePerKwh: e.target.value })}
          />
        </div>

        <button type="submit" disabled={submitting} className="btn-primary">
          {submitting ? "Submitting..." : "Submit Charger Listing"}
        </button>
      </form>
    </div>
  );
}