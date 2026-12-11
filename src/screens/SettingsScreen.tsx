/** Settings (Figma 33:8746) with the reset dialog (34:9258). */
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Screen } from '../components/Screen';
import { Sheet } from '../components/Sheet';
import { Button, Card, Icon, ListRow, RowGroup, Switch, Txt } from '../components/ui';
import { useStreet } from '../hooks/useStreet';
import { useSettings } from '../hooks/useSettings';
import { useTheme } from '../theme';

export function SettingsScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const s = useSettings();
  const street = useStreet();
  const [confirmReset, setConfirmReset] = useState(false);
  const m = street.month;

  return (
    <>
      <Screen>
        <Txt v="h1">Settings</Txt>

        <Card bg={colors.night} style={{ gap: 6, borderRadius: 28, padding: 18 }}>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
            <Txt v="h2" color={colors.textOnNight}>
              Your
            </Txt>
            <Txt v="serif" color={colors.gold}>
              {m?.monthName ?? 'month'}
            </Txt>
          </View>
          <Txt v="body" color={colors.textOnNightMuted}>
            {m ? `${m.daysSoFar} days · ${m.fullDays} radiant · ${m.goldDays} gold stars` : ' '}
          </Txt>
          <Txt v="caption" color={colors.textOnNightMuted}>
            No account needed. Everything stays on this phone.
          </Txt>
        </Card>

        {s.isDemo && (
          <Card bg={colors.goldSoft} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Icon name="sparkle" color={colors.textOnGold} />
            <Txt v="body" color={colors.textOnGold} style={{ flex: 1 }}>
              You are in the Ramadan demo. Your own lamps are safe.
            </Txt>
            <Button label="Replay" variant="ghost" style={{ height: 40, paddingHorizontal: 12 }} onPress={() => s.enterDemo().then(() => router.navigate('/'))} />
            <Button label="Exit" variant="secondary" style={{ height: 40, paddingHorizontal: 16 }} onPress={s.exitDemo} />
          </Card>
        )}

        <RowGroup title="PRAYER TIMES">
          <ListRow icon="mapPin" title="Location" value={s.summary.location} onPress={() => router.push('/prefs/location')} />
          <ListRow icon="compass" title="Calculation method" value={s.summary.method} onPress={() => router.push('/prefs/prayer-times')} />
          <ListRow icon="sunDim" title="Asr time" value={s.summary.asr} onPress={() => router.push('/prefs/prayer-times')} />
          <ListRow icon="calendar" title="Islamic date" value={s.summary.islamicDate} onPress={() => router.push('/prefs/islamic-date')} />
        </RowGroup>

        <RowGroup title="REMINDERS">
          <ListRow icon="bell" title="Prayer reminders" value={s.summary.reminders} onPress={() => router.push('/prefs/reminders')} />
        </RowGroup>

        <RowGroup title="LOOK & FEEL">
          <ListRow icon="contrast" title="Appearance" value={s.summary.appearance} onPress={() => router.push('/prefs/appearance')} />
          <ListRow
            icon="smile"
            title="Lamp faces"
            subtitle="Noor’s little face"
            right={<Switch label="Lamp faces" value={s.settings.showLampFaces} onValueChange={s.setShowLampFaces} />}
          />
          <ListRow icon="languages" title="Language" value={s.summary.language} onPress={() => router.push('/prefs/language')} />
        </RowGroup>

        <RowGroup title="READING">
          <ListRow icon="bookmark" title="Saved" subtitle="Ayahs and hadith you bookmarked" onPress={() => router.push('/saved')} />
        </RowGroup>

        <RowGroup title="PRIVACY & DATA">
          <ListRow icon="shield" title="Privacy" onPress={() => router.push('/prefs/privacy')} />
          {!s.isDemo && <ListRow icon="sparkle" title="Try Ramadan demo" subtitle="29 lamps lit. Light the last one." onPress={() => s.enterDemo().then(() => router.navigate('/'))} />}
          <ListRow icon="trash" title="Reset all data" danger onPress={() => setConfirmReset(true)} />
        </RowGroup>

        <Txt v="caption" color={colors.textMuted} style={{ textAlign: 'center' }}>
          Sabeel 1.0 · made with care for the BuildGood Ramadan Buildathon
        </Txt>
      </Screen>

      <Sheet visible={confirmReset} onClose={() => setConfirmReset(false)}>
        <Txt v="h1">Reset all data?</Txt>
        <Txt v="body" color={colors.textMuted}>
          This removes every lamp, prayer and setting from this phone. It can’t be undone.
        </Txt>
        <Button
          label="Reset everything"
          variant="danger"
          onPress={async () => {
            setConfirmReset(false);
            await s.resetAllData();
            router.replace('/onboarding');
          }}
        />
        <Button label="Keep my lamps" variant="ghost" onPress={() => setConfirmReset(false)} />
      </Sheet>
    </>
  );
}
