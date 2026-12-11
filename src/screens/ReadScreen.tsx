/** Full ayah or hadith of the day (Figma 27:511 Ayah, 27:556 Hadith). */
import { useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { BackHeader } from '../components/BackHeader';
import { Screen } from '../components/Screen';
import { Card, Chip, Txt } from '../components/ui';
import { useDailyContent } from '../hooks/useDailyContent';
import { useSabeel } from '../hooks/SabeelProvider';
import { isScholarVerified } from '../services/hadithService';
import { useTheme } from '../theme';

export function ReadScreen() {
  const { kind } = useLocalSearchParams<{ kind: string }>();
  const { colors } = useTheme();
  const { settings } = useSabeel();
  const c = useDailyContent();
  const ur = settings.language === 'ur';
  const hadith = kind === 'hadith';
  const item = hadith ? c.hadith : c.ayah;

  return (
    <Screen withTabBar={false}>
      <BackHeader overline={hadith ? 'HADITH OF THE DAY' : 'AYAH OF THE DAY'} title={hadith ? c.hadith.collection : c.ayah.surahNameEn} serif={hadith ? `#${c.hadith.hadithNumber}` : c.ayah.key} />
      <Card bg={hadith ? colors.mint : colors.lilac} style={{ gap: 14, borderRadius: 28, padding: 20 }}>
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          {hadith && c.hadith.grade ? <Chip label={c.hadith.grade} /> : null}
          {!isScholarVerified(item) && <Chip label="Pending scholar review" />}
        </View>
        <Txt v="arabic" style={{ textAlign: 'right', writingDirection: 'rtl', fontSize: 24, lineHeight: 44 }}>
          {item.arabic}
        </Txt>
        {!hadith && (
          <Txt v="small" color={colors.textMuted}>
            {c.ayah.transliteration}
          </Txt>
        )}
        {/* Both translations are always shown; the chosen language goes first. */}
        {(ur ? ['urdu', 'english'] : ['english', 'urdu']).map((lang, i) =>
          lang === 'urdu' ? (
            <Txt key={lang} v={i === 0 ? 'urdu' : 'small'} color={i === 0 ? undefined : colors.textMuted} style={{ textAlign: 'right', writingDirection: 'rtl' }}>
              {item.urdu}
            </Txt>
          ) : (
            <Txt key={lang} v={i === 0 ? 'body' : 'small'} color={i === 0 ? undefined : colors.textMuted}>
              “{item.english}”
            </Txt>
          ),
        )}
        <Txt v="caption" color={colors.textMuted}>
          {item.reference}
          {hadith ? ` · Narrated by ${c.hadith.narrator}` : ''}
        </Txt>
      </Card>
      <Txt v="caption" color={colors.textMuted}>
        {hadith
          ? `Grade: ${c.hadith.gradeBasis}`
          : `Translation: ${ur ? c.ayah.translators.urdu : c.ayah.translators.english}`}
      </Txt>
    </Screen>
  );
}
