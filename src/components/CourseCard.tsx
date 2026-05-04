import { memo, useCallback } from "react";
import { Image, Pressable, Text, View } from "react-native";
import { Bookmark } from "lucide-react-native";
import { DUMMY_AVATAR_IMAGE, DUMMY_COURSE_IMAGE, resolveCourseThumbnailUrl, resolveImageUrl } from "@/constants/images";
import { useResponsiveScale } from "@/hooks/useResponsiveScale";
import { BRAND_PRIMARY } from "@/constants/theme";
import { Course } from "@/types/models";

const BRAND = BRAND_PRIMARY;

type CourseCardProps = {
  item: Course;
  bookmarked: boolean;
  onPress: () => void;
  onBookmark: () => void;
};

const toDisplayText = (value: unknown, fallback = ""): string => {
  if (typeof value === "string") {
    return value.trim() || fallback;
  }
  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    const title = typeof record.title === "string" ? record.title : "";
    const first = typeof record.first === "string" ? record.first : "";
    const last = typeof record.last === "string" ? record.last : "";
    const joined = `${title} ${first} ${last}`.replace(/\s+/g, " ").trim();
    return joined || fallback;
  }
  if (typeof value === "number") {
    return String(value);
  }
  return fallback;
};

export const CourseCard = memo(function CourseCard({ item, bookmarked, onPress, onBookmark }: CourseCardProps) {
  const { rh, isLandscape } = useResponsiveScale();
  const safeInstructor = toDisplayText(item.instructorName, "Instructor");
  const safeTitle = toDisplayText(item.title, "Course");
  const safeDescription = toDisplayText(item.description, "Course details coming soon.");
  const safeThumbnail = resolveCourseThumbnailUrl(item.thumbnail, DUMMY_COURSE_IMAGE);
  const safeAvatar = resolveImageUrl(item.instructorAvatar, DUMMY_AVATAR_IMAGE);
  const imageHeight = rh(isLandscape ? 130 : 170);

  return (
    <Pressable className="mb-4 overflow-hidden rounded-2xl border border-stone-200/90 bg-white shadow-sm shadow-stone-900/5" onPress={onPress}>
      <View style={{ width: "100%", height: imageHeight, backgroundColor: "#e2e8f0" }}>
        <Image
          key={`thumb-${item.id}`}
          source={{ uri: safeThumbnail }}
          resizeMode="cover"
          style={{ width: "100%", height: imageHeight }}
        />
      </View>
      <View className="gap-3 p-4">
        <View className="flex-row items-center justify-between">
          <View className="min-w-0 flex-1 flex-row items-center gap-2.5 pr-2">
            <Image
              key={`avatar-${item.id}`}
              source={{ uri: safeAvatar }}
              style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: "#e2e8f0" }}
            />
            <Text className="min-w-0 flex-1 text-sm text-slate-500" numberOfLines={1}>
              {safeInstructor}
            </Text>
          </View>
          <Pressable className="flex-row items-center gap-2 px-1 py-1" hitSlop={8} onPress={onBookmark}>
            <Bookmark
              size={22}
              color={bookmarked ? BRAND : "#64748b"}
              strokeWidth={bookmarked ? 2 : 2.25}
              fill={bookmarked ? BRAND : "transparent"}
            />
            <Text className={`text-sm font-semibold ${bookmarked ? "text-brand-600" : "text-slate-500"}`}>
              {bookmarked ? "Saved" : "Save"}
            </Text>
          </Pressable>
        </View>
        <Text className="text-lg font-semibold text-slate-900">{safeTitle}</Text>
        <Text className="text-base leading-6 text-slate-600" numberOfLines={2}>
          {safeDescription}
        </Text>
      </View>
    </Pressable>
  );
});

CourseCard.displayName = "CourseCard";

type CatalogCourseRowProps = {
  item: Course;
  bookmarked: boolean;
  onOpen: (courseId: string) => void;
  onToggleBookmark: (courseId: string) => void;
};

export const CatalogCourseRow = memo(function CatalogCourseRow({
  item,
  bookmarked,
  onOpen,
  onToggleBookmark
}: CatalogCourseRowProps) {
  const handlePress = useCallback(() => onOpen(item.id), [item.id, onOpen]);
  const handleBookmark = useCallback(() => onToggleBookmark(item.id), [item.id, onToggleBookmark]);

  return <CourseCard item={item} bookmarked={bookmarked} onPress={handlePress} onBookmark={handleBookmark} />;
});

CatalogCourseRow.displayName = "CatalogCourseRow";
