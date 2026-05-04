import { useCallback, useEffect, useMemo, useState } from "react";
import { Platform } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";
import { track } from "@/lib/analytics";
import { buildCourseLessonHtml } from "@/web/courseLessonHtml";
import { useAppStore } from "@/store/useAppStore";

const LESSON_ORIGIN_WHITELIST = ["http://*", "https://*", "data:*", "file://*", "about:*"] as const;

type LessonWebViewSource =
  | { uri: string; headers: Record<string, string> }
  | { html: string; baseUrl?: string };

export default function WebviewScreen() {
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const id = useMemo(() => (Array.isArray(params.id) ? params.id[0] : params.id) ?? "", [params.id]);
  const [failed, setFailed] = useState(false);
  const item = useAppStore((state) => state.courses.find((course) => course.id === id));

  const nativeHeaders = useMemo(
    () => ({
      "X-EdTech-Course-Id": id || "unknown",
      "X-EdTech-Lesson-Viewer": "1.0.0",
      "X-EdTech-App": "HouseOfEdtech"
    }),
    [id]
  );

  const html = useMemo(
    () => buildCourseLessonHtml(item?.title ?? "Course", item?.description ?? "Lesson content"),
    [item]
  );

  const source = useMemo((): LessonWebViewSource => {
    if (Platform.OS === "web") {
      return {
        html,
        baseUrl: "https://edtech-lesson.invalid/"
      };
    }
    const uri = `data:text/html;charset=utf-8,${encodeURIComponent(html)}`;
    return { uri, headers: nativeHeaders };
  }, [html, nativeHeaders]);

  useEffect(() => {
    if (id) {
      void track("webview_mount", { courseId: id });
    }
  }, [id]);

  const onWebViewError = useCallback(() => {
    setFailed(true);
  }, []);

  const onRetry = useCallback(() => {
    setFailed(false);
  }, []);

  if (failed) {
    return (
      <SafeAreaView className="flex-1 bg-hoed-cream" edges={["top", "left", "right"]}>
        <View className="flex-1 items-center justify-center px-8">
          <Text className="mb-3 text-center text-slate-600">Could not load lesson content.</Text>
          <Pressable className="rounded-xl bg-brand-600 px-6 py-3" onPress={onRetry}>
            <Text className="font-semibold text-white">Retry</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-white" edges={["top", "left", "right"]}>
      <WebView
        style={{ flex: 1 }}
        source={source}
        originWhitelist={[...LESSON_ORIGIN_WHITELIST]}
        onError={onWebViewError}
        applicationNameForUserAgent="EdTechAssignment/1.0"
      />
    </SafeAreaView>
  );
}
