import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Search,
  MapPin,
  Zap,
  ShieldCheck,
  Wallet,
  Calendar,
  Star,
  ArrowRight,
  Building2,
  Car,
  ChevronDown,
  Navigation,
} from "lucide-react";
import Navbar from "../components/common/Navbar";
import Footer from "../components/common/Footer";
import StationMap from "../components/landing/StationMap";
import { DEMO_CHARGERS } from "../data/demoChargers";
import api, { checkBackendHealth } from "../services/api";

const POPULAR_CITIES = [
  "Delhi NCR",
  "Greater Noida",
  "Bengaluru",
  "Mumbai",
  "Pune",
  "Jaipur",
];

const FAQS = [
  {
    q: "Can I use one account as both an EV User and a Charger Provider?",
    a: "Yes. Register once as an EV User and activate your Charger Provider profile anytime from your dashboard. Both menus appear together with a single login.",
  },
  {
    q: "How do I know if a charger is compatible with my EV?",
    a: "Add your vehicle in My Garage with its connector type (CCS2, Type 2, CHAdeMO, GB/T) and AC/DC limits. EV Buddy filters and ranks stations based on verified specs.",
  },
  {
    q: "How do Charger Providers receive payouts?",
    a: "Completed bookings credit net earnings (after platform commission) to your Provider Wallet. You can withdraw to your verified bank account or UPI.",
  },
];

// Haversine formula: calculates straight-line km between two GPS points
function getDistanceKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export default function LandingPage() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [rawStations, setRawStations] = useState(DEMO_CHARGERS);
  const [usingDemoData, setUsingDemoData] = useState(true);
  const [selectedStationId, setSelectedStationId] = useState(DEMO_CHARGERS[0]._id);
  const [backendStatus, setBackendStatus] = useState("checking");
  const [openFaq, setOpenFaq] = useState(0);

  // User GPS state
  const [userLocation, setUserLocation] = useState(null);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState("");

  const requestUserLocation = () => {
    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported by your browser.");
      return;
    }
    setLocating(true);
    setLocationError("");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
        setLocating(false);
      },
      () => {
        setLocationError("Location permission denied. Click 'Use My Location' to retry.");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  useEffect(() => {
    requestUserLocation();

    checkBackendHealth()
      .then(() => setBackendStatus("online"))
      .catch(() => setBackendStatus("offline"));

    api
      .get("/chargers?limit=6&featured=true")
      .then(({ data }) => {
        if (Array.isArray(data?.data) && data.data.length > 0) {
          setRawStations(data.data);
          setSelectedStationId(data.data[0]._id);
          setUsingDemoData(false);
        }
      })
      .catch(() => {
        setRawStations(DEMO_CHARGERS);
        setUsingDemoData(true);
      });
  }, []);

  // Attach distanceKm and sort nearest-first once userLocation is available
  const stations = useMemo(() => {
    if (!userLocation) return rawStations;
    return [...rawStations]
      .map((s) => {
        const [lng, lat] = s.location?.coordinates || [0, 0];
        return {
          ...s,
          distanceKm: getDistanceKm(userLocation.lat, userLocation.lng, lat, lng),
        };
      })
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }, [rawStations, userLocation]);

  // Automatically highlight the nearest station when GPS first locks in
  useEffect(() => {
    if (userLocation && stations.length > 0) {
      setSelectedStationId(stations[0]._id);
    }
  }, [userLocation]);

  const selectedStation =
    stations.find((s) => s._id === selectedStationId) || stations[0] || null;

  const handleSearch = (e) => {
    e.preventDefault();
    const query = searchQuery.trim();
    navigate(query ? `/dashboard/explore?q=${encodeURIComponent(query)}` : "/dashboard/explore");
  };

  const handleCityClick = (city) => {
    const match = stations.find((s) => s.city.toLowerCase() === city.toLowerCase());
    if (match) {
      setSelectedStationId(match._id);
      document.getElementById("live-map")?.scrollIntoView({ behavior: "smooth" });
    } else {
      navigate(`/dashboard/explore?q=${encodeURIComponent(city)}`);
    }
  };

  return (
    <div className="min-h-screen bg-white text-ink">
      <Navbar />

      {/* Hero Section */}
      <section className="border-b border-slate-200 bg-surface-muted py-14 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3.5 py-1 text-xs font-semibold text-brand-800">
              <span
                className={`h-2 w-2 rounded-full ${
                  backendStatus === "online"
                    ? "bg-brand-600"
                    : backendStatus === "offline"
                    ? "bg-amber-500"
                    : "bg-slate-400"
                }`}
              />
              India&apos;s EV Charging Marketplace
              {backendStatus === "online" && " · API Connected"}
            </div>

            <h1 className="text-4xl font-bold tracking-tight text-ink sm:text-5xl">
              Find. Book. Charge. <span className="text-brand-600">Earn.</span>
            </h1>
            <p className="mt-4 text-base text-ink-secondary sm:text-lg">
              Discover compatible public and private EV chargers across India, plan range-safe
              journeys, book guaranteed slots, or monetize your own charging point.
            </p>

            <form
              onSubmit={handleSearch}
              className="mt-8 flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-2 shadow-card sm:flex-row"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by city, area, highway, or destination..."
                  className="w-full rounded-lg py-2.5 pl-10 pr-3 text-sm text-ink placeholder:text-slate-400 focus:outline-none"
                />
              </div>
              <button type="submit" className="btn-primary px-6">
                Find a Charger
              </button>
            </form>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <a href="#live-map" className="btn-primary">
                <Zap className="h-4 w-4" />
                Explore Map
              </a>
              <Link to="/login?role=provider" className="btn-secondary">
                <Building2 className="h-4 w-4" />
                List Your Charger
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Locations */}
      <section className="border-b border-slate-200 bg-white py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-center text-xs font-semibold uppercase tracking-wider text-ink-muted">
            Jump to a Charging Hub on the Map
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2.5">
            {POPULAR_CITIES.map((city) => (
              <button
                key={city}
                onClick={() => handleCityClick(city)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
                  selectedStation?.city === city
                    ? "border-brand-600 bg-brand-50 text-brand-800"
                    : "border-slate-200 bg-surface-muted text-ink-secondary hover:border-brand-600 hover:bg-brand-50 hover:text-brand-800"
                }`}
              >
                <MapPin className="h-3.5 w-3.5 text-brand-600" />
                {city}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Map + Nearest Stations */}
      <section id="live-map" className="bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-2xl font-bold text-ink">Charging Network &amp; Live Navigation</h2>
                {usingDemoData && (
                  <span className="rounded-md border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                    Demo Preview Data
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm text-ink-secondary">
                Allow location access to sort nearest stations and draw live driving navigation.
              </p>
            </div>
            <Link
              to="/dashboard/explore"
              className="inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:text-brand-800"
            >
              Open full explorer <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-12">
            {/* Map + Route Bar */}
            <div className="lg:col-span-7">
              <StationMap
                stations={stations}
                selectedStation={selectedStation}
                onSelectStation={(st) => setSelectedStationId(st._id)}
                userLocation={userLocation}
                onLocateMe={requestUserLocation}
                locating={locating}
                locationError={locationError}
              />
            </div>

            {/* Nearest-First Clickable Station Cards */}
            <div className="flex max-h-[480px] flex-col gap-3 overflow-y-auto pr-1 lg:col-span-5">
              {stations.map((station, idx) => {
                const active = selectedStation?._id === station._id;
                const isNearest = Boolean(userLocation) && idx === 0;
                return (
                  <button
                    key={station._id}
                    type="button"
                    onClick={() => setSelectedStationId(station._id)}
                    className={`w-full rounded-xl border p-4 text-left transition-all ${
                      active
                        ? "border-brand-600 bg-brand-50/40 shadow-card-hover"
                        : "border-slate-200 bg-white hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-md bg-brand-50 px-2 py-0.5 text-xs font-semibold text-brand-800">
                          {station.chargingType} · {station.powerKw} kW
                        </span>
                        {isNearest && (
                          <span className="rounded-md bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-700">
                            Nearest
                          </span>
                        )}
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-ink">
                        <Star className="h-3.5 w-3.5 fill-brand-600 text-brand-600" />
                        {station.averageRating?.toFixed(1) || "New"}
                      </span>
                    </div>

                    <h3 className="mt-2 text-sm font-semibold text-ink">{station.name}</h3>
                    <p className="mt-0.5 text-xs text-ink-secondary">
                      {station.address}, {station.city}
                    </p>

                    <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs">
                      <span className="font-bold text-ink">₹{station.pricePerKwh}/kWh</span>
                      <span className="inline-flex items-center gap-1 font-semibold text-brand-700">
                        <Navigation className="h-3 w-3" />
                        {typeof station.distanceKm === "number"
                          ? `${station.distanceKm.toFixed(1)} km away`
                          : `${station.availablePoints ?? 1}/${station.totalPoints ?? 1} available`}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="border-y border-slate-200 bg-surface-muted py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-2xl font-bold text-ink">How EV Buddy Works</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-4">
            {[
              { step: "01", title: "Add Your EV", desc: "Save your vehicle connector type, battery kWh, and AC/DC limits once.", icon: Car },
              { step: "02", title: "Find & Plan", desc: "Search nearby stations or plan intercity routes with AI-assisted stops.", icon: MapPin },
              { step: "03", title: "Book & Pay", desc: "Reserve an individual charging point and pay securely via wallet or Razorpay.", icon: Calendar },
              { step: "04", title: "Charge or Earn", desc: "Plug in on arrival—or list your own charger to earn recurring payouts.", icon: Wallet },
            ].map(({ step, title, desc, icon: Icon }) => (
              <div key={step} className="card p-6">
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="text-xs font-bold text-slate-400">{step}</span>
                </div>
                <h3 className="mt-4 text-base font-semibold text-ink">{title}</h3>
                <p className="mt-2 text-sm text-ink-secondary">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits: EV Owners & Charger Providers */}
      <section id="benefits" className="bg-white py-16">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 md:grid-cols-2 lg:px-8">
          <div className="card p-8">
            <span className="inline-block rounded-md bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-800">
              For EV Owners
            </span>
            <h3 className="mt-4 text-xl font-bold text-ink">
              Zero range anxiety, verified compatibility
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-ink-secondary">
              <li className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                Connector &amp; power matching based on your real EV specs.
              </li>
              <li className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                Atomic slot reservations prevent double-booking on arrival.
              </li>
              <li className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                Transparent ₹/kWh pricing, digital wallet, and instant receipts.
              </li>
            </ul>
            <Link to="/register" className="btn-primary mt-6">
              Join as EV User
            </Link>
          </div>

          <div className="card p-8">
            <span className="inline-block rounded-md bg-slate-100 px-3 py-1 text-xs font-semibold text-ink">
              For Charger Providers
            </span>
            <h3 className="mt-4 text-xl font-bold text-ink">
              Turn idle chargers into predictable revenue
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-ink-secondary">
              <li className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                List private home chargers or multi-point commercial hubs.
              </li>
              <li className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                Control pricing, operating hours, and point availability in real time.
              </li>
              <li className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                Track gross/net earnings with automated ledger and bank/UPI withdrawals.
              </li>
            </ul>
            <Link to="/login?role=provider" className="btn-secondary mt-6">
              List Your Charger
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="border-t border-slate-200 bg-surface-muted py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-2xl font-bold text-ink">Frequently Asked Questions</h2>
          <div className="mt-8 space-y-3">
            {FAQS.map((item, idx) => (
              <div key={item.q} className="card overflow-hidden">
                <button
                  onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                  className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-semibold text-ink"
                >
                  {item.q}
                  <ChevronDown
                    className={`h-4 w-4 text-slate-500 transition-transform ${
                      openFaq === idx ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {openFaq === idx && (
                  <div className="border-t border-slate-100 px-5 py-3.5 text-sm text-ink-secondary">
                    {item.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}