/** Settings › Location (Figma 33:8965): device location or a city from the list. */
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { TextInput, View } from 'react-native';
import { BackHeader } from '../../components/BackHeader';
import { Screen } from '../../components/Screen';
import { Icon, ListRow, Radio, RowGroup, Switch, Txt } from '../../components/ui';
import { useSettings } from '../../hooks/useSettings';
import { radius, type as T, useTheme } from '../../theme';

export function LocationScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const s = useSettings();
  const [q, setQ] = useState('');
  const [note, setNote] = useState<string | null>(null);
  const auto = s.settings.location?.mode === 'auto';
  const current = s.settings.location?.mode === 'city' ? s.settings.location.label : null;

  return (
    <Screen withTabBar={false}>
      <BackHeader title="Location" />
      <RowGroup>
        <ListRow
          icon="compass"
          title="Use my location"
          subtitle={auto ? s.summary.location : 'Prayer times follow you'}
          right={
            <Switch
              label="Use my location"
              value={auto}
              onValueChange={async (on) => {
                setNote(null);
                if (on) {
                  const ok = await s.detectLocation().catch(() => false);
                  if (!ok) setNote('Location permission is off. Pick your city below.');
                } else await s.stopUsingDeviceLocation();
              }}
            />
          }
        />
      </RowGroup>
      {note && (
        <Txt v="small" color={colors.qaza}>
          {note}
        </Txt>
      )}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.surface, borderRadius: radius.pill, paddingHorizontal: 16, minHeight: 48, borderWidth: 1, borderColor: colors.border }}>
        <Icon name="search" size={20} color={colors.textMuted} />
        <TextInput
          value={q}
          onChangeText={setQ}
          placeholder="Search a city"
          placeholderTextColor={colors.textMuted}
          accessibilityLabel="Search a city"
          style={[T.body, { flex: 1, color: colors.textPrimary, paddingVertical: 12 }]}
        />
      </View>
      <RowGroup title="CITIES">
        {s.searchCities(q).map((c) => (
          <ListRow
            key={c.id}
            title={c.name}
            subtitle={c.country}
            right={<Radio selected={!auto && current === c.id} />}
            accessibilityLabel={`${c.name}, ${c.country}`}
            onPress={async () => {
              await s.chooseCity(c.id);
              if (router.canGoBack()) router.back();
            }}
          />
        ))}
      </RowGroup>
      <Txt v="caption" color={colors.textMuted} style={{ textAlign: 'center' }}>
        Your location is only used on this phone to work out prayer times.
      </Txt>
    </Screen>
  );
}
