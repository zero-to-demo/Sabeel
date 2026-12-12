/**
 * Ask by voice (Figma 173:46814 Mic permission, 173:46720 Listening, 173:46859 Voice review,
 * 173:46928 Mic off). The phone's speech service turns speech into text; the text is shown for
 * checking before it is sent. Audio is never saved (recordingOptions.persist stays false).
 */
import { ExpoSpeechRecognitionModule, useSpeechRecognitionEvent } from 'expo-speech-recognition';
import { useCallback, useRef, useState } from 'react';
import { Linking, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { fonts, radius, type as T, useTheme } from '../theme';
import { Segmented } from './library';
import { Sheet } from './Sheet';
import { Button, Icon, Txt } from './ui';

export type VoiceLang = 'en' | 'ur';
type Phase = 'idle' | 'explain' | 'listening' | 'review' | 'off';

const LOCALE: Record<VoiceLang, string> = { en: 'en-US', ur: 'ur-PK' };
const BARS = 24;

export function useVoice(initialLang: VoiceLang) {
  const [phase, setPhase] = useState<Phase>('idle');
  const [lang, setLang] = useState<VoiceLang>(initialLang);
  const [text, setText] = useState('');
  const [levels, setLevels] = useState<number[]>(() => Array(BARS).fill(0));
  const [notice, setNotice] = useState<string | null>(null);
  const phaseRef = useRef<Phase>('idle');
  const textRef = useRef('');
  const cancelled = useRef(false);

  const go = (p: Phase) => {
    phaseRef.current = p;
    setPhase(p);
  };

  useSpeechRecognitionEvent('result', (e) => {
    const t = e.results[0]?.transcript ?? '';
    textRef.current = t;
    setText(t);
  });
  useSpeechRecognitionEvent('volumechange', (e) => {
    // value runs from about -2 (silence) to 10 (loud)
    const v = Math.max(0, Math.min(1, (e.value + 2) / 12));
    setLevels((l) => [...l.slice(1), v]);
  });
  useSpeechRecognitionEvent('error', (e) => {
    if (cancelled.current || e.error === 'aborted') return;
    if (e.error === 'not-allowed') return go('off');
    if (e.error === 'no-speech' || e.error === 'speech-timeout') setNotice('Didn’t catch that. Try again, or type your question.');
    else if (e.error === 'network') setNotice('Voice needs internet on this phone. You can type instead.');
    else if (e.error === 'language-not-supported') setNotice('This language isn’t available for voice on this phone. Try the other one, or type.');
    else setNotice('Voice stopped. You can try again or type.');
    go('idle');
  });
  useSpeechRecognitionEvent('end', () => {
    if (phaseRef.current !== 'listening') return;
    if (!cancelled.current && textRef.current.trim()) go('review');
    else go('idle');
  });

  const listen = useCallback((l: VoiceLang) => {
    cancelled.current = false;
    textRef.current = '';
    setText('');
    setNotice(null);
    setLevels(Array(BARS).fill(0));
    go('listening');
    try {
      ExpoSpeechRecognitionModule.start({
        lang: LOCALE[l],
        interimResults: true,
        continuous: true,
        maxAlternatives: 1,
        recordingOptions: { persist: false },
        volumeChangeEventOptions: { enabled: true, intervalMillis: 120 },
      });
    } catch {
      setNotice('Voice isn’t available on this phone. You can type instead.');
      go('idle');
    }
  }, []);

  /** Mic button: explain first if we have never asked, otherwise start or show "Mic off". */
  const begin = useCallback(async () => {
    setNotice(null);
    let available = false;
    try {
      available = ExpoSpeechRecognitionModule.isRecognitionAvailable();
    } catch {
      available = false;
    }
    if (!available) return setNotice('Voice isn’t available on this phone. You can type instead.');
    const p = await ExpoSpeechRecognitionModule.getPermissionsAsync();
    if (p.granted) return listen(lang);
    go(p.canAskAgain ? 'explain' : 'off');
  }, [lang, listen]);

  const allow = useCallback(async () => {
    const p = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
    if (p.granted) listen(lang);
    else go('off');
  }, [lang, listen]);

  const finish = useCallback(() => {
    ExpoSpeechRecognitionModule.stop();
  }, []);

  const cancel = useCallback(() => {
    cancelled.current = true;
    if (phaseRef.current === 'listening') ExpoSpeechRecognitionModule.abort();
    textRef.current = '';
    setText('');
    go('idle');
  }, []);

  const switchLang = useCallback(
    (l: VoiceLang) => {
      setLang(l);
      if (phaseRef.current === 'listening') {
        cancelled.current = true;
        ExpoSpeechRecognitionModule.abort();
        setTimeout(() => listen(l), 250);
      }
    },
    [listen],
  );

  return { phase, lang, text, setText, levels, notice, clearNotice: () => setNotice(null), begin, allow, finish, cancel, switchLang, close: () => go('idle') };
}

export type VoiceState = ReturnType<typeof useVoice>;

/** Mic permission explainer, shown before the system prompt. */
export function MicExplainSheet({ voice }: { voice: VoiceState }) {
  const { colors } = useTheme();
  return (
    <Sheet visible={voice.phase === 'explain'} onClose={voice.close}>
      <View style={{ alignItems: 'center', gap: 12 }}>
        <View style={[styles.micCircle, { backgroundColor: colors.lilac }]}>
          <Icon name="mic" size={28} color={colors.textAccent} />
        </View>
        <Txt v="h2" style={{ textAlign: 'center' }}>
          Ask with your voice
        </Txt>
        <Txt v="small" color={colors.textMuted} style={{ textAlign: 'center' }}>
          Sabeel listens only while you are recording. Your phone’s speech service turns your voice into text you can check before sending. The audio is never saved.
        </Txt>
      </View>
      <Button label="Allow microphone" onPress={voice.allow} />
      <Pressable accessibilityRole="button" onPress={voice.close} style={styles.textBtn}>
        <Txt v="button" color={colors.textAccent}>
          Type instead
        </Txt>
      </Pressable>
    </Sheet>
  );
}

/** Listening sheet: live words, language switch, level bars, cancel / finish / type. */
export function ListeningSheet({ voice }: { voice: VoiceState }) {
  const { colors } = useTheme();
  const ur = voice.lang === 'ur';
  return (
    <Sheet visible={voice.phase === 'listening'} onClose={voice.cancel}>
      <View style={styles.listenHead}>
        <View style={[styles.redDot, { backgroundColor: colors.danger }]} />
        <Txt v="h3">Listening</Txt>
        <View style={{ flex: 1 }} />
        <View style={{ width: 150 }}>
          <Segmented
            value={voice.lang}
            onChange={voice.switchLang}
            options={[
              { value: 'en', label: 'English' },
              { value: 'ur', label: 'اردو' },
            ]}
          />
        </View>
      </View>
      <View style={[styles.transcript, { backgroundColor: colors.surfaceMuted, borderColor: colors.border }]} accessibilityLiveRegion="polite">
        <Txt
          style={
            ur
              ? { fontFamily: fonts.urdu, fontSize: 18, lineHeight: 38, textAlign: 'right', writingDirection: 'rtl', color: voice.text ? colors.textPrimary : colors.textMuted }
              : { fontFamily: fonts.serif, fontSize: 24, lineHeight: 30, color: voice.text ? colors.textPrimary : colors.textMuted }
          }
        >
          {voice.text || (ur ? 'بولتے جائیں، الفاظ یہاں آئیں گے' : 'Words appear as you speak')}
        </Txt>
      </View>
      <View style={styles.wave} importantForAccessibility="no-hide-descendants">
        {voice.levels.map((v, i) => (
          <View key={i} style={{ width: 4, borderRadius: 2, height: 6 + v * 34, backgroundColor: i > voice.levels.length - 6 ? colors.primary : colors.borderStrong }} />
        ))}
      </View>
      <View style={styles.controls}>
        <Pressable accessibilityRole="button" accessibilityLabel="Cancel" onPress={voice.cancel} style={styles.side}>
          <View style={[styles.sideBtn, { backgroundColor: colors.surfaceMuted }]}>
            <Icon name="x" size={20} color={colors.textPrimary} />
          </View>
          <Txt v="caption" color={colors.textMuted}>
            Cancel
          </Txt>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Finish speaking" onPress={voice.finish} style={styles.side}>
          <View style={[styles.stop, { backgroundColor: colors.primary }]}>
            <View style={[styles.stopSquare, { backgroundColor: colors.onPrimary }]} />
          </View>
          <Txt v="caption" color={colors.textAccent}>
            Tap to finish
          </Txt>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Type instead" onPress={voice.cancel} style={styles.side}>
          <View style={[styles.sideBtn, { backgroundColor: colors.surfaceMuted }]}>
            <Txt style={{ fontFamily: fonts.heading, fontSize: 15, color: colors.textPrimary }}>Aa</Txt>
          </View>
          <Txt v="caption" color={colors.textMuted}>
            Type
          </Txt>
        </Pressable>
      </View>
      <Txt v="caption" color={colors.textMuted} style={{ textAlign: 'center' }}>
        Your voice is turned into text. Audio is never saved.
      </Txt>
    </Sheet>
  );
}

/** Voice review: the heard text, editable, with record again and send. Replaces the input bar. */
export function VoiceReview({ voice, onSend, busy }: { voice: VoiceState; onSend: (q: string) => void; busy: boolean }) {
  const { colors } = useTheme();
  const ur = voice.lang === 'ur';
  const ready = !!voice.text.trim() && !busy;
  return (
    <View style={[styles.review, { backgroundColor: colors.surface, borderColor: colors.primary }]}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <View style={[styles.heard, { backgroundColor: colors.lilac }]}>
          <Icon name="mic" size={14} color={colors.textAccent} />
          <Txt v="caption" color={colors.textAccent}>
            Heard in {ur ? 'Urdu' : 'English'}
          </Txt>
        </View>
        <View style={{ flex: 1 }} />
        <Pressable accessibilityRole="button" onPress={voice.begin} style={styles.again} hitSlop={6}>
          <Icon name="refresh" size={14} color={colors.textPrimary} />
          <Txt v="caption">Record again</Txt>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Discard" onPress={voice.cancel} hitSlop={8} style={{ marginLeft: 10 }}>
          <Icon name="x" size={16} color={colors.textMuted} />
        </Pressable>
      </View>
      <TextInput
        value={voice.text}
        onChangeText={voice.setText}
        multiline
        accessibilityLabel="Your question, heard from your voice. Edit before sending"
        style={[
          ur ? { fontFamily: fonts.urdu, fontSize: 17, lineHeight: 36, textAlign: 'right', writingDirection: 'rtl' } : { fontFamily: fonts.serif, fontSize: 24, lineHeight: 30 },
          { color: colors.textPrimary, maxHeight: 160, padding: 0 },
        ]}
      />
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Txt v="caption" color={colors.textMuted} style={{ flex: 1, fontFamily: T.small.fontFamily }}>
          Tap the text to edit before sending
        </Txt>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Send"
          disabled={!ready}
          onPress={() => {
            const q = voice.text;
            voice.cancel();
            onSend(q);
          }}
          style={[styles.send, { backgroundColor: colors.primary, opacity: ready ? 1 : 0.5 }]}
        >
          <Icon name="send" size={20} color={colors.onPrimary} />
        </Pressable>
      </View>
    </View>
  );
}

/** Mic off: the permission was refused for good; point to Settings. */
export function MicOffCard({ voice }: { voice: VoiceState }) {
  const { colors } = useTheme();
  if (voice.phase !== 'off') return null;
  return (
    <View style={[styles.off, { backgroundColor: colors.peach }]}>
      <View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
        <View style={[styles.offIcon, { backgroundColor: colors.surface }]}>
          <Icon name="mic" size={18} color={colors.danger} />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Txt v="h3">Microphone is off</Txt>
          <Txt v="small" color={colors.textMuted}>
            Turn it on in Settings to ask by voice. You can still type.
          </Txt>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Dismiss" onPress={voice.close} hitSlop={8}>
          <Icon name="x" size={16} color={colors.textMuted} />
        </Pressable>
      </View>
      <Pressable accessibilityRole="button" onPress={() => Linking.openSettings().catch(() => {})} style={[styles.openSettings, { backgroundColor: colors.surface }]}>
        <Txt v="button" color={colors.textAccent}>
          Open Settings
        </Txt>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  micCircle: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
  textBtn: { height: 44, alignItems: 'center', justifyContent: 'center' },
  listenHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  redDot: { width: 10, height: 10, borderRadius: 5 },
  transcript: { minHeight: 110, borderRadius: 24, borderWidth: 1, padding: 18, justifyContent: 'center' },
  wave: { height: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4 },
  controls: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-around' },
  side: { alignItems: 'center', gap: 6, minWidth: 72 },
  sideBtn: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  stop: { width: 76, height: 76, borderRadius: 38, alignItems: 'center', justifyContent: 'center' },
  stopSquare: { width: 22, height: 22, borderRadius: 6 },
  review: { width: '100%', maxWidth: 560, borderRadius: 28, borderWidth: 1.5, padding: 16, gap: 12 },
  heard: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 },
  again: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  send: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  off: { width: '100%', maxWidth: 560, borderRadius: 28, padding: 16, gap: 14 },
  offIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  openSettings: { height: 44, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
});
