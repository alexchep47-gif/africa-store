import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Platform } from "react-native";
import { HapticTab } from "@/components/haptic-tab";
import { useColors } from "@/hooks/use-colors";

export default function TabLayout() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const bottomPadding = Platform.OS === "web" ? 12 : Math.max(insets.bottom, 8);
  return <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: colors.tint, tabBarInactiveTintColor: colors.muted, tabBarButton: HapticTab, tabBarStyle: { paddingTop: 8, paddingBottom: bottomPadding, height: 56 + bottomPadding, backgroundColor: colors.background, borderTopColor: colors.border, borderTopWidth: 0.5 } }}>
    <Tabs.Screen name="index" options={{ title: "Accueil", tabBarIcon: ({ color }) => <Ionicons size={24} name="home-outline" color={String(color ?? colors.muted)} /> }} />
    <Tabs.Screen name="caisse" options={{ title: "Caisse", tabBarIcon: ({ color }) => <Ionicons size={24} name="bar-chart-outline" color={String(color ?? colors.muted)} /> }} />
    <Tabs.Screen name="stock" options={{ title: "Stock", tabBarIcon: ({ color }) => <Ionicons size={24} name="cube-outline" color={String(color ?? colors.muted)} /> }} />
    <Tabs.Screen name="clients" options={{ title: "Clients", tabBarIcon: ({ color }) => <Ionicons size={24} name="people-outline" color={String(color ?? colors.muted)} /> }} />
    <Tabs.Screen name="profil" options={{ title: "Profil", tabBarIcon: ({ color }) => <Ionicons size={24} name="person-circle-outline" color={String(color ?? colors.muted)} /> }} />
  </Tabs>;
}
