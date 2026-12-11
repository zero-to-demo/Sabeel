import { Redirect, Tabs } from 'expo-router';
import { TabBar } from '../../components/TabBar';
import { useSabeel } from '../../hooks/SabeelProvider';

export default function TabsLayout() {
  const { settings, demo } = useSabeel();
  // First launch goes through onboarding (the demo skips it).
  if (!settings.onboarded && !demo) return <Redirect href="/onboarding" />;
  return (
    <Tabs tabBar={(props) => <TabBar {...props} />} screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="qibla" />
      <Tabs.Screen name="street" />
      <Tabs.Screen name="ask" />
      <Tabs.Screen name="settings" />
    </Tabs>
  );
}
