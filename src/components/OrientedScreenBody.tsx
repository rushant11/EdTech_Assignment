import { type PropsWithChildren } from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useResponsiveScale } from "@/hooks/useResponsiveScale";

export const OrientedScreenBody = ({ children }: PropsWithChildren) => {
  const insets = useSafeAreaInsets();
  const { isLandscape, landscapeContentMaxWidth } = useResponsiveScale();

  return (
    <View className="flex-1 items-center">
      <View
        className="flex-1 w-full py-4"
        style={{
          maxWidth: isLandscape ? landscapeContentMaxWidth : undefined,
          paddingLeft: Math.max(16, insets.left),
          paddingRight: Math.max(16, insets.right)
        }}
      >
        {children}
      </View>
    </View>
  );
};
