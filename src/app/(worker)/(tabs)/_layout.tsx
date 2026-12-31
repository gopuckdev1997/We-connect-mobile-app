import { Tabs } from "expo-router";
import { LayoutGrid, Search, User, Users } from "lucide-react-native";
import { useFireBaseStore } from "@/store/useFireBaseStore";

export default function WorkerTabsLayout() {
  const isWorker = useFireBaseStore((state) => state.workerId !== null);
  const HomeIcon = isWorker ? LayoutGrid : Search;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#2D5A43",
        tabBarInactiveTintColor: "#839286",
        tabBarLabelStyle: { fontFamily: "sans-semibold", fontSize: 12 },
      }}
    >
      <Tabs.Screen
        name="discover"
        options={{
          title: isWorker ? "Dashboard" : "Discover",
          tabBarIcon: ({ color, size }) => (
            <HomeIcon color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="connections"
        options={{
          title: "Connections",
          tabBarIcon: ({ color, size }) => <Users color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="account"
        options={{
          title: "Account",
          tabBarIcon: ({ color, size }) => <User color={color} size={size} />,
        }}
      />
    </Tabs>
  );
}
