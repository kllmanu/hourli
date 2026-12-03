import { Tabs } from 'expo-router';

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarStyle: { display: 'none' } }}>
      <Tabs.Screen name="home" />
      <Tabs.Screen name="budget" />
      <Tabs.Screen name="savings" />
      <Tabs.Screen name="profile" />
      <Tabs.Screen name="calculator" />
    </Tabs>
  );
}
