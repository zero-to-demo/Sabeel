/**
 * "Share your street" sheet (Figma 143:26858, Saved state 143:31911).
 * Pick Story 9:16 or Post 4:5 and Night or Dawn, then save the picture to photos or
 * open the phone's share menu. The picture is made on the phone; nothing is uploaded.
 */
import { Asset, requestPermissionsAsync } from 'expo-media-library';
import * as Sharing from 'expo-sharing';
import { useEffect, useRef, useState } from 'react';
import { type HostInstance, Platform, Pressable, StyleSheet, View } from 'react-native';
import { captureRef } from 'react-native-view-shot';
import { useTheme } from '../theme';
import type { MonthlyProgress } from '../types/prayer';
import { SHARE_H, SHARE_W, ShareCard, type ShareLook, type ShareShape } from './ShareCard';
import { Sheet } from './Sheet';
import { Button, Icon, Txt } from './ui';

const PREVIEW_W = 128;

export function ShareSheet({ visible, onClose, month, showFace }: { visible: boolean; onClose: () => void; month: MonthlyProgress; showFace: boolean }) {
  const { colors } = useTheme();
  const [shape, setShape] = useState<ShareShape>('story');
  const [look, setLook] = useState<ShareLook>('night');
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [sharing, setSharing] = useState(false);
  const shot = useRef<HostInstance>(null);
  // The picture for the current choice, made ahead of time so Share opens at once.
  const ready = useRef<{ key: string; uri: Promise<string> } | null>(null);
  const choice = [shape, look, showFace, month.hijriYear, month.hijriMonth, month.daysSoFar, month.totalPrayers, month.goldDays].join('|');

  const pick = (fn: () => void) => {
    fn();
    setSaved(false);
    setNote(null);
  };

  // The SVG art can need a frame or two before it is drawn, so a failed capture is retried.
  const snap = async (): Promise<string> => {
    for (let attempt = 0; ; attempt++) {
      try {
        return await captureRef(shot, { format: 'png', quality: 1, result: 'tmpfile' });
      } catch (e) {
        if (attempt >= 3) throw e;
        await new Promise((r) => setTimeout(r, 250));
      }
    }
  };
  const capture = () => {
    if (ready.current?.key !== choice) ready.current = { key: choice, uri: snap() };
    const pending = ready.current;
    return pending.uri.catch((e) => {
      if (ready.current === pending) ready.current = null; // try afresh next time
      throw e;
    });
  };

  // Start making the picture once the sheet has opened, and again after each change.
  useEffect(() => {
    if (!visible || Platform.OS === 'web') return;
    const t = setTimeout(() => {
      capture().catch(() => {});
    }, 450);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, choice]);

  const save = async () => {
    if (busy) return;
    if (Platform.OS === 'web') {
      setNote('Saving works in the Sabeel app on your phone.');
      return;
    }
    setBusy(true);
    setNote(null);
    try {
      const perm = await requestPermissionsAsync(true, []);
      if (!perm.granted) {
        setNote('Allow Sabeel to add photos to save the picture.');
        return;
      }
      await Asset.create(await capture());
      setSaved(true);
    } catch {
      setNote('Could not save the picture. Try again.');
    } finally {
      setBusy(false);
    }
  };

  const share = async () => {
    if (sharing) return; // ignore extra taps while the share menu is on its way
    setSharing(true);
    setNote(null);
    try {
      if (!(await Sharing.isAvailableAsync())) throw new Error('unavailable');
      await Sharing.shareAsync(await capture(), {
        mimeType: 'image/png',
        dialogTitle: 'Share your street',
      });
    } catch {
      setNote(Platform.OS === 'web' ? 'Sharing works in the Sabeel app on your phone.' : 'Could not make the picture. Try again.');
    } finally {
      setSharing(false);
    }
  };

  const k = PREVIEW_W / SHARE_W;
  const previewH = SHARE_H[shape] * k;

  return (
    <Sheet visible={visible} onClose={onClose}>
      {/* Full-size copy, off screen, is what gets saved. */}
      <View style={styles.offscreen} pointerEvents="none">
        <ShareCard ref={shot} month={month} look={look} shape={shape} showFace={showFace} />
      </View>

      <View style={{ gap: 4 }}>
        <View style={styles.title}>
          <Txt v="h2">Share your</Txt>
          <Txt v="serif" color={colors.textAccent}>
            street
          </Txt>
        </View>
        <Txt v="small" color={colors.textMuted}>
          Pick a look. Only your lamps and counts are shown. No name, no prayer details.
        </Txt>
      </View>

      <View accessibilityRole="tablist" style={[styles.segment, { backgroundColor: colors.lilac }]}>
        {(['story', 'post'] as ShareShape[]).map((s) => {
          const on = s === shape;
          return (
            <Pressable
              key={s}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              onPress={() => pick(() => setShape(s))}
              style={[styles.segBtn, on && { backgroundColor: colors.surface }]}
            >
              <Txt v="button" color={on ? colors.textAccent : colors.textPrimary}>
                {s === 'story' ? 'Story 9:16' : 'Post 4:5'}
              </Txt>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.previews}>
        {(['night', 'dawn'] as ShareLook[]).map((l) => {
          const on = l === look;
          return (
            <Pressable
              key={l}
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
              accessibilityLabel={l === 'night' ? 'Night' : 'Dawn'}
              onPress={() => pick(() => setLook(l))}
              style={{ alignItems: 'center', gap: 6 }}
            >
              <View
                style={[
                  styles.frame,
                  {
                    width: PREVIEW_W + 6,
                    height: previewH + 6,
                    borderColor: on ? colors.primary : 'transparent',
                  },
                ]}
              >
                <View
                  style={{
                    width: PREVIEW_W,
                    height: previewH,
                    borderRadius: 13,
                    overflow: 'hidden',
                  }}
                >
                  <View
                    style={{
                      width: SHARE_W,
                      height: SHARE_H[shape],
                      transform: [{ translateX: (PREVIEW_W - SHARE_W) / 2 }, { translateY: (previewH - SHARE_H[shape]) / 2 }, { scale: k }],
                    }}
                  >
                    <ShareCard month={month} look={l} shape={shape} showFace={showFace} />
                  </View>
                </View>
                {on && (
                  <View style={[styles.check, { backgroundColor: colors.primary }]}>
                    <Icon name="check" size={14} color="#FFFFFF" />
                  </View>
                )}
              </View>
              <Txt v="caption" color={on ? colors.textAccent : colors.textMuted}>
                {l === 'night' ? 'Night' : 'Dawn'}
              </Txt>
            </Pressable>
          );
        })}
      </View>

      {/* Figma "Saved" state: a dark toast floating above the sheet. */}
      {saved && (
        <View pointerEvents="none" accessibilityLiveRegion="polite" style={[styles.toast, { backgroundColor: colors.night }]}>
          <Icon name="checkCircle" size={18} color={colors.gold} />
          <Txt v="small" color={colors.textOnNight}>
            Saved. Share it with a friend
          </Txt>
        </View>
      )}

      {note && (
        <View style={[styles.note, { backgroundColor: colors.surfaceMuted }]}>
          <Icon name="info" size={18} color={colors.textAccent} />
          <Txt v="small" style={{ flex: 1 }}>
            {note}
          </Txt>
        </View>
      )}

      <View style={{ gap: 10 }}>
        <Button label={saved ? 'Saved to your photos' : 'Save image to photos'} busy={busy} disabled={saved} onPress={save} />
        <Button label="Share" icon="share" variant="secondary" busy={sharing} onPress={share} />
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  offscreen: { position: 'absolute', left: -10000, top: 0 },
  title: { flexDirection: 'row', alignItems: 'baseline', gap: 6 },
  segment: { flexDirection: 'row', borderRadius: 999, padding: 4 },
  segBtn: {
    flex: 1,
    height: 40,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previews: { flexDirection: 'row', justifyContent: 'center', gap: 16 },
  frame: {
    borderWidth: 3,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  check: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toast: {
    position: 'absolute',
    top: -64,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
  },
  note: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
});
