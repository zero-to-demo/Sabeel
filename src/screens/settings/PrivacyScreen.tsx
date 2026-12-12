/** Settings › Privacy (Figma 34:9208): what stays on the phone and what goes online. */
import { View } from 'react-native';
import { BackHeader } from '../../components/BackHeader';
import { Screen } from '../../components/Screen';
import { Card, Icon, Txt } from '../../components/ui';
import { useTheme } from '../../theme';

const STAYS = ['Your prayers and lamps', 'Dhikr counts', 'Your location and settings'];
const ONLINE = [
  'Questions you send to Ask, without your name or location',
  'Spoken questions, turned into text by your phone’s speech service. Audio is never saved',
  'Requests for Quran and hadith text when you open a para or book (nothing about you)',
];

export function PrivacyScreen() {
  const { colors } = useTheme();
  return (
    <Screen withTabBar={false}>
      <BackHeader title="Privacy" />
      <Section icon="shield" title="Stays on your phone" items={STAYS} bg={colors.mint} />
      <Section icon="globe" title="Goes online" items={ONLINE} bg={colors.lilac} />
      <Txt v="small" color={colors.textMuted}>
        Sabeel has no accounts and no tracking. Deleting the app deletes everything.
      </Txt>
    </Screen>
  );
}

function Section({ icon, title, items, bg }: { icon: 'shield' | 'globe'; title: string; items: string[]; bg: string }) {
  const { colors } = useTheme();
  return (
    <Card bg={bg} style={{ gap: 10, borderRadius: 28 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Icon name={icon} color={colors.textAccent} />
        <Txt v="h3">{title}</Txt>
      </View>
      {items.map((i) => (
        <View key={i} style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start' }}>
          <Icon name="check" size={18} color={colors.textSuccess} />
          <Txt v="body" style={{ flex: 1 }}>
            {i}
          </Txt>
        </View>
      ))}
    </Card>
  );
}
