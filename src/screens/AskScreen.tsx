/**
 * Ask (Figma 35:9338 empty, 35:9443 answer, 35:9558 other states).
 * Talks to the content team's assistant server through askAssistant(); every answer shows
 * its sources, and rulings, crises and "no source" get their own replies.
 */
import { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Linking, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LampArt } from '../components/lamp/Lamp';
import { Chip, Icon, Txt } from '../components/ui';
import { useSabeel } from '../hooks/SabeelProvider';
import { askAssistant } from '../services/assistantService';
import type { AssistantResponse } from '../types/content';
import { layout, radius, shadow, type as T, useTheme } from '../theme';

const SUGGESTIONS = ['Why do we fast in Ramadan?', 'I feel anxious lately. Is there a dua?', 'What is a qaza prayer?'];

interface Turn {
  q: string;
  a?: AssistantResponse;
}

export function AskScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { settings } = useSabeel();
  const [text, setText] = useState('');
  const [turns, setTurns] = useState<Turn[]>([]);
  const busy = turns.length > 0 && !turns[turns.length - 1].a;

  const send = async (q: string) => {
    const question = q.trim();
    if (!question || busy) return;
    setText('');
    setTurns((t) => [...t, { q: question }]);
    const lang = settings.language === 'ur' || /[؀-ۿ]/.test(question) ? 'ur' : 'en';
    const a = await askAssistant(question, lang);
    setTurns((t) => t.map((x, i) => (i === t.length - 1 ? { ...x, a } : x)));
  };

  const tiles = [colors.goldSoft, colors.lilac, colors.mint];
  const bottom = layout.tabBarHeight + layout.tabBarInset + insets.bottom + 8;

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.canvas }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={[styles.content, { paddingTop: insets.top + 24, paddingBottom: bottom + 72 }]} keyboardShouldPersistTaps="handled">
        <View style={styles.headRow}>
          <View style={styles.title}>
            <Txt v="display">Ask</Txt>
            <Txt v="serifLarge" color={colors.textAccent}>
              anything
            </Txt>
          </View>
          <Chip label="Beta" />
        </View>
        <View style={[styles.notice, { backgroundColor: colors.lilac }]}>
          <Icon name="shield" size={18} color={colors.textAccent} />
          <Txt v="small" color={colors.textMuted} style={{ flex: 1 }}>
            Questions go online to find sources. Don’t share personal details.
          </Txt>
        </View>

        {turns.length === 0 ? (
          <>
            <View style={{ alignItems: 'center', gap: 12, marginTop: 8 }}>
              <LampArt brightness={60} size={88} />
              <View style={[styles.bubbleCenter, { backgroundColor: colors.surface }, shadow.row]}>
                <Txt v="h3" style={{ textAlign: 'center' }}>
                  Ask me about Islam. I’ll always show where the answer comes from.
                </Txt>
              </View>
            </View>
            <Txt v="overline" color={colors.textMuted}>
              TRY ONE
            </Txt>
            {SUGGESTIONS.map((s, i) => (
              <Pressable key={s} accessibilityRole="button" onPress={() => send(s)} style={[styles.suggestion, { backgroundColor: tiles[i] }]}>
                <Txt v="h3" style={{ flex: 1 }}>
                  {s}
                </Txt>
                <Icon name="arrowRight" size={20} />
              </Pressable>
            ))}
          </>
        ) : (
          turns.map((t, i) => (
            <View key={i} style={{ gap: 12 }}>
              <View style={[styles.mine, { backgroundColor: colors.primary }]}>
                <Txt v="body" color={colors.onPrimary}>
                  {t.q}
                </Txt>
              </View>
              <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start' }}>
                <LampArt brightness={60} size={28} showFace />
                <View style={[styles.answer, { backgroundColor: colors.surface }, shadow.row]}>
                  {t.a ? <Answer a={t.a} /> : <ActivityIndicator color={colors.textAccent} />}
                </View>
              </View>
            </View>
          ))
        )}
        {turns.length > 0 && (
          <Txt v="caption" color={colors.textMuted}>
            For learning only. For rulings about your own situation, ask a scholar.
          </Txt>
        )}
      </ScrollView>

      <View style={[styles.inputWrap, { bottom }]}>
        <View style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border }, shadow.float]}>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="Ask in English or Urdu…"
            placeholderTextColor={colors.textMuted}
            accessibilityLabel="Your question"
            onSubmitEditing={() => send(text)}
            returnKeyType="send"
            style={[T.body, { flex: 1, color: colors.textPrimary, paddingVertical: 12 }]}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Send"
            disabled={!text.trim() || busy}
            onPress={() => send(text)}
            style={[styles.send, { backgroundColor: colors.primary, opacity: !text.trim() || busy ? 0.5 : 1 }]}
          >
            <Icon name="send" size={20} color={colors.onPrimary} />
          </Pressable>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const KIND_LABEL: Record<AssistantResponse['kind'], string> = {
  answer: 'SOURCED ANSWER',
  suggestion: 'A SUGGESTION',
  no_source: 'NO RELIABLE SOURCE',
  ruling_referral: 'ASK A SCHOLAR',
  crisis: 'YOU ARE NOT ALONE',
  rate_limited: 'PLEASE WAIT',
  unavailable: 'NOT AVAILABLE',
};

function Answer({ a }: { a: AssistantResponse }) {
  const { colors } = useTheme();
  const icon = a.kind === 'answer' ? 'sparkle' : a.kind === 'crisis' ? 'lifebuoy' : a.kind === 'ruling_referral' ? 'scholar' : a.kind === 'no_source' ? 'searchX' : 'info';
  return (
    <View style={{ gap: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <Icon name={icon} size={16} color={a.kind === 'crisis' ? colors.danger : colors.textAccent} />
        <Txt v="overline" color={a.kind === 'crisis' ? colors.danger : colors.textAccent}>
          {KIND_LABEL[a.kind]}
        </Txt>
      </View>
      <Txt v="body">{a.message}</Txt>
      {a.suggestion && (
        <View style={[styles.source, { backgroundColor: colors.goldSoft }]}>
          <Txt v="caption" color={colors.textOnGold}>
            {a.suggestion.reference}
          </Txt>
          <Txt v="arabic" style={{ textAlign: 'right', writingDirection: 'rtl' }}>
            {a.suggestion.arabic}
          </Txt>
          <Txt v="small">{a.suggestion.translation}</Txt>
        </View>
      )}
      {a.sources.map((s) => (
        <Pressable
          key={s.id}
          accessibilityRole={s.url ? 'link' : undefined}
          disabled={!s.url}
          onPress={() => s.url && Linking.openURL(s.url)}
          style={[styles.source, { backgroundColor: colors.lilac, flexDirection: 'row', gap: 10 }]}
        >
          <Icon name="book" size={18} color={colors.textAccent} />
          <View style={{ flex: 1, gap: 2 }}>
            <Txt v="caption" color={colors.textAccent}>
              {s.title}
              {s.author ? ` · ${s.author}` : ''}
            </Txt>
            <Txt v="small" numberOfLines={4} style={{ writingDirection: 'rtl', textAlign: 'right' }}>
              {s.excerpt}
            </Txt>
          </View>
          {!!s.url && <Icon name="chevronRight" size={18} color={colors.textMuted} />}
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 16, gap: 16, width: '100%', maxWidth: 560, alignSelf: 'center' },
  headRow: { flexDirection: 'row', alignItems: 'center' },
  title: { flex: 1, flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  notice: { flexDirection: 'row', gap: 10, alignItems: 'center', borderRadius: 18, padding: 12 },
  bubbleCenter: { borderRadius: 24, padding: 16, maxWidth: 300 },
  suggestion: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 20, paddingHorizontal: 16, minHeight: 56 },
  mine: { alignSelf: 'flex-end', borderRadius: 24, borderBottomRightRadius: 8, paddingHorizontal: 16, paddingVertical: 12, maxWidth: '85%' },
  answer: { flex: 1, borderRadius: 24, borderTopLeftRadius: 8, padding: 16 },
  source: { borderRadius: 16, padding: 12, gap: 6 },
  inputWrap: { position: 'absolute', left: 0, right: 0, paddingHorizontal: 12, alignItems: 'center' },
  input: { width: '100%', maxWidth: 560, flexDirection: 'row', alignItems: 'center', borderRadius: radius.pill, borderWidth: 1, paddingLeft: 18, paddingRight: 6, minHeight: 56 },
  send: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
});
