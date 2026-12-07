import React, { useEffect, useState } from 'react';
import { Crosshair, Globe, Loader2, MapPin, Search, X } from 'lucide-react';
import { useMetShake } from '../../context/MetShakeContext';
import {
  LOCATION_TREE,
  getAreasForCity,
  getCitiesForCountry,
} from '../../data/locations';
import { WorldwideSearchPlace, geocodingAdapter } from '../../services/adapters';

export function LocationModal() {
  const {
    locationModalOpen,
    setLocationModalOpen,
    selectedLocation,
    setManualLocation,
    requestGpsLocation,
    isDetectingLocation,
    locationNotice,
  } = useMetShake();

  const [country, setCountry] = useState(selectedLocation.country);
  const [city, setCity] = useState(selectedLocation.city);
  const [area, setArea] = useState(selectedLocation.area);

  const [worldQuery, setWorldQuery] = useState('');
  const [worldResults, setWorldResults] = useState<WorldwideSearchPlace[]>([]);
  const [isSearchingWorld, setIsSearchingWorld] = useState(false);

  useEffect(() => {
    if (!locationModalOpen) return;
    setCountry(selectedLocation.country);
    setCity(selectedLocation.city);
    setArea(selectedLocation.area);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLocationModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [locationModalOpen, selectedLocation, setLocationModalOpen]);

  useEffect(() => {
    if (!locationModalOpen) return;
    const q = worldQuery.trim();
    if (q.length < 2) {
      setWorldResults([]);
      setIsSearchingWorld(false);
      return;
    }
    setIsSearchingWorld(true);
    const timer = setTimeout(async () => {
      const results = await geocodingAdapter.searchWorldwidePlaces(q);
      setWorldResults(results);
      setIsSearchingWorld(false);
    }, 320);
    return () => clearTimeout(timer);
  }, [worldQuery, locationModalOpen]);

  if (!locationModalOpen) return null;

  const cities = getCitiesForCountry(country);
  const areas = getAreasForCity(country, city);
  const hasPresetCountry = LOCATION_TREE.some((c) => c.name === country);

  const handleCountryChange = (nextCountry: string) => {
    setCountry(nextCountry);
    const nextCities = getCitiesForCountry(nextCountry);
    const firstCity = nextCities[0] || '';
    setCity(firstCity);
    const nextAreas = getAreasForCity(nextCountry, firstCity);
    setArea(nextAreas[0] || firstCity);
  };

  const handleCityChange = (nextCity: string) => {
    setCity(nextCity);
    const nextAreas = getAreasForCity(country, nextCity);
    setArea(nextAreas[0] || nextCity);
  };

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    setManualLocation({
      country: country.trim() || 'Worldwide',
      city: city.trim() || country.trim() || 'Global',
      area: area.trim() || city.trim() || 'Center',
      source: 'manual',
    });
  };

  const handleSelectWorldwidePlace = (place: WorldwideSearchPlace) => {
    setManualLocation({
      country: place.country,
      city: place.city,
      area: place.area,
      lat: place.lat,
      lng: place.lng,
      source: 'search',
    });
    setWorldQuery('');
    setWorldResults([]);
  };

  return (
    <div
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) setLocationModalOpen(false);
      }}
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 overflow-y-auto"
    >
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] shadow-2xl overflow-hidden my-auto">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#D1E7DD] dark:border-[#1E4631]">
          <div className="flex items-center gap-2">
            <Globe className="w-5 h-5 text-[#0D9D4B] dark:text-[#34D399]" />
            <h3 className="font-display font-bold text-base text-[#064E3B] dark:text-white">
              Worldwide Location Selector
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setLocationModalOpen(false)}
            aria-label="Close location picker"
            className="p-1.5 rounded-lg hover:bg-[#F2F8F5] dark:hover:bg-[#091C12] text-[#064E3B] dark:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4 max-h-[82vh] overflow-y-auto">
          {/* Live Worldwide Search */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-[#064E3B] dark:text-white">
              Search Any Country, City, or Area Worldwide
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-[#064E3B]/50 dark:text-white/60 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={worldQuery}
                onChange={(e) => setWorldQuery(e.target.value)}
                placeholder="Type any city or area (e.g., Tokyo, Paris, Cairo, Karachi, Berlin)..."
                className="w-full pl-9 pr-9 py-2.5 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-sm text-[#064E3B] dark:text-white dark:placeholder:text-white/60 focus:outline-none focus:border-[#0D9D4B]"
              />
              {isSearchingWorld && (
                <Loader2 className="w-4 h-4 animate-spin text-[#0D9D4B] absolute right-3 top-1/2 -translate-y-1/2" />
              )}
            </div>

            {worldResults.length > 0 && (
              <div className="rounded-xl border border-[#D1E7DD] dark:border-[#1E4631] bg-[#F2F8F5] dark:bg-[#091C12] divide-y divide-[#D1E7DD]/60 dark:divide-[#1E4631] max-h-48 overflow-y-auto">
                {worldResults.map((place, idx) => (
                  <button
                    key={`${place.displayName}-${idx}`}
                    type="button"
                    onClick={() => handleSelectWorldwidePlace(place)}
                    className="w-full px-3 py-2.5 text-left hover:bg-white dark:hover:bg-[#102A1D] transition-colors flex items-start gap-2 cursor-pointer"
                  >
                    <MapPin className="w-4 h-4 text-[#0D9D4B] dark:text-[#34D399] shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#064E3B] dark:text-white truncate">
                        {place.area}, {place.city}, {place.country}
                      </p>
                      <p className="text-[11px] text-[#064E3B]/65 dark:text-white/75 truncate">
                        {place.displayName}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* GPS Detection Trigger */}
          <div className="rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] p-3.5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#064E3B] dark:text-white">
                  Automatic GPS Detection
                </p>
                <p className="text-xs text-[#064E3B]/70 dark:text-white/80">
                  Prioritize local deals in your exact neighborhood
                </p>
              </div>
              <button
                type="button"
                disabled={isDetectingLocation}
                onClick={requestGpsLocation}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#0D9D4B] hover:bg-[#0B8740] text-white text-xs font-semibold shrink-0 cursor-pointer"
              >
                {isDetectingLocation ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Detecting...</span>
                  </>
                ) : (
                  <>
                    <Crosshair className="w-3.5 h-3.5" />
                    <span>Use GPS</span>
                  </>
                )}
              </button>
            </div>
            {locationNotice && (
              <p className="mt-2 text-xs text-[#0D9D4B] dark:text-[#34D399] font-medium">
                {locationNotice}
              </p>
            )}
          </div>

          {/* 3-Step Cascading Global Selector */}
          <form onSubmit={handleApply} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-[#064E3B] dark:text-white mb-1">
                1. Country (All Regions)
              </label>
              <select
                value={hasPresetCountry ? country : '__custom__'}
                onChange={(e) => {
                  if (e.target.value !== '__custom__') {
                    handleCountryChange(e.target.value);
                  }
                }}
                className="w-full px-3 py-2.5 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-sm text-[#064E3B] dark:text-white focus:outline-none focus:border-[#0D9D4B]"
              >
                {!hasPresetCountry && (
                  <option value="__custom__">{country} (Searched / Custom)</option>
                )}
                {LOCATION_TREE.map((c) => (
                  <option key={c.code} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {cities.length > 0 ? (
              <div>
                <label className="block text-xs font-semibold text-[#064E3B] dark:text-white mb-1">
                  2. City
                </label>
                <select
                  value={cities.includes(city) ? city : cities[0] || ''}
                  onChange={(e) => handleCityChange(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-sm text-[#064E3B] dark:text-white focus:outline-none focus:border-[#0D9D4B]"
                >
                  {cities.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div>
                <label className="block text-xs font-semibold text-[#064E3B] dark:text-white mb-1">
                  2. City
                </label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Enter any city name"
                  className="w-full px-3 py-2.5 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-sm text-[#064E3B] dark:text-white dark:placeholder:text-white/60 focus:outline-none focus:border-[#0D9D4B]"
                />
              </div>
            )}

            {areas.length > 0 ? (
              <div>
                <label className="block text-xs font-semibold text-[#064E3B] dark:text-white mb-1">
                  3. Area / Neighborhood
                </label>
                <select
                  value={areas.includes(area) ? area : areas[0] || ''}
                  onChange={(e) => setArea(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-sm text-[#064E3B] dark:text-white focus:outline-none focus:border-[#0D9D4B]"
                >
                  {areas.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div>
                <label className="block text-xs font-semibold text-[#064E3B] dark:text-white mb-1">
                  3. Area / Neighborhood
                </label>
                <input
                  type="text"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  placeholder="Enter neighborhood or district"
                  className="w-full px-3 py-2.5 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-sm text-[#064E3B] dark:text-white dark:placeholder:text-white/60 focus:outline-none focus:border-[#0D9D4B]"
                />
              </div>
            )}

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setLocationModalOpen(false)}
                className="px-4 py-2 rounded-xl text-sm font-medium text-[#064E3B] dark:text-white hover:bg-[#F2F8F5] dark:hover:bg-[#091C12] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#0D9D4B] hover:bg-[#0B8740] text-white text-sm font-semibold cursor-pointer"
              >
                Apply Location
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
