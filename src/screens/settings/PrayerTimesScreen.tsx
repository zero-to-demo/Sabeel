/** Settings › Prayer times (Figma 33:9049): calculation method and Asr time, with a live preview. */
import { View } from 'react-native';
import { BackHeader } from '../../components/BackHeader';
import { Screen } from '../../components/Screen';
import { Card, ListRow, Radio, RowGroup, Txt } from '../../components/ui';
import { useSettings } from '../../hooks/useSettings';
import { ASR_OPTIONS, CALCULATION_METHODS, PRAYER_LABELS } from '../../services/prayerService';
import { PRAYERS } from '../../types/prayer';
import { useTheme } from '../../theme';
import { formatTime } from '../../utils/format';

export function PrayerTimesScreen() {
  const { colors } = useTheme();
  const s = useSettings();
  const t = s.previewTimes();
  return (
    <Screen withTabBar={false}>
      <BackHeader title="Prayer times" />
      <Card bg={colors.night} style={{ flexDirection: 'row', justifyContent: 'space-between', borderRadius: 24 }}>
        {PRAYERS.map((p) => (
          <View key={p} style={{ alignItems: 'center', gap: 2 }}>
            <Txt v="caption" color={colors.textOnNightMuted}>
              {PRAYER_LABELS[p].en}
            </Txt>
            <Txt v="h3" color={colors.textOnNight}>
              {formatTime(t[p]).replace(/ (AM|PM)$/, '')}
            </Txt>
          </View>
        ))}
      </Card>
      <Txt v="caption" color={colors.textMuted}>
        Today in {s.summary.location}
      </Txt>
      <RowGroup title="CALCULATION METHOD">
        {CALCULATION_METHODS.map((m) => (
          <ListRow
            key={m.id}
            title={m.label}
            subtitle={m.region ? `${m.region} · ${m.detail}` : m.detail}
            right={<Radio selected={s.settings.method === m.id} />}
            onPress={() => s.update({ method: m.id })}
          />
        ))}
      </RowGroup>
      <RowGroup title="ASR TIME">
        {ASR_OPTIONS.map((a) => (
          <ListRow key={a.id} title={a.label} subtitle={a.detail} right={<Radio selected={s.settings.madhab === a.id} />} onPress={() => s.update({ madhab: a.id })} />
        ))}
      </RowGroup>
    </Screen>
  );
}
