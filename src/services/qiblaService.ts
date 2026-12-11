/**
 * Qibla direction for the compass tab (Figma "Qibla", 134:20130).
 * The bearing comes from adhan (great-circle direction to the Kaaba); everything runs on the phone.
 */
import { Coordinates, Qibla } from 'adhan';

/** The Kaaba, Makkah. */
export const KAABA = { latitude: 21.4225, longitude: 39.8262 };

/** Within this many degrees counts as facing the Qibla. */
export const ALIGNED_WITHIN = 5;

/** Degrees clockwise from true north, 0–360. */
export function qiblaBearing(latitude: number, longitude: number): number {
  return Qibla(new Coordinates(latitude, longitude));
}

/** Great-circle distance to the Kaaba in km (haversine). */
export function distanceToKaabaKm(latitude: number, longitude: number): number {
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(KAABA.latitude - latitude);
  const dLon = rad(KAABA.longitude - longitude);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(latitude)) * Math.cos(rad(KAABA.latitude)) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/** 0–360. */
export const normalize = (deg: number) => ((deg % 360) + 360) % 360;

/** How far to turn from heading to the Qibla: positive = right, negative = left, in (-180, 180]. */
export function turnBy(qibla: number, heading: number): number {
  const d = normalize(qibla - heading);
  return d > 180 ? d - 360 : d;
}

export function turnHint(qibla: number, heading: number): { aligned: boolean; label: string; right: boolean } {
  const d = turnBy(qibla, heading);
  const deg = Math.round(Math.abs(d));
  if (deg <= ALIGNED_WITHIN) return { aligned: true, label: 'You’re facing the Qibla', right: true };
  return { aligned: false, label: `Turn ${d > 0 ? 'right' : 'left'} ${deg}°`, right: d > 0 };
}
