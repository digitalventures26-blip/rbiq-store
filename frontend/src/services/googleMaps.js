import { canonicalState } from '../utils/indianStates';

const KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
export const MAP_ID = import.meta.env.VITE_GOOGLE_MAP_ID || 'DEMO_MAP_ID';
export const mapsConfigured = Boolean(KEY);

let scriptPromise = null;

// Google calls this if the key is wrong or restricted incorrectly.
if (typeof window !== 'undefined') {
  window.gm_authFailure = () => console.error('Google Maps rejected the API key. Check the key, its website restrictions and the enabled APIs.');
}

function loadScript() {
  if (window.google?.maps?.importLibrary) return Promise.resolve();
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(KEY)}&loading=async&v=weekly&region=IN&language=en`;
      s.async = true;
      s.onload = resolve;
      s.onerror = () => {
        scriptPromise = null;
        reject(new Error('Google Maps could not be loaded.'));
      };
      document.head.appendChild(s);
    });
  }
  return scriptPromise;
}

// name: 'maps' | 'places' | 'marker' | 'geocoding'
export async function loadMapsLibrary(name) {
  if (!mapsConfigured) throw new Error('Google Maps is not configured.');
  await loadScript();
  return window.google.maps.importLibrary(name);
}

// Works with both the Geocoder format (long_name) and the Places format (longText).
export function parseComponents(components = []) {
  const get = (...types) => {
    for (const t of types) {
      const c = components.find((x) => x.types?.includes(t));
      if (c) return c.long_name || c.longText || '';
    }
    return '';
  };
  const pin = get('postal_code');
  return {
    houseNumber: get('street_number', 'premise'),
    street: get('route'),
    area: get('sublocality_level_1', 'sublocality', 'neighborhood', 'sublocality_level_2'),
    city: get('locality', 'administrative_area_level_3', 'administrative_area_level_2'),
    district: get('administrative_area_level_2'),
    state: canonicalState(get('administrative_area_level_1')),
    pinCode: /^[1-9]\d{5}$/.test(pin) ? pin : '',
  };
}

export async function reverseGeocode(lat, lng) {
  try {
    const { Geocoder } = await loadMapsLibrary('geocoding');
    const { results } = await new Geocoder().geocode({ location: { lat, lng } });
    if (!results?.length) return null;
    const best = results.find((r) => r.address_components.some((c) => c.types.includes('postal_code'))) || results[0];
    return { ...parseComponents(best.address_components), formatted: best.formatted_address };
  } catch {
    return null;
  }
}