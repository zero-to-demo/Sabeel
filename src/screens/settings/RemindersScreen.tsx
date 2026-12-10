/** Settings › Reminders (Figma 33:9148): master switch, one per prayer, and a preview. */
import { View } from 'react-native';
import { BackHeader } from '../../components/BackHeader';
import { PRAYER_ICONS } from '../../components/PrayerRow';
import { Screen } from '../../components/Screen';
import { Card, Icon, ListRow, RowGroup, Switch, Txt } from '../../components/ui';
import { useSettings } from '../../hooks/useSettings';
import { notificationsSupported } from '../../services/notificationService';
import { PRAYER_LABELS } from '../../services/prayerService';
import { prayerTile, useTheme } from '../../theme';
import { PRAYERS } from '../../types/prayer';

export function RemindersScreen() {
  const { colors } = useTheme();
  const s = useSettings();
  const on = s.settings.remindersEnabled;
  return (
    <Screen withTabBar={false}>
      <BackHeader title="Reminders" />
      <RowGroup>
        <ListRow
          icon="bell"
          title="Prayer reminders"
          subtitle={`${s.settings.reminderMinutesBefore} minutes before each prayer`}
          right={<Switch label="Prayer reminders" value={on} onValueChange={(v) => s.setRemindersEnabled(v)} />}
        />
      </RowGroup>
      <View style={{ opacity: on ? 1 : 0.5 }} pointerEvents={on ? 'auto' : 'none'}>
        <RowGroup title="REMIND ME FOR">
          {PRAYERS.map((p) => (
            <ListRow
              key={p}
              icon={PRAYER_ICONS[p]}
              iconBg={prayerTile(colors)[p]}
              iconColor={colors.textPrimary}
              title={PRAYER_LABELS[p].en}
              right={<Switch label={`${PRAYER_LABELS[p].en} reminder`} value={s.settings.reminders[p]} onValueChange={(v) => s.setReminder(p, v)} />}
            />
          ))}
        </RowGroup>
      </View>
      <Txt v="overline" color={colors.textAccent}>
        PREVIEW
      </Txt>
      <Card style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
        <Icon name="bell" color={colors.textAccent} />
        <View style={{ flex: 1 }}>
          <Txt v="h3">Asr in {s.settings.reminderMinutesBefore} minutes</Txt>
          <Txt v="small" color={colors.textMuted}>
            Noor is waiting to light up ✦
          </Txt>
        </View>
      </Card>
      {!notificationsSupported && (
        <Txt v="small" color={colors.textMuted}>
          Reminders are sent by the phone app. In the browser your choices are saved, but nothing is sent.
        </Txt>
      )}
    </Screen>
  );
}
