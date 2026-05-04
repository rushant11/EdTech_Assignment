import { useCallback, useEffect, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { router, useFocusEffect } from "expo-router";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { ChevronLeft } from "lucide-react-native";
import { OrientedScreenBody } from "@/components/OrientedScreenBody";
import { readAnalyticsEventsForUser, track, type AnalyticsEvent } from "@/lib/analytics";
import { useAppStore } from "@/store/useAppStore";

export default function ActivityHistoryScreen() {
  const insets = useSafeAreaInsets();
  const userId = useAppStore((s) => s.session?.user?.id);
  const [rows, setRows] = useState<AnalyticsEvent[]>([]);

  const load = useCallback(async (): Promise<void> => {
    if (!userId) {
      setRows([]);
      return;
    }
    const list = await readAnalyticsEventsForUser(userId);
    setRows(list);
  }, [userId]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load])
  );

  useEffect(() => {
    void track("screen_activity_history");
  }, []);

  const goBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/(tabs)/profile");
    }
  }, []);

  return (
    <SafeAreaView className="flex-1 bg-hoed-cream" edges={["top"]}>
      <OrientedScreenBody>
        <View className="mb-4 flex-row items-center gap-3">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            className="rounded-full border border-stone-200/90 bg-white p-2 shadow-sm"
            hitSlop={10}
            onPress={goBack}
          >
            <ChevronLeft size={24} color="#0b1220" />
          </Pressable>
          <Text className="text-xl font-bold text-hoed-navy">Your activity</Text>
          <Pressable className="ml-auto" onPress={() => void load()}>
            <Text className="text-sm font-semibold text-brand-600">Refresh</Text>
          </Pressable>
        </View>
        <Text className="mb-4 text-xs leading-5 text-slate-500">This device only.</Text>
        <ScrollView
          className="flex-1"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 12) + 24 }}
        >
          {!userId ? (
            <Text className="text-sm text-slate-500">Sign in to see activity.</Text>
          ) : rows.length === 0 ? (
            <Text className="text-sm text-slate-500">Nothing logged yet. Tap Refresh.</Text>
          ) : (
            <View className="rounded-2xl border border-stone-200/90 bg-white p-4 shadow-sm shadow-stone-900/5">
              {rows.map((row, index) => (
                <Text
                  key={`${row.at}-${row.name}-${index}`}
                  className="mb-2 border-b border-slate-100 pb-2 text-xs text-slate-700"
                >
                  {new Date(row.at).toLocaleString()} · {row.name}
                  {row.props ? ` ${JSON.stringify(row.props)}` : ""}
                </Text>
              ))}
            </View>
          )}
        </ScrollView>
      </OrientedScreenBody>
    </SafeAreaView>
  );
}
