import { useEffect } from "react";
import { Stack } from "expo-router";
import { ActivityIndicator, AppState, Text, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { LinearGradient } from "expo-linear-gradient";
import * as Sentry from "@sentry/react-native";
import "../global.css";
import { ACCENT_GOLD, BRAND_PRIMARY, HOED_NAVY, HOED_NAVY_MID } from "@/constants/theme";
import { AppProviders } from "@/providers/AppProviders";
import { OfflineBanner } from "@/components/OfflineBanner";
import { useAppBootstrap } from "@/hooks/useAppBootstrap";
import { useNetworkSync } from "@/hooks/useNetworkSync";
import { trackAppBoot } from "@/lib/analytics";
import { scheduleReengagement } from "@/lib/notifications";
import { useAppStore } from "@/store/useAppStore";

Sentry.init({
  dsn: "https://examplePublicKey@o0.ingest.sentry.io/0",
  enabled: false
});

export default function RootLayout() {
  const ready = useAppBootstrap();
  const isOffline = useAppStore((s) => s.isOffline);
  useNetworkSync();

  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) => {
      if (state !== "active") {
        void scheduleReengagement();
      }
    });
    return () => sub.remove();
  }, []);

  useEffect(() => {
    if (ready) {
      trackAppBoot();
    }
  }, [ready]);

  if (!ready) {
    return (
      <View className="flex-1">
        <StatusBar style="light" />
        <LinearGradient colors={[HOED_NAVY, HOED_NAVY_MID]} className="flex-1 items-center justify-center px-8">
          <Text className="mb-2 text-center text-xs font-semibold uppercase tracking-[0.35em]" style={{ color: ACCENT_GOLD }}>
            House of
          </Text>
          <Text className="text-center text-4xl font-bold text-white">Edtech</Text>
          <Text className="mt-3 text-center text-sm leading-5 text-white/70">Loading…</Text>
          <ActivityIndicator color={BRAND_PRIMARY} style={{ marginTop: 28 }} size="large" />
        </LinearGradient>
      </View>
    );
  }

  return (
    <AppProviders>
      <StatusBar style={isOffline ? "light" : "dark"} />
      <OfflineBanner />
      <Stack screenOptions={{ headerShown: false }} />
    </AppProviders>
  );
}
