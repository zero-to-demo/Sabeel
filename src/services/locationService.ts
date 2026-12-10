/**
 * Where the user is: the phone's location, or a city they pick.
 * The result is saved in settings, so prayer times keep working offline.
 */
import * as Location from 'expo-location';
import { SavedLocation } from '../types/prayer';

export interface City {
  id: string;
  name: string;
  country: string;
  latitude: number;
  longitude: number;
}

export const CITIES: City[] = [
  { id: 'karachi', name: 'Karachi', country: 'Pakistan', latitude: 24.8607, longitude: 67.0011 },
  { id: 'lahore', name: 'Lahore', country: 'Pakistan', latitude: 31.5204, longitude: 74.3587 },
  { id: 'islamabad', name: 'Islamabad', country: 'Pakistan', latitude: 33.6844, longitude: 73.0479 },
  { id: 'rawalpindi', name: 'Rawalpindi', country: 'Pakistan', latitude: 33.5651, longitude: 73.0169 },
  { id: 'peshawar', name: 'Peshawar', country: 'Pakistan', latitude: 34.0151, longitude: 71.5249 },
  { id: 'quetta', name: 'Quetta', country: 'Pakistan', latitude: 30.1798, longitude: 66.975 },
  { id: 'multan', name: 'Multan', country: 'Pakistan', latitude: 30.1575, longitude: 71.5249 },
  { id: 'faisalabad', name: 'Faisalabad', country: 'Pakistan', latitude: 31.4504, longitude: 73.135 },
  { id: 'makkah', name: 'Makkah', country: 'Saudi Arabia', latitude: 21.3891, longitude: 39.8579 },
  { id: 'madinah', name: 'Madinah', country: 'Saudi Arabia', latitude: 24.5247, longitude: 39.5692 },
  { id: 'dubai', name: 'Dubai', country: 'United Arab Emirates', latitude: 25.2048, longitude: 55.2708 },
  { id: 'istanbul', name: 'Istanbul', country: 'Turkey', latitude: 41.0082, longitude: 28.9784 },
  { id: 'cairo', name: 'Cairo', country: 'Egypt', latitude: 30.0444, longitude: 31.2357 },
  { id: 'dhaka', name: 'Dhaka', country: 'Bangladesh', latitude: 23.8103, longitude: 90.4125 },
  { id: 'jakarta', name: 'Jakarta', country: 'Indonesia', latitude: -6.2088, longitude: 106.8456 },
  { id: 'kualalumpur', name: 'Kuala Lumpur', country: 'Malaysia', latitude: 3.139, longitude: 101.6869 },
  { id: 'london', name: 'London', country: 'United Kingdom', latitude: 51.5074, longitude: -0.1278 },
  { id: 'newyork', name: 'New York', country: 'United States', latitude: 40.7128, longitude: -74.006 },
  { id: 'toronto', name: 'Toronto', country: 'Canada', latitude: 43.6532, longitude: -79.3832 },
];

/** Used when no location is set yet, e.g. in demo mode. */
export const DEFAULT_CITY = CITIES[0];

export function cityLocation(city: City): SavedLocation {
  return { mode: 'city', label: city.id, latitude: city.latitude, longitude: city.longitude };
}

export function findCity(id: string): City | undefined {
  return CITIES.find((c) => c.id === id);
}

/**
 * Ask for permission and read the phone's position.
 * Returns null if the user says no or the position can't be read;
 * then offer the city list.
 */
export async function getDeviceLocation(): Promise<SavedLocation | null> {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') return null;
    const last = await Location.getLastKnownPositionAsync();
    const pos =
      last ?? (await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }));
    return {
      mode: 'auto',
      label: 'current',
      latitude: round(pos.coords.latitude),
      longitude: round(pos.coords.longitude),
    };
  } catch {
    return null;
  }
}

/**
 * "Use my location — updates when you travel": re-read the position without
 * asking again. Returns null if permission isn't already granted or it fails.
 */
export async function refreshDeviceLocation(): Promise<SavedLocation | null> {
  try {
    const perm = await Location.getForegroundPermissionsAsync();
    if (!perm.granted) return null;
    const pos =
      (await Location.getLastKnownPositionAsync()) ??
      (await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }));
    return {
      mode: 'auto',
      label: 'current',
      latitude: round(pos.coords.latitude),
      longitude: round(pos.coords.longitude),
    };
  } catch {
    return null;
  }
}

/** Moved far enough (~5 km) that prayer times could change by a minute. */
export function hasMoved(a: SavedLocation, b: SavedLocation): boolean {
  return Math.abs(a.latitude - b.latitude) > 0.05 || Math.abs(a.longitude - b.longitude) > 0.05;
}

/** City search box: matches name or country, case-insensitive. Empty query = all. */
export function searchCities(query: string): City[] {
  const q = query.trim().toLowerCase();
  if (!q) return CITIES;
  return CITIES.filter((c) => c.name.toLowerCase().includes(q) || c.country.toLowerCase().includes(q));
}

/** Closest city in the list, e.g. to label "Rawalpindi · current". */
export function nearestCity(latitude: number, longitude: number): City {
  let best = CITIES[0];
  let bestD = Infinity;
  for (const c of CITIES) {
    const d = (c.latitude - latitude) ** 2 + ((c.longitude - longitude) * Math.cos((latitude * Math.PI) / 180)) ** 2;
    if (d < bestD) {
      bestD = d;
      best = c;
    }
  }
  return best;
}

/** What to show next to "Location" in Settings. */
export function locationLabel(loc: SavedLocation | null): string {
  if (!loc) return DEFAULT_CITY.name;
  if (loc.mode === 'city') return findCity(loc.label)?.name ?? loc.label;
  return nearestCity(loc.latitude, loc.longitude).name;
}

/** Two decimals (~1 km) is plenty for prayer times and keeps less detail on the device. */
const round = (n: number) => Math.round(n * 100) / 100;
