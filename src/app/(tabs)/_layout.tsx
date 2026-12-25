import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Platform, useWindowDimensions } from 'react-native';
import { usePalette } from '../../theme/usePalette';

export default function TabLayout() {
  const palette = usePalette();
  const { width } = useWindowDimensions();
  const desktop = Platform.OS === 'web' && width >= 900;
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarPosition: desktop ? 'left' : 'bottom',
        tabBarLabelPosition: desktop ? 'beside-icon' : 'below-icon',
        tabBarActiveTintColor: palette.blue,
        tabBarActiveBackgroundColor: desktop ? palette.fill : undefined,
        tabBarInactiveTintColor: palette.secondaryText,
        tabBarStyle: {
          backgroundColor: palette.card,
          borderTopColor: palette.separator,
          ...(desktop ? { width: 200, paddingTop: 28, borderRightColor: palette.separator } : {}),
        },
        sceneStyle: {
          backgroundColor: palette.background,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Today',
          tabBarIcon: ({ color, size }) => <Ionicons name="sunny-outline" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="notes"
        options={{
          title: 'Notes',
          tabBarIcon: ({ color, size }) => <Ionicons name="document-text-outline" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="deadlines"
        options={{
          title: 'Deadlines',
          tabBarIcon: ({ color, size }) => <Ionicons name="flag-outline" color={color} size={size} />,
        }}
      />
    </Tabs>
  );
}
