import { useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Tabs } from "expo-router";
import { Bookmark, BookOpen, UserCircle2 } from "lucide-react-native";

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;
  const tabBarPad = isLandscape ? Math.min(120, Math.max(0, (width - 520) / 2)) : 0;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#0d9488",
        tabBarInactiveTintColor: "#64748b",
        tabBarLabelStyle: { fontSize: 12, fontWeight: "700" },
        tabBarStyle: {
          backgroundColor: "#ffffff",
          borderTopColor: "rgba(15, 118, 110, 0.12)",
          borderTopWidth: 1,
          ...(isLandscape
            ? { paddingHorizontal: Math.max(tabBarPad, insets.left, insets.right) }
            : {})
        }
      }}
    >
      <Tabs.Screen
        name="courses"
        options={{
          title: "Courses",
          tabBarIcon: ({ color, size }) => <BookOpen size={size} color={color} />
        }}
      />
      <Tabs.Screen
        name="bookmarks"
        options={{
          title: "Bookmarks",
          tabBarIcon: ({ color, size }) => <Bookmark size={size} color={color} />
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color, size }) => <UserCircle2 size={size} color={color} />
        }}
      />
    </Tabs>
  );
}
