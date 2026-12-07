import React, { useEffect, useState } from 'react';
import { ExternalLink, Loader2, MapPin } from 'lucide-react';
import { LocationData } from '../../types/metshake';
import { geocodingAdapter, getKnownCoordinates } from '../../services/adapters';

/**
 * 100% Free Interactive OpenStreetMap Embed Preview.
 * Uses OpenStreetMap iframe embeds & Nominatim/Photon lookup with zero paid keys.
 */
export function OpenStreetMapPreview({
  location,
  compact = false,
}: {
  location: LocationData;
  compact?: boolean;
}) {
  const initialCoords = getKnownCoordinates(location);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(
    initialCoords
  );
  const [loading, setLoading] = useState(!initialCoords);

  useEffect(() => {
    let cancelled = false;
    const known = getKnownCoordinates(location);
    if (known) {
      setCoords(known);
      setLoading(false);
      return;
    }
    setLoading(true);
    geocodingAdapter.resolveLocationCoordinates(location).then((res) => {
      if (cancelled) return;
      setCoords(res || { lat: 24.8607, lng: 67.0011 });
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [location.area, location.city, location.country, location.lat, location.lng]);

  const lat = coords?.lat ?? 24.8607;
  const lng = coords?.lng ?? 67.0011;
  const delta = compact ? 0.025 : 0.035;
  const bbox = `${(lng - delta).toFixed(5)},${(lat - delta).toFixed(5)},${(
    lng + delta
  ).toFixed(5)},${(lat + delta).toFixed(5)}`;
  const embedUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(
    bbox
  )}&layer=mapnik&marker=${lat.toFixed(5)},${lng.toFixed(5)}`;
  const fullMapUrl = `https://www.openstreetmap.org/?mlat=${lat.toFixed(
    5
  )}&mlon=${lng.toFixed(5)}#map=14/${lat.toFixed(5)}/${lng.toFixed(5)}`;

  return (
    <div className="rounded-xl overflow-hidden border border-[#D1E7DD] dark:border-[#1E4631] bg-[#F2F8F5] dark:bg-[#091C12]">
      <div className="px-3 py-2 flex items-center justify-between gap-2 border-b border-[#D1E7DD]/70 dark:border-[#1E4631] bg-white/80 dark:bg-[#102A1D]">
        <div className="flex items-center gap-1.5 min-w-0">
          <MapPin className="w-3.5 h-3.5 text-[#0D9D4B] dark:text-[#34D399] shrink-0" />
          <span className="text-[11px] font-semibold text-[#064E3B] dark:text-white truncate">
            {location.area}, {location.city}, {location.country}
          </span>
        </div>
        <a
          href={fullMapUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0D9D4B] dark:text-[#34D399] hover:underline shrink-0"
        >
          <span>Full Map</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>

      {loading ? (
        <div
          className={`${
            compact ? 'h-32' : 'h-48'
          } flex items-center justify-center text-xs text-[#064E3B] dark:text-white gap-2`}
        >
          <Loader2 className="w-4 h-4 animate-spin text-[#0D9D4B]" />
          <span>Pinning OpenStreetMap location...</span>
        </div>
      ) : (
        <iframe
          title={`Map of ${location.area}, ${location.city}`}
          src={embedUrl}
          loading="lazy"
          className={`w-full border-0 ${compact ? 'h-36' : 'h-52'}`}
        />
      )}
    </div>
  );
}
