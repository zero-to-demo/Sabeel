/** One import for the frontend: `import { usePrayerTracking, SabeelProvider } from './src';` */
export * from './types/prayer';
export { SabeelProvider, useSabeel } from './hooks/SabeelProvider';
export { usePrayerTracking } from './hooks/usePrayerTracking';
export { useStreet } from './hooks/useStreet';
export { useDhikr } from './hooks/useDhikr';
export { useSettings } from './hooks/useSettings';
export { CITIES } from './services/locationService';
export { PRAYER_LABELS } from './services/prayerService';
export { brightnessToOpacity } from './services/lampService';
export { formatHijri, HIJRI_MONTHS, monthName } from './services/islamicDateService';
export { notificationsSupported } from './services/notificationService';

// Islamic content (ayah, hadith, dhikr) and the AI assistant client
export * from './types/content';
export { useDailyContent, useDailyDhikr } from './hooks/useDailyContent';
export { getAyahOfTheDay, getAyahForDay } from './services/ayahService';
export { getHadithOfTheDay, getHadithForDay, isScholarVerified } from './services/hadithService';
export { getDhikrOfTheDay, getDhikrForDay } from './services/dhikrService';
export { askAssistant } from './services/assistantService';
