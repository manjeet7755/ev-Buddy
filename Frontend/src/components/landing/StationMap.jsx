import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  Navigation,
  LocateFixed,
  ExternalLink,
  X,
  Maximize2,
  Minimize2,
} from "lucide-react";

function createStationIcon(isSelected) {
  const bg = isSelected ? "#14532D" : "#16A34A";
  const size = isSelected ? 34 : 28;

  return L.divIcon({
    className: "ev-custom-pin",
    html: `
      <div style="
        width: ${size}px;
        height: ${size}px;
        background: ${bg};
        border: 3px solid #FFFFFF;
        border-radius: 9999px;
        box-shadow: 0 2px 8px rgba(15, 23, 42, 0.25);
        display: flex;
        align-items: center;
        justify-content: center;
        color: #FFFFFF;
        font-weight: 700;
        font-size: 13px;
      ">⚡</div>
    `,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  });
}

function createUserLocationIcon() {
  return L.divIcon({
    className: "ev-user-pin",
    html: `
      <div style="
        width: 20px;
        height: 20px;
        background: #2563EB;
        border: 3px solid #FFFFFF;
        border-radius: 9999px;
        box-shadow: 0 0 0 6px rgba(37, 99, 235, 0.22);
      "></div>
    `,
    iconSize: [20, 20],
    iconAnchor: [10, 10],
  });
}

export default function StationMap({
  stations = [],
  selectedStation,
  onSelectStation,
  userLocation,
  onLocateMe,
  locating,
  locationError,
}) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersLayerRef = useRef(null);
  const userMarkerRef = useRef(null);
  const routeLayerRef = useRef(null);
  const watchIdRef = useRef(null);

  const [routeInfo, setRouteInfo] = useState(null);
  const [loadingRoute, setLoadingRoute] = useState(false);
  const [liveTracking, setLiveTracking] = useState(false);
  const [liveCoords, setLiveCoords] = useState(null);
  const [isFullScreen, setIsFullScreen] = useState(false);

  const activeUserCoords = liveCoords || userLocation;

  // 1. Initialize Leaflet map once + trap wheel/pinch zoom inside map only
  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container || mapInstanceRef.current) return;

    const map = L.map(container, {
      center: [22.9734, 78.6569],
      zoom: 5,
      scrollWheelZoom: true,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 19,
    }).addTo(map);

    markersLayerRef.current = L.layerGroup().addTo(map);
    routeLayerRef.current = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;

    const preventPageZoom = (e) => {
      if (e.ctrlKey) {
        e.preventDefault();
        if (e.deltaY < 0) map.zoomIn();
        else if (e.deltaY > 0) map.zoomOut();
      }
    };
    container.addEventListener("wheel", preventPageZoom, { passive: false });

    return () => {
      container.removeEventListener("wheel", preventPageZoom);
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
      map.remove();
      mapInstanceRef.current = null;
      markersLayerRef.current = null;
      routeLayerRef.current = null;
      userMarkerRef.current = null;
    };
  }, []);

  // 2. Recalculate Leaflet map size & handle Esc key when toggling Full Screen
  useEffect(() => {
    const map = mapInstanceRef.current;
    document.body.style.overflow = isFullScreen ? "hidden" : "";

    if (map) {
      const timer = setTimeout(() => {
        map.invalidateSize();
      }, 150);
      return () => {
        clearTimeout(timer);
        document.body.style.overflow = "";
      };
    }
  }, [isFullScreen]);

  useEffect(() => {
    if (!isFullScreen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setIsFullScreen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isFullScreen]);

  // 3. Render user's current GPS marker
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !activeUserCoords) return;

    const { lat, lng } = activeUserCoords;
    if (!userMarkerRef.current) {
      userMarkerRef.current = L.marker([lat, lng], {
        icon: createUserLocationIcon(),
        zIndexOffset: 1000,
      })
        .bindPopup("<strong>Your Current Location</strong>")
        .addTo(map);
    } else {
      userMarkerRef.current.setLatLng([lat, lng]);
    }
  }, [activeUserCoords]);

  // 4. Render charging station markers
  useEffect(() => {
    const map = mapInstanceRef.current;
    const layer = markersLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();

    stations.forEach((station) => {
      const coords = station.location?.coordinates;
      if (!Array.isArray(coords) || coords.length !== 2) return;

      const [lng, lat] = coords;
      const isSelected = selectedStation?._id === station._id;

      const marker = L.marker([lat, lng], {
        icon: createStationIcon(isSelected),
      });

      marker.bindPopup(`
        <div style="font-family: Inter, sans-serif; min-width: 195px;">
          <div style="font-weight: 700; color: #0F172A; font-size: 13px; margin-bottom: 4px;">
            ${station.name}
          </div>
          <div style="color: #475569; font-size: 12px; margin-bottom: 6px;">
            ${station.address}, ${station.city}
          </div>
          <div style="display: flex; justify-content: space-between; font-size: 12px; font-weight: 600; color: #166534;">
            <span>${station.chargingType} · ${station.powerKw} kW</span>
            <span>₹${station.pricePerKwh}/kWh</span>
          </div>
        </div>
      `);

      marker.on("click", () => {
        if (onSelectStation) onSelectStation(station);
      });

      marker.addTo(layer);
      if (isSelected) marker.openPopup();
    });
  }, [stations, selectedStation, onSelectStation]);

  // 5. Fetch real road route (OSRM) from user's location to selected station
  useEffect(() => {
    const map = mapInstanceRef.current;
    const routeLayer = routeLayerRef.current;
    if (!map || !routeLayer) return;

    routeLayer.clearLayers();

    const coords = selectedStation?.location?.coordinates;
    if (!Array.isArray(coords) || coords.length !== 2) {
      setRouteInfo(null);
      return;
    }

    const [destLng, destLat] = coords;

    if (!activeUserCoords) {
      setRouteInfo(null);
      map.flyTo([destLat, destLng], 12, { duration: 0.8 });
      return;
    }

    const { lat: origLat, lng: origLng } = activeUserCoords;
    let cancelled = false;

    const fetchRoute = async () => {
      setLoadingRoute(true);
      try {
        const url = `https://router.project-osrm.org/route/v1/driving/${origLng},${origLat};${destLng},${destLat}?overview=full&geometries=geojson&steps=true`;
        const res = await fetch(url);
        const data = await res.json();

        if (cancelled) return;

        const route = data?.routes?.[0];
        if (route?.geometry?.coordinates?.length) {
          const latLngs = route.geometry.coordinates.map(([lng, lat]) => [lat, lng]);
          const polyline = L.polyline(latLngs, {
            color: "#16A34A",
            weight: 5,
            opacity: 0.9,
          }).addTo(routeLayer);

          map.fitBounds(polyline.getBounds(), { padding: [50, 50] });

          const firstStep = route.legs?.[0]?.steps?.[1] || route.legs?.[0]?.steps?.[0];
          const nextInstruction = firstStep?.maneuver?.type
            ? `${firstStep.maneuver.type.replace(/-/g, " ")}${firstStep.name ? ` onto ${firstStep.name}` : ""}`
            : "Follow highlighted green route";

          setRouteInfo({
            distanceKm: (route.distance / 1000).toFixed(1),
            durationMin: Math.max(1, Math.round(route.duration / 60)),
            nextInstruction,
          });
        } else {
          throw new Error("No route found");
        }
      } catch {
        if (cancelled) return;
        const fallbackLine = L.polyline(
          [
            [origLat, origLng],
            [destLat, destLng],
          ],
          { color: "#16A34A", weight: 4, dashArray: "8 8" }
        ).addTo(routeLayer);
        map.fitBounds(fallbackLine.getBounds(), { padding: [50, 50] });
        setRouteInfo({
          distanceKm: selectedStation.distanceKm?.toFixed(1) || "—",
          durationMin: null,
          nextInstruction: "Direct preview line (open Google Maps for turn-by-turn)",
        });
      } finally {
        if (!cancelled) setLoadingRoute(false);
      }
    };

    fetchRoute();

    return () => {
      cancelled = true;
    };
  }, [activeUserCoords, selectedStation]);

  // 6. Toggle live GPS tracking
  const toggleLiveNavigation = () => {
    if (liveTracking) {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
      setLiveTracking(false);
      return;
    }

    if (!navigator.geolocation) return;

    setLiveTracking(true);
    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        setLiveCoords({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
      },
      () => {
        setLiveTracking(false);
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 }
    );
  };

  const destCoords = selectedStation?.location?.coordinates;
  const googleMapsUrl =
    activeUserCoords && destCoords
      ? `https://www.google.com/maps/dir/?api=1&origin=${activeUserCoords.lat},${activeUserCoords.lng}&destination=${destCoords[1]},${destCoords[0]}&travelmode=driving`
      : null;

  return (
    <div
      className={
        isFullScreen
          ? "fixed inset-0 z-50 flex flex-col bg-white"
          : "overflow-hidden rounded-xl border border-slate-200 bg-white shadow-card"
      }
    >
      {/* Top Map Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-surface-muted px-4 py-2.5">
        <div className="flex items-center gap-2 text-xs text-ink-secondary">
          <span
            className={`h-2.5 w-2.5 rounded-full ${
              activeUserCoords ? "bg-blue-600" : "bg-slate-400"
            }`}
          />
          {activeUserCoords
            ? liveTracking
              ? "Live GPS navigation active"
              : "Your location detected — click any station for route"
            : locationError || "Share your location to navigate to nearest chargers"}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onLocateMe}
            disabled={locating}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-ink hover:bg-slate-50"
          >
            <LocateFixed className="h-3.5 w-3.5 text-brand-600" />
            {locating ? "Locating..." : activeUserCoords ? "Re-center Me" : "Use My Location"}
          </button>

          <button
            type="button"
            onClick={() => setIsFullScreen((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-ink hover:bg-slate-50"
          >
            {isFullScreen ? (
              <>
                <Minimize2 className="h-3.5 w-3.5 text-brand-600" />
                Exit Full Map
              </>
            ) : (
              <>
                <Maximize2 className="h-3.5 w-3.5 text-brand-600" />
                Full Map
              </>
            )}
          </button>
        </div>
      </div>

      {/* Leaflet Map Canvas */}
      <div
        ref={mapContainerRef}
        className={isFullScreen ? "z-0 w-full flex-1 touch-none" : "z-0 h-[380px] w-full touch-none"}
      />

      {/* Live Navigation Banner */}
      {activeUserCoords && selectedStation && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-white px-4 py-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-brand-700">
              Route to {selectedStation.name}
            </p>
            <p className="mt-0.5 text-sm font-bold text-ink">
              {loadingRoute
                ? "Calculating driving route..."
                : `${routeInfo?.distanceKm ?? "—"} km${
                    routeInfo?.durationMin ? ` · ~${routeInfo.durationMin} min drive` : ""
                  }`}
            </p>
            {routeInfo?.nextInstruction && !loadingRoute && (
              <p className="text-xs capitalize text-ink-secondary">
                Next: {routeInfo.nextInstruction}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={toggleLiveNavigation}
              className={liveTracking ? "btn-secondary py-2 text-xs" : "btn-primary py-2 text-xs"}
            >
              {liveTracking ? (
                <>
                  <X className="h-3.5 w-3.5" /> Stop Live GPS
                </>
              ) : (
                <>
                  <Navigation className="h-3.5 w-3.5" /> Start Live Navigation
                </>
              )}
            </button>

            {googleMapsUrl && (
              <a
                href={googleMapsUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-secondary py-2 text-xs"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Google Maps
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}