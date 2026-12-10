import { Redirect, Tabs } from 'expo-router';
import { useTranslation } from 'react-i18next';
import Svg, { Circle, Path } from 'react-native-svg';

import { Fonts, Palette } from '@/constants/theme';
import { useApp } from '@/state/app-store';

const icons = {
  index: (c: string) => <Path d="M4 20 V9 L12 4 L20 9 V20 Z M9 20 V14 H15 V20" stroke={c} strokeWidth={1.8} fill="none" strokeLinejoin="round" />,
  progress: (c: string) => (
    <>
      <Circle cx={12} cy={12} r={8} stroke={c} strokeWidth={1.8} fill="none" />
      <Path d="M12 7 L14 11 L18 11.5 L15 14 L16 18 L12 16 L8 18 L9 14 L6 11.5 L10 11 Z" fill={c} />
    </>
  ),
  profile: (c: string) => (
    <>
      <Circle cx={12} cy={8.5} r={3.6} stroke={c} strokeWidth={1.8} fill="none" />
      <Path d="M5 20 C5 15.5 8.5 13.5 12 13.5 C15.5 13.5 19 15.5 19 20" stroke={c} strokeWidth={1.8} fill="none" />
    </>
  ),
};

const icon = (name: keyof typeof icons) =>
  function TabIcon({ color }: { color: unknown }) {
    return (
      <Svg width={24} height={24} viewBox="0 0 24 24">
        {icons[name](String(color))}
      </Svg>
    );
  };

export default function TabsLayout() {
  const { t } = useTranslation();
  const { profile } = useApp();
  if (!profile?.onboarded) return <Redirect href="/onboarding" />;
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Palette.oxblood,
        tabBarInactiveTintColor: Palette.flannel,
        tabBarStyle: { backgroundColor: Palette.paper, borderTopColor: Palette.linen, height: 64, paddingTop: 6 },
        tabBarLabelStyle: { fontFamily: Fonts.bodyMedium, fontSize: 12 },
      }}>
      <Tabs.Screen name="index" options={{ title: t('tabs.today'), tabBarIcon: icon('index') }} />
      <Tabs.Screen name="progress" options={{ title: t('tabs.progress'), tabBarIcon: icon('progress') }} />
      <Tabs.Screen name="profile" options={{ title: t('tabs.profile'), tabBarIcon: icon('profile') }} />
    </Tabs>
  );
}
