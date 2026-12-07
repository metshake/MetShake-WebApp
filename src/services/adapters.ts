import { LocationData, UserRole } from '../types/metshake';

export interface AuthProviderResult {
  success: boolean;
  isDemoSession: boolean;
  provider: 'google' | 'email' | 'phone';
  userPayload?: {
    fullName: string;
    email: string;
    phone?: string;
    role: UserRole;
  };
  message: string;
}

export const authAdapter = {
  isSupabaseConfigured(): boolean {
    return Boolean(
      import.meta.env.VITE_SUPABASE_URL &&
        import.meta.env.VITE_SUPABASE_ANON_KEY
    );
  },

  async signInDemo(params: {
    provider: 'google' | 'email' | 'phone';
    role: UserRole;
    fullName?: string;
    email?: string;
    phone?: string;
  }): Promise<AuthProviderResult> {
    await new Promise((r) => setTimeout(r, 220));
    const fallbackName =
      params.fullName?.trim() ||
      (params.role === 'buyer' ? 'Hamza Tariq' : 'Bilal Siddiqui');
    const fallbackEmail =
      params.email?.trim() ||
      (params.role === 'buyer'
        ? 'hamza.buyer@metshake.demo'
        : 'bilal.seller@metshake.demo');

    return {
      success: true,
      isDemoSession: true,
      provider: params.provider,
      userPayload: {
        fullName: fallbackName,
        email: fallbackEmail,
        phone: params.phone?.trim(),
        role: params.role,
      },
      message:
        params.provider === 'google'
          ? 'Signed in with Demo Google Adapter (connect Supabase OAuth in production).'
          : 'Signed in with Demo Session Adapter.',
    };
  },

  async sendPasswordReset(email: string): Promise<{ ok: boolean; message: string }> {
    await new Promise((r) => setTimeout(r, 200));
    if (!email.includes('@')) {
      return { ok: false, message: 'Enter a valid email address.' };
    }
    return {
      ok: true,
      message: `Demo notice: Password reset simulated for ${email}. Connect Supabase Auth for live email delivery.`,
    };
  },
};

export interface GeocodingResult {
  ok: boolean;
  location?: LocationData;
  error?: string;
}

export interface WorldwideSearchPlace {
  displayName: string;
  country: string;
  city: string;
  area: string;
  lat: number;
  lng: number;
}

const KNOWN_PLACE_COORDS: Record<string, { lat: number; lng: number }> = {
  'malir, karachi': { lat: 24.8934, lng: 67.1986 },
  'clifton, karachi': { lat: 24.8138, lng: 67.0299 },
  'dha, karachi': { lat: 24.8047, lng: 67.0588 },
  'gulshan-e-iqbal, karachi': { lat: 24.918, lng: 67.0971 },
  'karachi, pakistan': { lat: 24.8607, lng: 67.0011 },
  'dha lahore, lahore': { lat: 31.4697, lng: 74.3845 },
  'lahore, pakistan': { lat: 31.5204, lng: 74.3587 },
  'f-7, islamabad': { lat: 33.7215, lng: 73.0575 },
  'islamabad, pakistan': { lat: 33.6844, lng: 73.0479 },
  'business bay, dubai': { lat: 25.185, lng: 55.2721 },
  'dubai, uae': { lat: 25.2048, lng: 55.2708 },
  'al olaya, riyadh': { lat: 24.6937, lng: 46.685 },
  'riyadh, saudi arabia': { lat: 24.7136, lng: 46.6753 },
  'london, united kingdom': { lat: 51.5072, lng: -0.1276 },
  'new york, united states': { lat: 40.7128, lng: -74.006 },
  'tokyo, japan': { lat: 35.6762, lng: 139.6503 },
};

export function getKnownCoordinates(loc: LocationData): { lat: number; lng: number } | null {
  if (
    typeof loc.lat === 'number' &&
    typeof loc.lng === 'number' &&
    Number.isFinite(loc.lat) &&
    Number.isFinite(loc.lng) &&
    (loc.lat !== 0 || loc.lng !== 0)
  ) {
    return { lat: loc.lat, lng: loc.lng };
  }
  const areaCityKey = `${loc.area}, ${loc.city}`.trim().toLowerCase();
  if (KNOWN_PLACE_COORDS[areaCityKey]) {
    return KNOWN_PLACE_COORDS[areaCityKey];
  }
  const cityCountryKey = `${loc.city}, ${loc.country}`.trim().toLowerCase();
  if (KNOWN_PLACE_COORDS[cityCountryKey]) {
    return KNOWN_PLACE_COORDS[cityCountryKey];
  }
  return null;
}

export const geocodingAdapter = {
  async detectBrowserLocation(): Promise<GeocodingResult> {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      return {
        ok: false,
        error:
          'Geolocation is not supported by this browser. Search or pick any worldwide location manually.',
      };
    }

    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;

          // 1. Primary: Free BigDataCloud client-side reverse-geocoding API (no key required)
          try {
            const bdcRes = await fetch(
              `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`
            );
            if (bdcRes.ok) {
              const bdc = await bdcRes.json();
              const rawCountry = String(bdc?.countryName || '').trim();
              const rawCity = String(
                bdc?.city || bdc?.principalSubdivision || ''
              ).trim();
              const rawArea = String(
                bdc?.locality ||
                  bdc?.localityInfo?.administrative?.[3]?.name ||
                  bdc?.localityInfo?.administrative?.[2]?.name ||
                  rawCity
              ).trim();

              if (rawCountry && (rawCity || rawArea)) {
                resolve({
                  ok: true,
                  location: {
                    country: rawCountry,
                    city: rawCity || rawArea,
                    area: rawArea || rawCity || rawCountry,
                    lat: latitude,
                    lng: longitude,
                    source: 'gps',
                  },
                });
                return;
              }
            }
          } catch {
            // Fall through to OpenStreetMap Nominatim
          }

          // 2. Fallback: Free OpenStreetMap Nominatim reverse-geocoding
          try {
            const response = await fetch(
              `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`,
              { headers: { Accept: 'application/json' } }
            );
            if (response.ok) {
              const data = await response.json();
              const addr = data?.address || {};
              const rawCountry = String(addr.country || '');
              const rawCity = String(
                addr.city ||
                  addr.town ||
                  addr.municipality ||
                  addr.county ||
                  addr.state_district ||
                  addr.state ||
                  ''
              );
              const rawArea = String(
                addr.suburb ||
                  addr.neighbourhood ||
                  addr.quarter ||
                  addr.city_district ||
                  addr.road ||
                  ''
              );

              if (rawCountry && (rawCity || rawArea)) {
                resolve({
                  ok: true,
                  location: {
                    country: rawCountry,
                    city: rawCity || rawArea,
                    area: rawArea || rawCity,
                    lat: latitude,
                    lng: longitude,
                    source: 'gps',
                  },
                });
                return;
              }
            }
          } catch {
            // Fall through to coordinate error
          }

          resolve({
            ok: false,
            error:
              'GPS coordinates captured, but reverse geocoding is temporarily unavailable. Search any city worldwide manually.',
          });
        },
        (err) => {
          if (err.code === err.PERMISSION_DENIED) {
            resolve({
              ok: false,
              error:
                'Location permission declined. Search any worldwide city or pick manually.',
            });
          } else {
            resolve({
              ok: false,
              error:
                'Unable to read GPS signal right now. Search any worldwide city manually.',
            });
          }
        },
        { enableHighAccuracy: false, timeout: 6500, maximumAge: 60000 }
      );
    });
  },

  /**
   * 100% Free worldwide place search using OpenStreetMap Nominatim + Photon (Komoot) fallback.
   * No API key or billing account required.
   */
  async searchWorldwidePlaces(query: string): Promise<WorldwideSearchPlace[]> {
    const q = query.trim();
    if (q.length < 2) return [];

    // 1. Try Nominatim
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=8&q=${encodeURIComponent(
          q
        )}`,
        { headers: { Accept: 'application/json' } }
      );
      if (response.ok) {
        const rows = (await response.json()) as Array<{
          display_name?: string;
          lat?: string;
          lon?: string;
          name?: string;
          address?: Record<string, string>;
        }>;

        const mapped = rows
          .map((row) => {
            const addr = row.address || {};
            const country = addr.country || 'Worldwide';
            const city =
              addr.city ||
              addr.town ||
              addr.village ||
              addr.municipality ||
              addr.state_district ||
              addr.state ||
              row.name ||
              country;
            const area =
              addr.suburb ||
              addr.neighbourhood ||
              addr.quarter ||
              addr.city_district ||
              row.name ||
              city;
            return {
              displayName: row.display_name || `${area}, ${city}, ${country}`,
              country,
              city,
              area,
              lat: Number(row.lat || 0),
              lng: Number(row.lon || 0),
            };
          })
          .filter((p) => Boolean(p.country && p.city));

        if (mapped.length > 0) return mapped;
      }
    } catch {
      // Fallback to Photon API
    }

    // 2. Fallback: Free Photon (Komoot OpenStreetMap search)
    try {
      const photonRes = await fetch(
        `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=8`
      );
      if (!photonRes.ok) return [];
      const photonData = (await photonRes.json()) as {
        features?: Array<{
          geometry?: { coordinates?: [number, number] };
          properties?: Record<string, string>;
        }>;
      };
      return (photonData.features || [])
        .map((feat) => {
          const props = feat.properties || {};
          const coords = feat.geometry?.coordinates || [0, 0];
          const country = props.country || 'Worldwide';
          const city = props.city || props.county || props.state || props.name || country;
          const area = props.district || props.suburb || props.locality || props.name || city;
          return {
            displayName: [area, city, country].filter(Boolean).join(', '),
            country,
            city,
            area,
            lat: Number(coords[1] || 0),
            lng: Number(coords[0] || 0),
          };
        })
        .filter((p) => Boolean(p.country && p.city));
    } catch {
      return [];
    }
  },

  async resolveLocationCoordinates(
    loc: LocationData
  ): Promise<{ lat: number; lng: number } | null> {
    const known = getKnownCoordinates(loc);
    if (known) return known;
    const query = [loc.area, loc.city, loc.country].filter(Boolean).join(', ');
    const results = await this.searchWorldwidePlaces(query);
    if (results.length > 0 && (results[0].lat !== 0 || results[0].lng !== 0)) {
      return { lat: results[0].lat, lng: results[0].lng };
    }
    return null;
  },
};

/**
 * High-speed client-side canvas image compression (max 1200px, JPEG 0.78)
 * to keep memory low and prevent mobile browser slowdowns.
 */
export async function compressImageFile(
  file: File,
  maxDim = 1200,
  quality = 0.78
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        reject(new Error('Failed to read image'));
        return;
      }
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => resolve(reader.result as string);
      img.src = reader.result;
    };
    reader.onerror = () => reject(new Error('Image read error'));
    reader.readAsDataURL(file);
  });
}

export const imgbbAdapter = {
  isConfigured(): boolean {
    return Boolean(import.meta.env.VITE_IMGBB_API_KEY);
  },

  async uploadImageFile(
    file: File
  ): Promise<{ url: string; mode: 'imgbb' | 'compressed-preview' }> {
    const compressedUrl = await compressImageFile(file);
    return { url: compressedUrl, mode: 'compressed-preview' };
  },
};

export const r2StorageAdapter = {
  getPublicVideoUrl(objectKey: string): string {
    const base = import.meta.env.VITE_CLOUDFLARE_R2_PUBLIC_URL;
    if (base) {
      return `${base.replace(/\/$/, '')}/${objectKey}`;
    }
    return `r2://metshake-media/${objectKey}`;
  },
};
