/** One import for the frontend: `import { usePrayerTracking, SabeelProvider } from './src';` */
export * from './types/prayer';
export { SabeelProvider, useSabeel } from './hooks/SabeelProvider';
export { usePrayerTracking } from './hooks/usePrayerTracking';
export { useStreet } from './hooks/useStreet';
export { useDhikr } from './hooks/useDhikr';
export { useSettings } from './hooks/useSettings';
export { CITIES, searchCities } from './services/locationService';
export { ASR_OPTIONS, CALCULATION_METHODS, PRAYER_LABELS } from './services/prayerService';
export {
  brightnessToOpacity,
  FUTURE_LAMP_OPACITY,
  LAMP_ANIMATION_MS,
  lampLook,
  moodForBrightness,
  STREET_LAMP_SCALE,
} from './services/lampService';
export { formatHijri, HIJRI_MONTHS, monthName } from './services/islamicDateService';
export { notificationsSupported } from './services/notificationService';

// Islamic content (ayah, hadith, dhikr) and the AI assistant client
export * from './types/content';
export { useDailyContent, useDailyDhikr } from './hooks/useDailyContent';
export { getAyahOfTheDay, getAyahForDay } from './services/ayahService';
export { getHadithOfTheDay, getHadithForDay, isScholarVerified } from './services/hadithService';
export { getDhikrOfTheDay, getDhikrForDay } from './services/dhikrService';
export { askAssistant } from './services/assistantService';
