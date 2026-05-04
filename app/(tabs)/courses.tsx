import { useCallback, useEffect, useMemo } from "react";
import { ActivityIndicator, Pressable, RefreshControl, Text, TextInput, View } from "react-native";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { FlashList, type ListRenderItem } from "@shopify/flash-list";
import { X } from "lucide-react-native";
import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { CatalogCourseRow } from "@/components/CourseCard";
import { CourseListSkeleton } from "@/components/CourseCardSkeleton";
import { OrientedScreenBody } from "@/components/OrientedScreenBody";
import { LIST_PAGE_SIZE } from "@/constants/pagination";
import { getUserFacingNetworkMessage } from "@/lib/apiErrors";
import { track } from "@/lib/analytics";
import { celebrateFifthBookmarkIfNeeded } from "@/lib/notifications";
import { fetchCoursesPage } from "@/services/courseService";
import { BRAND_PRIMARY } from "@/constants/theme";
import { useAppStore } from "@/store/useAppStore";
import type { Course } from "@/types/models";

export default function CoursesScreen() {
  const queryClient = useQueryClient();
  const {
    courses,
    bookmarks,
    setCourses,
    toggleBookmark,
    searchQuery,
    setSearchQuery
  } = useAppStore();

  const query = useInfiniteQuery({
    queryKey: ["courses"],
    queryFn: ({ pageParam }) => fetchCoursesPage(pageParam as number),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) =>
      lastPage.length < LIST_PAGE_SIZE ? undefined : allPages.length + 1
  });

  const { hasNextPage, isFetchingNextPage, fetchNextPage, refetch, isFetching } = query;

  useEffect(() => {
    void track("screen_courses");
  }, []);

  useEffect(() => {
    if (!query.data?.pages?.length) {
      return;
    }
    const seen = new Set<string>();
    const list: typeof courses = [];
    for (const page of query.data.pages) {
      for (const c of page) {
        if (!seen.has(c.id)) {
          seen.add(c.id);
          list.push(c);
        }
      }
    }
    setCourses(list);
  }, [query.data, setCourses]);

  const filtered = useMemo(
    () => courses.filter((item) => item.title.toLowerCase().includes(searchQuery.toLowerCase())),
    [courses, searchQuery]
  );

  const bookmarkSet = useMemo(() => new Set(bookmarks), [bookmarks]);

  const showCourseSkeleton = query.isFetching && query.data === undefined && !query.isError;
  const showErrorState = query.isError && query.data === undefined;
  const loadMoreError = query.isFetchNextPageError;
  const refetchError = query.isRefetchError && query.data !== undefined;
  const errorDetail = query.error ? getUserFacingNetworkMessage(query.error) : "";

  const onBookmark = useCallback(
    async (id: string): Promise<void> => {
      const wasBookmarked = bookmarks.includes(id);
      void track("course_bookmark_toggle", { courseId: id });
      toggleBookmark(id);
      await celebrateFifthBookmarkIfNeeded(wasBookmarked);
    },
    [bookmarks, toggleBookmark]
  );

  const onOpenCourse = useCallback((courseId: string) => {
    void track("course_open", { courseId });
    router.push(`/course/${courseId}`);
  }, []);

  const onLoadMore = useCallback((): void => {
    if (hasNextPage && !isFetchingNextPage) {
      void fetchNextPage();
    }
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  const keyExtractor = useCallback((item: Course) => item.id, []);

  const renderItem = useCallback<ListRenderItem<Course>>(
    ({ item }) => (
      <CatalogCourseRow
        item={item}
        bookmarked={bookmarkSet.has(item.id)}
        onOpen={onOpenCourse}
        onToggleBookmark={onBookmark}
      />
    ),
    [bookmarkSet, onBookmark, onOpenCourse]
  );

  const clearSearch = useCallback(() => {
    setSearchQuery("");
  }, [setSearchQuery]);

  const retryCourses = useCallback(() => {
    void track("courses_retry");
    void refetch();
  }, [refetch]);

  const onRefresh = useCallback(() => {
    void queryClient.resetQueries({ queryKey: ["courses"] });
  }, [queryClient]);

  const retryNextPage = useCallback(() => {
    void fetchNextPage();
  }, [fetchNextPage]);

  const retryRefetchOnly = useCallback(() => {
    void refetch();
  }, [refetch]);

  const listHeader = useMemo(() => {
    if (!refetchError) {
      return null;
    }
    return (
      <View className="mb-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5">
        <Text className="mb-2 text-center text-xs text-amber-900">{errorDetail}</Text>
        <Pressable
          accessibilityRole="button"
          className="self-center rounded-lg bg-amber-800 px-4 py-1.5"
          disabled={isFetching}
          onPress={retryRefetchOnly}
        >
          <Text className="text-xs font-semibold text-white">Tap to retry</Text>
        </Pressable>
      </View>
    );
  }, [errorDetail, isFetching, refetchError, retryRefetchOnly]);

  const listFooter = useMemo(() => {
    if (loadMoreError) {
      return (
        <View className="items-center px-4 py-4">
          <Text className="mb-3 text-center text-sm text-slate-600">{errorDetail}</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Retry loading more courses"
            className="rounded-xl bg-brand-600 px-6 py-2.5"
            disabled={isFetchingNextPage}
            onPress={retryNextPage}
          >
            <Text className="text-center text-sm font-semibold text-white">
              {isFetchingNextPage ? "Retrying…" : "Load more"}
            </Text>
          </Pressable>
        </View>
      );
    }
    if (isFetchingNextPage) {
      return (
        <View className="items-center py-4">
          <ActivityIndicator color={BRAND_PRIMARY} />
        </View>
      );
    }
    return null;
  }, [errorDetail, isFetchingNextPage, loadMoreError, retryNextPage]);

  const listEmpty = useCallback(
    () => (
      <View className="items-center py-12">
        <Text className="text-center text-base font-medium text-slate-600">No courses match your search</Text>
        <Text className="mt-2 px-6 text-center text-sm text-slate-500">Clear search or pull to refresh.</Text>
      </View>
    ),
    []
  );

  return (
    <SafeAreaView className="flex-1 bg-hoed-cream" edges={["top"]}>
      <OrientedScreenBody>
        <View className="mb-1 flex-row items-end justify-between">
          <View className="flex-1 pr-3">
            <Text className="text-xs font-semibold uppercase tracking-widest text-brand-700">House of Edtech</Text>
            <Text className="text-2xl font-bold text-hoed-navy">Courses</Text>
          </View>
        </View>
        <Text className="mb-4 text-sm leading-5 text-slate-600">Search or scroll the catalog.</Text>
        <View className="mb-4 flex-row items-center rounded-2xl border border-stone-200/90 bg-white pl-3 shadow-sm shadow-stone-900/5">
          <TextInput
            className="min-h-[48px] flex-1 py-3 pr-2 text-base text-hoed-navy"
            placeholder="Search courses"
            placeholderTextColor="#94a3b8"
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
            clearButtonMode="never"
          />
          {searchQuery.trim().length > 0 ? (
            <Pressable
              accessibilityLabel="Clear search"
              className="p-2"
              hitSlop={12}
              onPress={clearSearch}
            >
              <X size={20} color="#64748b" />
            </Pressable>
          ) : null}
        </View>
        {showCourseSkeleton ? (
          <CourseListSkeleton />
        ) : showErrorState ? (
          <View className="flex-1 items-center justify-center px-6">
            <Text className="mb-2 text-center text-lg font-semibold text-hoed-navy">Could not load courses</Text>
            <Text className="mb-8 text-center text-sm leading-5 text-slate-500">{errorDetail}</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Retry loading courses"
              className="rounded-xl bg-brand-600 px-8 py-3.5"
              style={{ opacity: isFetching ? 0.65 : 1 }}
              disabled={isFetching}
              onPress={retryCourses}
            >
              <Text className="text-center text-base font-semibold text-white">
                {isFetching ? "Retrying…" : "Retry"}
              </Text>
            </Pressable>
          </View>
        ) : (
          <FlashList
            style={{ flex: 1 }}
            data={filtered}
            keyExtractor={keyExtractor}
            showsVerticalScrollIndicator={false}
            ListHeaderComponent={listHeader}
            refreshControl={
              <RefreshControl
                refreshing={isFetching && !isFetchingNextPage}
                onRefresh={onRefresh}
              />
            }
            onEndReached={onLoadMore}
            onEndReachedThreshold={0.35}
            renderItem={renderItem}
            ListEmptyComponent={listEmpty}
            ListFooterComponent={listFooter}
          />
        )}
      </OrientedScreenBody>
    </SafeAreaView>
  );
}
