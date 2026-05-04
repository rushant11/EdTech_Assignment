import { memo } from "react";
import { Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppStore } from "@/store/useAppStore";

export const OfflineBanner = memo(function OfflineBanner() {
  const isOffline = useAppStore((state) => state.isOffline);
  const insets = useSafeAreaInsets();

  if (!isOffline) {
    return null;
  }

  return (
    <View className="bg-brand-800 px-4 pb-2.5" style={{ paddingTop: Math.max(insets.top, 10) }}>
      <Text className="text-center text-xs font-semibold leading-snug text-white">Offline — reconnect for latest content.</Text>
    </View>
  );
});

OfflineBanner.displayName = "OfflineBanner";
