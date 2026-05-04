import { useMemo } from "react";
import { ScrollView, useWindowDimensions, View } from "react-native";
import SkeletonPlaceholder from "react-native-skeleton-placeholder";

const SKELETON_COUNT = 5;

function CourseCardSkeletonItem() {
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;
  const imageHeight = useMemo(() => {
    const base = isLandscape ? 130 : 170;
    return Math.round((height / 844) * base);
  }, [height, isLandscape]);

  const contentWidth = useMemo(() => Math.max(200, width - 32), [width]);

  return (
    <View className="mb-4 overflow-hidden rounded-2xl bg-white">
      <SkeletonPlaceholder
        borderRadius={16}
        backgroundColor="#e2e8f0"
        highlightColor="#f8fafc"
        speed={1200}
      >
        <SkeletonPlaceholder.Item>
          <SkeletonPlaceholder.Item height={imageHeight} width={contentWidth} />
          <SkeletonPlaceholder.Item marginTop={16} paddingHorizontal={16}>
            <SkeletonPlaceholder.Item flexDirection="row" justifyContent="space-between" alignItems="center">
              <SkeletonPlaceholder.Item flexDirection="row" alignItems="center">
                <SkeletonPlaceholder.Item width={32} height={32} borderRadius={16} />
                <SkeletonPlaceholder.Item marginLeft={8} width={112} height={12} borderRadius={4} />
              </SkeletonPlaceholder.Item>
              <SkeletonPlaceholder.Item width={48} height={12} borderRadius={4} />
            </SkeletonPlaceholder.Item>
            <SkeletonPlaceholder.Item
              marginTop={14}
              width={Math.round(contentWidth * 0.78)}
              height={16}
              borderRadius={6}
            />
            <SkeletonPlaceholder.Item marginTop={10} width={contentWidth} height={12} borderRadius={4} />
            <SkeletonPlaceholder.Item
              marginTop={8}
              width={Math.round(contentWidth * 0.88)}
              height={12}
              borderRadius={4}
            />
          </SkeletonPlaceholder.Item>
        </SkeletonPlaceholder.Item>
      </SkeletonPlaceholder>
    </View>
  );
}

export function CourseListSkeleton() {
  return (
    <ScrollView className="flex-1" showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
      {Array.from({ length: SKELETON_COUNT }, (_, i) => (
        <CourseCardSkeletonItem key={`course-skeleton-${i}`} />
      ))}
    </ScrollView>
  );
}
