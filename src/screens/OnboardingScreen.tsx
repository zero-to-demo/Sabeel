/**
 * Onboarding (Figma 28:477 Meet Noor → 28:564 How it works → 28:1086 Location → 28:1124 Reminders),
 * plus the "Try Ramadan demo" shortcut for judges.
 */
import { useRouter } from 'expo-router';
import { ReactNode, useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Lamp, LampArt } from '../components/lamp/Lamp';
import { NightSky } from '../components/NightSky';
import { PRAYER_ICONS } from '../components/PrayerRow';
import { Button, Icon, Switch, Txt } from '../components/ui';
import { useSettings } from '../hooks/useSettings';
import { notificationsSupported } from '../services/notificationService';
import { PRAYER_LABELS } from '../services/prayerService';
import { PRAYERS, type LampBrightness } from '../types/prayer';
import { radius, useTheme } from '../theme';

export function OnboardingScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const s = useSettings();
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);

  // Coming back from the city list with a city chosen: move on to reminders.
  const startLocation = useRef(s.settings.location);
  useEffect(() => {
    if (step === 2 && s.settings.location && s.settings.location !== startLocation.current) setStep(3);
  }, [step, s.settings.location]);

  const finish = async () => {
    await s.completeOnboarding();
    router.replace('/');
  };

  const startDemo = async () => {
    setBusy('demo');
    await s.enterDemo();
    setBusy(null);
    router.replace('/');
  };

  const useMyLocation = async () => {
    setBusy('loc');
    setNote(null);
    const ok = await s.detectLocation().catch(() => false);
    setBusy(null);
    if (ok) setStep(3);
    else setNote('Location is off. Choose your city instead.');
  };

  const turnOnReminders = async () => {
    setBusy('rem');
    await s.enableReminders().catch(() => false);
    setBusy(null);
    finish();
  };

  const dots = (
    <View style={styles.dots} accessibilityLabel={`Step ${step + 1} of 4`}>
      {[0, 1, 2, 3].map((i) => (
        <View key={i} style={[styles.dot, { backgroundColor: i === step ? colors.gold : colors.nightRaised }, i === step && { width: 22 }]} />
      ))}
    </View>
  );

  let body: ReactNode;
  let actions: ReactNode;

  if (step === 0) {
    body = (
      <View style={styles.center}>
        <Lamp brightness={100} size={216} accessibilityLabel="Noor, fully lit and smiling" />
        <View style={[styles.row, { marginTop: 8 }]}>
          <Txt v="serif" color={colors.textOnNightMuted}>
            Meet
          </Txt>
          <Txt v="serif" color={colors.gold}>
            Noor
          </Txt>
        </View>
        <Txt v="display" color={colors.textOnNight} style={{ textAlign: 'center', marginTop: 8 }}>
          Every prayer{'\n'}lights your lamp.
        </Txt>
        <Txt v="body" color={colors.textOnNightMuted} style={{ textAlign: 'center', maxWidth: 290, marginTop: 12 }}>
          Sabeel is a gentle prayer companion. No streaks, no resets. Just light that adds up.
        </Txt>
      </View>
    );
    actions = (
      <>
        <Button label="Get started" variant="glow" onPress={() => setStep(1)} />
        <Button label="Try Ramadan demo" variant="secondary" onNight busy={busy === 'demo'} onPress={startDemo} style={{ backgroundColor: 'transparent', borderWidth: 1.5, borderColor: colors.textOnNightMuted }} />
        <Txt v="caption" color={colors.textOnNightMuted} style={{ textAlign: 'center' }}>
          For judges: 29 lamps already lit. Light the last one.
        </Txt>
      </>
    );
  } else if (step === 1) {
    body = (
      <View style={{ gap: 12 }}>
        <View>
          <Txt v="display" color={colors.textOnNight}>
            How Noor
          </Txt>
          <View style={styles.row}>
            <Txt v="display" color={colors.textOnNight}>
              lights
            </Txt>
            <Txt v="serifLarge" color={colors.gold}>
              up
            </Txt>
          </View>
        </View>
        <HowCard lamps={[0, 40, 100]} title="1 prayer = 20% light" text="Five prayers and Noor is fully radiant." />
        <HowCard lamps={[100, 60, 100]} title="Missed one? No stress." text="That day just stays a bit dim. Save it later as qaza. Nothing resets." />
        <HowCard lamps={[100, 100, 100]} title="Every month is a street" text="29 or 30 lamps in a row. Watch it glow, all the way to Eid." />
      </View>
    );
    actions = <Button label="Next" variant="glow" onPress={() => setStep(2)} />;
  } else if (step === 2) {
    body = (
      <View style={styles.center}>
        <View style={[styles.ring, { backgroundColor: colors.nightRaised }]}>
          <View style={[styles.ringInner, { backgroundColor: colors.primary === colors.gold ? colors.textAccent : colors.primary }]}>
            <Icon name="mapPin" size={44} color={colors.gold} />
          </View>
        </View>
        <Txt v="h1" color={colors.textOnNight} style={{ textAlign: 'center', marginTop: 28 }}>
          Where do you pray?
        </Txt>
        <Txt v="body" color={colors.textOnNightMuted} style={{ textAlign: 'center', maxWidth: 290, marginTop: 10 }}>
          We only use your location to work out prayer times on your phone. It is never uploaded.
        </Txt>
        <View style={[styles.infoPill, { backgroundColor: colors.nightRaised }]}>
          <Icon name="shield" size={16} color={colors.gold} />
          <Txt v="caption" color={colors.textOnNightMuted}>
            Karachi method · Hanafi Asr · change anytime
          </Txt>
        </View>
        {note && (
          <Txt v="small" color={colors.gold} style={{ textAlign: 'center', marginTop: 12 }}>
            {note}
          </Txt>
        )}
      </View>
    );
    actions = (
      <>
        <Button label="Use my location" variant="glow" icon="compass" busy={busy === 'loc'} onPress={useMyLocation} />
        <Button label="Choose a city" variant="secondary" onNight onPress={() => router.push('/prefs/location')} style={{ backgroundColor: 'transparent', borderWidth: 1.5, borderColor: colors.textOnNightMuted }} />
      </>
    );
  } else {
    const canNotify = notificationsSupported;
    body = (
      <View style={{ gap: 12 }}>
        <View style={styles.nudge}>
          <Lamp brightness={60} size={88} />
          <View style={[styles.bubble, { backgroundColor: colors.surface }]}>
            <Icon name="bell" size={18} color={colors.textAccent} />
            <Txt v="caption">Asr in 15 min ✦</Txt>
          </View>
        </View>
        <Txt v="h1" color={colors.textOnNight}>
          A gentle nudge?
        </Txt>
        <Txt v="body" color={colors.textOnNightMuted}>
          We remind you {s.settings.reminderMinutesBefore} minutes before each prayer. Pick the ones you want.
        </Txt>
        <View style={[styles.reminders, { backgroundColor: colors.nightRaised }]}>
          {PRAYERS.map((p) => (
            <View key={p} style={styles.reminderRow}>
              <Icon name={PRAYER_ICONS[p]} size={20} color={colors.gold} />
              <Txt v="h3" color={colors.textOnNight} style={{ flex: 1 }}>
                {PRAYER_LABELS[p].en}
              </Txt>
              <Switch label={`${PRAYER_LABELS[p].en} reminder`} value={s.settings.reminders[p]} onValueChange={(v) => s.setReminder(p, v)} />
            </View>
          ))}
        </View>
        {!canNotify && (
          <Txt v="caption" color={colors.textOnNightMuted}>
            Reminders work in the phone app. In the browser your choice is saved for later.
          </Txt>
        )}
      </View>
    );
    actions = (
      <>
        <Button label="Turn on reminders" variant="glow" busy={busy === 'rem'} onPress={turnOnReminders} />
        <Button label="Maybe later" variant="ghost" onNight onPress={finish} />
      </>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.night }}>
      <NightSky />
      <ScrollView contentContainerStyle={[styles.content, { paddingTop: insets.top + 40, paddingBottom: insets.bottom + 28 }]}>
        <View style={styles.topBar}>
          {step > 0 ? (
            <Pressable accessibilityRole="button" accessibilityLabel="Back" hitSlop={8} onPress={() => setStep(step - 1)}>
              <Icon name="chevronLeft" size={24} color={colors.textOnNightMuted} />
            </Pressable>
          ) : (
            <View />
          )}
          {step > 0 && step < 3 && (
            <Pressable accessibilityRole="button" hitSlop={8} onPress={() => setStep(3)}>
              <Txt v="button" color={colors.textOnNightMuted}>
                Skip
              </Txt>
            </Pressable>
          )}
        </View>
        <View style={{ flexGrow: 1 }}>{body}</View>
        <View style={{ gap: 10, marginTop: 24 }}>
          {dots}
          {actions}
        </View>
      </ScrollView>
    </View>
  );
}

function HowCard({ lamps, title, text }: { lamps: LampBrightness[]; title: string; text: string }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.how, { backgroundColor: colors.nightRaised }]}>
      <View style={{ flexDirection: 'row' }}>
        {lamps.map((b, i) => (
          <LampArt key={i} brightness={b} size={36} />
        ))}
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Txt v="h3" color={colors.textOnNight}>
          {title}
        </Txt>
        <Txt v="small" color={colors.textOnNightMuted}>
          {text}
        </Txt>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, paddingHorizontal: 24, width: '100%', maxWidth: 480, alignSelf: 'center' },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 24, marginBottom: 8 },
  center: { alignItems: 'center' },
  row: { flexDirection: 'row', alignItems: 'baseline', gap: 6 },
  dots: { flexDirection: 'row', gap: 6, alignSelf: 'center', marginBottom: 10 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  how: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 24, padding: 14 },
  ring: { width: 180, height: 180, borderRadius: 90, alignItems: 'center', justifyContent: 'center', marginTop: 40 },
  ringInner: { width: 120, height: 120, borderRadius: 60, alignItems: 'center', justifyContent: 'center' },
  infoPill: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, paddingVertical: 8, borderRadius: radius.pill, marginTop: 22 },
  nudge: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  bubble: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 10, borderRadius: radius.pill },
  reminders: { borderRadius: 24, paddingVertical: 6, paddingHorizontal: 14 },
  reminderRow: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48 },
});
