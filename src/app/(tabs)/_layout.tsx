import { Tabs } from 'expo-router/js-tabs';

import { Dock } from '@/components/dock.tsx';

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false, animation: 'none' }} tabBar={() => <Dock />}>
      <Tabs.Screen name="index" options={{ title: 'Eewa' }} />
      <Tabs.Screen name="categories" options={{ title: 'Categories' }} />
      <Tabs.Screen name="decks" options={{ title: 'My decks' }} />
      <Tabs.Screen name="teams" options={{ title: 'Teams' }} />
      <Tabs.Screen name="rules" options={{ title: 'Rules' }} />
    </Tabs>
  );
}
