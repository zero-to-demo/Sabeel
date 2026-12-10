/** Settings › Language (Figma 34:9180). Daily ayah, hadith and dhikr show the chosen translation. */
import { BackHeader } from '../../components/BackHeader';
import { Screen } from '../../components/Screen';
import { ListRow, Radio, RowGroup, Txt } from '../../components/ui';
import { useSettings } from '../../hooks/useSettings';
import { useTheme } from '../../theme';

export function LanguageScreen() {
  const { colors } = useTheme();
  const s = useSettings();
  return (
    <Screen withTabBar={false}>
      <BackHeader title="Language" />
      <RowGroup>
        <ListRow title="English" right={<Radio selected={s.settings.language === 'en'} />} onPress={() => s.update({ language: 'en' })} />
        <ListRow title="اردو" subtitle="Urdu" right={<Radio selected={s.settings.language === 'ur'} />} onPress={() => s.update({ language: 'ur' })} />
      </RowGroup>
      <Txt v="small" color={colors.textMuted}>
        With Urdu, the ayah, hadith and dhikr show their Urdu translation. The rest of the app is in English for now.
      </Txt>
    </Screen>
  );
}
