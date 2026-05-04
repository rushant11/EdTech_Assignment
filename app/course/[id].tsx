import { useCallback, useEffect, useMemo } from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { Bookmark, ChevronLeft, CirclePlay, GraduationCap } from "lucide-react-native";
import { DUMMY_COURSE_IMAGE, resolveCourseThumbnailUrl } from "@/constants/images";
import { useResponsiveScale } from "@/hooks/useResponsiveScale";
import { track } from "@/lib/analytics";
import { celebrateFifthBookmarkIfNeeded } from "@/lib/notifications";
import { BRAND_PRIMARY } from "@/constants/theme";
import { useAppStore } from "@/store/useAppStore";

const HERO_PORTRAIT_BASE = 220;
const LANDSCAPE_HERO_WIDTH_RATIO = 0.38;

export default function CourseDetailsScreen() {
  const insets = useSafeAreaInsets();
  const { width, height, isLandscape } = useResponsiveScale();
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const id = useMemo(() => (Array.isArray(params.id) ? params.id[0] : params.id) ?? "", [params.id]);
  const { courses, bookmarks, enrolledIds, toggleBookmark, toggleEnrollment } = useAppStore();
  const item = useMemo(() => courses.find((course) => course.id === id), [courses, id]);
  const isBookmarked = item ? bookmarks.includes(item.id) : false;
  const isEnrolled = item ? enrolledIds.includes(item.id) : false;

  const heroPortraitHeight = useMemo(
    () => Math.min(HERO_PORTRAIT_BASE + insets.top, height * 0.42),
    [height, insets.top]
  );

  const heroLandscapeWidth = useMemo(
    () => Math.max(Math.round(width * LANDSCAPE_HERO_WIDTH_RATIO), 260),
    [width]
  );

  useEffect(() => {
    if (item) {
      void track("screen_course_detail", { courseId: item.id });
    }
  }, [item]);

  const goBack = useCallback((): void => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/(tabs)/courses");
    }
  }, []);

  const onToggleEnrollment = useCallback(() => {
    if (!item) {
      return;
    }
    const next = !enrolledIds.includes(item.id);
    toggleEnrollment(item.id);
    void track("course_enroll_toggle", { courseId: item.id, enrolled: next });
  }, [enrolledIds, item, toggleEnrollment]);

  const onToggleBookmark = useCallback(async () => {
    if (!item) {
      return;
    }
    const wasBookmarked = bookmarks.includes(item.id);
    void track("course_bookmark_toggle", { courseId: item.id });
    toggleBookmark(item.id);
    await celebrateFifthBookmarkIfNeeded(wasBookmarked);
  }, [bookmarks, item, toggleBookmark]);

  const onOpenLesson = useCallback(() => {
    if (!item) {
      return;
    }
    void track("lesson_webview_open", { courseId: item.id });
    router.push(`/webview/${item.id}`);
  }, [item]);

  const contentPadding = useMemo(
    () => ({
      paddingLeft: Math.max(20, insets.left + 4),
      paddingRight: Math.max(20, insets.right + 4),
      paddingBottom: Math.max(insets.bottom, 16) + 12
    }),
    [insets.bottom, insets.left, insets.right]
  );

  const detailBlock = item ? (
    <View className="gap-4">
      <Text className="text-2xl font-bold text-slate-900">{item.title}</Text>
      <Text className="text-sm text-slate-500">By {item.instructorName}</Text>
      <Text className="text-base leading-6 text-slate-700">{item.description}</Text>
      <View className="gap-3">
        <Pressable className="flex-row items-center justify-center gap-2 rounded-xl bg-brand-600 p-4" onPress={onToggleEnrollment}>
          <GraduationCap size={18} color="#fff" />
          <Text className="text-center font-semibold text-white">{isEnrolled ? "Enrolled" : "Enroll"}</Text>
        </Pressable>
        <Pressable className="flex-row items-center justify-center gap-2 rounded-xl border border-brand-600 p-4" onPress={onToggleBookmark}>
          <Bookmark
            size={20}
            color={isBookmarked ? BRAND_PRIMARY : "#64748b"}
            strokeWidth={2}
            fill={isBookmarked ? BRAND_PRIMARY : "transparent"}
          />
          <Text className="text-center font-semibold text-brand-600">
            {isBookmarked ? "Remove bookmark" : "Add bookmark"}
          </Text>
        </Pressable>
        <Pressable className="flex-row items-center justify-center gap-2 rounded-xl border border-slate-300 p-4" onPress={onOpenLesson}>
          <CirclePlay size={18} />
          <Text className="text-center font-semibold text-slate-700">Open lesson content</Text>
        </Pressable>
      </View>
    </View>
  ) : null;

  if (!item) {
    return (
      <SafeAreaView className="flex-1 bg-hoed-cream" edges={["top", "bottom", "left", "right"]}>
        <StatusBar style="dark" />
        <View className="flex-1 items-center justify-center px-6">
          <Text className="text-slate-500">Course not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (isLandscape) {
    return (
      <View className="flex-1 flex-row bg-hoed-cream">
        <StatusBar style="light" />
        <View style={{ width: heroLandscapeWidth, height: "100%", backgroundColor: "#e2e8f0" }}>
          <Image
            source={{ uri: resolveCourseThumbnailUrl(item.thumbnail, DUMMY_COURSE_IMAGE) }}
            resizeMode="cover"
            style={StyleSheet.absoluteFillObject}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            onPress={goBack}
            className="absolute items-center justify-center rounded-full bg-black/45"
            style={{
              top: insets.top + 8,
              left: Math.max(12, insets.left),
              width: 44,
              height: 44
            }}
            hitSlop={8}
          >
            <ChevronLeft color="#ffffff" size={28} strokeWidth={2.5} />
          </Pressable>
        </View>
        <ScrollView
          className="flex-1 bg-hoed-cream"
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            ...contentPadding,
            paddingTop: Math.max(insets.top, 12) + 8,
            flexGrow: 1
          }}
        >
          {detailBlock}
        </ScrollView>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-hoed-cream">
      <StatusBar style="light" />
      <View style={{ height: heroPortraitHeight, width: "100%" }}>
        <Image
          source={{ uri: resolveCourseThumbnailUrl(item.thumbnail, DUMMY_COURSE_IMAGE) }}
          resizeMode="cover"
          style={[StyleSheet.absoluteFillObject, { height: heroPortraitHeight, backgroundColor: "#e2e8f0" }]}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={goBack}
          className="absolute items-center justify-center rounded-full bg-black/45"
          style={{
            top: insets.top + 8,
            left: Math.max(12, insets.left),
            width: 44,
            height: 44
          }}
          hitSlop={8}
        >
          <ChevronLeft color="#ffffff" size={28} strokeWidth={2.5} />
        </Pressable>
      </View>

      <ScrollView
        className="flex-1"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingTop: 16,
          ...contentPadding
        }}
      >
        {detailBlock}
      </ScrollView>
    </View>
  );
}
