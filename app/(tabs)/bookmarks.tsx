import { useCallback, useEffect, useMemo, useState } from "react";
import { router } from "expo-router";
import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { FlashList, type ListRenderItem } from "@shopify/flash-list";
import { CatalogCourseRow } from "@/components/CourseCard";
import { OrientedScreenBody } from "@/components/OrientedScreenBody";
import { LIST_PAGE_SIZE } from "@/constants/pagination";
import { track } from "@/lib/analytics";
import { celebrateFifthBookmarkIfNeeded } from "@/lib/notifications";
import { useAppStore } from "@/store/useAppStore";
import type { Course } from "@/types/models";

export default function BookmarksScreen() {
  const { courses, bookmarks, toggleBookmark } = useAppStore();

  const fullData = useMemo(
    () => courses.filter((item) => bookmarks.includes(item.id)),
    [courses, bookmarks]
  );

  const bookmarksKey = useMemo(() => [...bookmarks].sort().join(","), [bookmarks]);

  const [visiblePages, setVisiblePages] = useState(1);

  useEffect(() => {
    setVisiblePages(1);
  }, [bookmarksKey]);

  const displayedData = useMemo(
    () => fullData.slice(0, visiblePages * LIST_PAGE_SIZE),
    [fullData, visiblePages]
  );

  useEffect(() => {
    void track("screen_bookmarks");
  }, []);

  const onEndReached = useCallback(() => {
    setVisiblePages((p) => {
      const maxPages = Math.max(1, Math.ceil(fullData.length / LIST_PAGE_SIZE));
      if (p >= maxPages) {
        return p;
      }
      return p + 1;
    });
  }, [fullData.length]);

  const onOpenCourse = useCallback((courseId: string) => {
    void track("course_open", { courseId });
    router.push(`/course/${courseId}`);
  }, []);

  const onToggleBookmark = useCallback(
    async (courseId: string): Promise<void> => {
      const wasBookmarked = bookmarks.includes(courseId);
      void track("course_bookmark_toggle", { courseId });
      toggleBookmark(courseId);
      await celebrateFifthBookmarkIfNeeded(wasBookmarked);
    },
    [bookmarks, toggleBookmark]
  );

  const keyExtractor = useCallback((item: Course) => item.id, []);

  const renderItem = useCallback<ListRenderItem<Course>>(
    ({ item }) => (
      <CatalogCourseRow
        item={item}
        bookmarked
        onOpen={onOpenCourse}
        onToggleBookmark={onToggleBookmark}
      />
    ),
    [onOpenCourse, onToggleBookmark]
  );

  const listEmpty = useCallback(
    () => (
      <View className="items-center py-12">
        <Text className="text-center text-base font-medium text-slate-600">No bookmarks yet</Text>
        <Text className="mt-2 px-6 text-center text-sm text-slate-500">Bookmark courses from the catalog.</Text>
      </View>
    ),
    []
  );

  return (
    <SafeAreaView className="flex-1 bg-hoed-cream" edges={["top"]}>
      <OrientedScreenBody>
        <View className="mb-5">
          <Text className="text-xs font-semibold uppercase tracking-widest text-brand-700">House of Edtech</Text>
          <Text className="text-2xl font-bold text-hoed-navy">Saved courses</Text>
          <View className="mt-2 self-start rounded-full bg-brand-50 px-3 py-1">
            <Text className="text-xs font-semibold text-brand-800" accessibilityLiveRegion="polite">
              {bookmarks.length} {bookmarks.length === 1 ? "bookmark" : "bookmarks"}
            </Text>
          </View>
        </View>
        <FlashList
          style={{ flex: 1 }}
          data={displayedData}
          keyExtractor={keyExtractor}
          onEndReached={onEndReached}
          showsVerticalScrollIndicator={false}
          onEndReachedThreshold={0.35}
          renderItem={renderItem}
          ListEmptyComponent={listEmpty}
        />
      </OrientedScreenBody>
    </SafeAreaView>
  );
}
