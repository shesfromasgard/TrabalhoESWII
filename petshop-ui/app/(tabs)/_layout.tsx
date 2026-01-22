import FontAwesome from '@expo/vector-icons/FontAwesome';
import { Tabs, router, Redirect } from 'expo-router';
import { Pressable } from 'react-native';

import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { useClientOnlyValue } from '@/components/useClientOnlyValue';
import { useAuth } from '@/features/auth/AuthContext';

// You can explore the built-in icon families and icons on the web at https://icons.expo.fyi/
function TabBarIcon(props: Readonly<{
  name: React.ComponentProps<typeof FontAwesome>['name'];
  color: string;
}>) {
  return <FontAwesome size={28} style={{ marginBottom: -3 }} {...props} />;
}

function LogoutHeaderButton() {
  const colorScheme = useColorScheme();
  const color = Colors[colorScheme ?? 'light'].text;

  const { logout } = useAuth();

  return (
    <Pressable
      onPress={() => {
        logout();
        router.replace('/login');
      }}
      style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1, paddingHorizontal: 14 })}>
      <FontAwesome name="sign-out" size={18} color={color} />
    </Pressable>
  );
}

const dashboardTabIcon = ({ color }: { color: string }) => <TabBarIcon name="calendar" color={color} />;
const scheduleTabIcon = ({ color }: { color: string }) => <TabBarIcon name="calendar-plus-o" color={color} />;

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const { user } = useAuth();

  const headerShown = useClientOnlyValue(false, true);

  if (!user) {
    return <Redirect href="/login" />;
  }

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors[colorScheme ?? 'light'].tint,
        // Disable the static render of the header on web
        // to prevent a hydration error in React Navigation v6.
        headerShown,
        headerRight: LogoutHeaderButton,
      }}>
      <Tabs.Screen
        name="dashboard"
        options={{
          title: 'Dashboard',
          tabBarIcon: dashboardTabIcon,
        }}
      />
      <Tabs.Screen
        name="two"
        options={{
          title: 'Agendamento',
          tabBarIcon: scheduleTabIcon,
        }}
      />
    </Tabs>
  );
}
