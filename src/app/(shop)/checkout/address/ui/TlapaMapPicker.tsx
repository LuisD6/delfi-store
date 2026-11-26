'use client';

import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { IoLocateOutline, IoMapOutline, IoSearchOutline } from "react-icons/io5";

interface Props {
  latitude?: number | null;
  longitude?: number | null;
  onSelectLocation: (lat: number, lng: number, suggestedStreet?: string) => void;
}

interface NominatimItem {
  display_name: string;
  lat: string;
  lon: string;
  address?: {
    road?: string;
    neighbourhood?: string;
    suburb?: string;
  };
}

const TLAPA_CENTER: [number, number] = [17.5464, -98.5763];

const createPinIcon = () =>
  L.divIcon({
    className: "delfi-map-pin",
    html: `<div style="width:28px;height:28px;border-radius:9999px;background:#111111;border:3px solid #ffffff;box-shadow:0 4px 12px rgba(0,0,0,0.35);display:flex;align-items:center;justify-content:center;"><div style="width:8px;height:8px;border-radius:9999px;background:#ffffff;"></div></div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  });

export const TlapaMapPicker = ({ latitude, longitude, onSelectLocation }: Props) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const onSelectRef = useRef(onSelectLocation);
  onSelectRef.current = onSelectLocation;

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<NominatimItem[]>([]);
  const [searching, setSearching] = useState(false);
  const [gpsStatus, setGpsStatus] = useState("");

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const initialLat = typeof latitude === "number" ? latitude : TLAPA_CENTER[0];
    const initialLng = typeof longitude === "number" ? longitude : TLAPA_CENTER[1];

    const map = L.map(containerRef.current, {
      center: [initialLat, initialLng],
      zoom: typeof latitude === "number" ? 17 : 15,
      zoomControl: true,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap",
      maxZoom: 19,
    }).addTo(map);

    const marker = L.marker([initialLat, initialLng], {
      draggable: true,
      icon: createPinIcon(),
    }).addTo(map);

    marker.on("dragend", () => {
      const pos = marker.getLatLng();
      onSelectRef.current(Number(pos.lat.toFixed(6)), Number(pos.lng.toFixed(6)));
    });

    map.on("click", (ev: L.LeafletMouseEvent) => {
      marker.setLatLng(ev.latlng);
      onSelectRef.current(Number(ev.latlng.lat.toFixed(6)), Number(ev.latlng.lng.toFixed(6)));
    });

    mapRef.current = map;
    markerRef.current = marker;

    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, [latitude, longitude]);

  useEffect(() => {
    if (
      mapRef.current &&
      markerRef.current &&
      typeof latitude === "number" &&
      typeof longitude === "number"
    ) {
      markerRef.current.setLatLng([latitude, longitude]);
    }
  }, [latitude, longitude]);

  const handleUseGps = () => {
    setGpsStatus("");
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setGpsStatus("Tu navegador no soporta geolocalización; toca el mapa para fijar el pin.");
      return;
    }

    setGpsStatus("Obteniendo ubicación GPS...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(6));
        const lng = Number(pos.coords.longitude.toFixed(6));
        if (mapRef.current && markerRef.current) {
          mapRef.current.setView([lat, lng], 17);
          markerRef.current.setLatLng([lat, lng]);
        }
        onSelectRef.current(lat, lng);
        setGpsStatus("Ubicación fijada en el mapa.");
      },
      () => {
        setGpsStatus("No se pudo leer tu GPS. Puedes mover el pin manualmente sobre el mapa.");
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleSearchStreet = async () => {
    const clean = query.trim();
    if (clean.length < 2) return;
    setSearching(true);
    setGpsStatus("");
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&bounded=1&limit=5&viewbox=-98.68,17.63,-98.48,17.46&q=${encodeURIComponent(
        `${clean}, Tlapa de Comonfort, Guerrero`
      )}`;
      const resp = await fetch(url, { headers: { Accept: "application/json" } });
      if (!resp.ok) throw new Error("Nominatim unavailable");
      const data = (await resp.json()) as NominatimItem[];
      setResults(Array.isArray(data) ? data : []);
      if (!data || data.length === 0) {
        setGpsStatus("Sin coincidencia exacta en calles; toca tu ubicación aproximada en el mapa.");
      }
    } catch {
      setResults([]);
      setGpsStatus("Búsqueda temporalmente no disponible; coloca el pin directamente en el mapa.");
    } finally {
      setSearching(false);
    }
  };

  const pickSearchResult = (item: NominatimItem) => {
    const lat = Number(Number(item.lat).toFixed(6));
    const lng = Number(Number(item.lon).toFixed(6));
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;

    if (mapRef.current && markerRef.current) {
      mapRef.current.setView([lat, lng], 17);
      markerRef.current.setLatLng([lat, lng]);
    }
    const streetSuggestion = item.address?.road || item.display_name.split(",")[0];
    onSelectRef.current(lat, lng, streetSuggestion);
    setResults([]);
    setGpsStatus(`Pin movido a: ${streetSuggestion}`);
  };

  return (
    <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3 sm:p-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
        <div>
          <p className="text-sm font-bold text-neutral-900 flex items-center gap-1.5">
            <IoMapOutline className="w-4 h-4" />
            Ubicación exacta en Tlapa de Comonfort
          </p>
          <p className="text-xs text-neutral-500">
            Busca tu calle, usa GPS o toca el mapa para que el repartidor llegue directo.
          </p>
        </div>
        <button
          type="button"
          onClick={handleUseGps}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-3 py-2 text-xs font-semibold text-neutral-900 hover:bg-neutral-100 transition-colors"
        >
          <IoLocateOutline className="w-4 h-4" />
          Usar mi ubicación GPS
        </button>
      </div>

      <div className="flex gap-2 mb-2.5">
        <div className="relative flex-1">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (!e.nativeEvent.isComposing && e.key === "Enter") {
                e.preventDefault();
                void handleSearchStreet();
              }
            }}
            placeholder="Buscar calle o referencia en Tlapa (ej. Hidalgo, Tepeyac)"
            className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
          />
        </div>
        <button
          type="button"
          onClick={handleSearchStreet}
          disabled={searching}
          className="inline-flex items-center gap-1 rounded-lg bg-neutral-950 px-3.5 py-2 text-xs font-semibold text-white hover:bg-neutral-800 disabled:bg-neutral-400"
        >
          <IoSearchOutline className="w-4 h-4" />
          {searching ? "..." : "Buscar"}
        </button>
      </div>

      {results.length > 0 && (
        <div className="mb-2.5 max-h-36 overflow-y-auto rounded-lg border border-neutral-200 bg-white divide-y divide-neutral-100">
          {results.map((item, idx) => (
            <button
              key={`${item.lat}-${item.lon}-${idx}`}
              type="button"
              onClick={() => pickSearchResult(item)}
              className="w-full text-left px-3 py-2 text-xs hover:bg-neutral-50 text-neutral-800"
            >
              {item.display_name}
            </button>
          ))}
        </div>
      )}

      <div
        ref={containerRef}
        className="w-full h-56 sm:h-64 rounded-lg border border-neutral-200 overflow-hidden z-0"
      />

      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-neutral-600">
        <span>
          {typeof latitude === "number" && typeof longitude === "number"
            ? `Pin seleccionado: ${latitude.toFixed(5)}, ${longitude.toFixed(5)}`
            : "Opcional: mueve el pin o usa tu GPS"}
        </span>
        {gpsStatus && <span className="font-medium text-neutral-800">{gpsStatus}</span>}
      </div>
    </div>
  );
};
