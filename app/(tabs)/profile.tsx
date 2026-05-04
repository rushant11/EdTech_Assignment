import { useCallback, useEffect, useState } from "react";
import { router } from "expo-router";
import { ActivityIndicator, Alert, Image, Modal, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ChevronRight } from "lucide-react-native";
import { DUMMY_AVATAR_IMAGE, resolveImageUrl } from "@/constants/images";
import { track } from "@/lib/analytics";
import { ProfilePhotoSourceModal } from "@/components/ProfilePhotoSourceModal";
import { OrientedScreenBody } from "@/components/OrientedScreenBody";
import { pickProfileAvatarFromSource, type ProfileAvatarSource } from "@/lib/pickProfileAvatar";
import { clearToken } from "@/lib/secureStore";
import { useAppStore } from "@/store/useAppStore";

const displayNameForProfile = (user: { fullName?: string; email?: string; name?: unknown } | undefined): string => {
  const trimmed = typeof user?.fullName === "string" ? user.fullName.trim() : "";
  if (trimmed && trimmed !== "Learner") {
    return trimmed;
  }
  if (user?.name && typeof user.name === "object") {
    const record = user.name as Record<string, unknown>;
    const title = typeof record.title === "string" ? record.title : "";
    const first = typeof record.first === "string" ? record.first : "";
    const last = typeof record.last === "string" ? record.last : "";
    const joined = `${title} ${first} ${last}`.replace(/\s+/g, " ").trim();
    if (joined) {
      return joined;
    }
  }
  if (typeof user?.email === "string" && user.email.includes("@")) {
    return user.email.split("@")[0] ?? "Learner";
  }
  return trimmed || "Learner";
};

export default function ProfileScreen() {
  const { session, bookmarks, enrolledIds, setSession, updateUser } = useAppStore();
  const user = session?.user;
  const [avatarBusy, setAvatarBusy] = useState(false);
  const [photoSourceModalVisible, setPhotoSourceModalVisible] = useState(false);
  const [logoutModalVisible, setLogoutModalVisible] = useState(false);
  const safeName = displayNameForProfile(user);
  const safeEmail = typeof user?.email === "string" ? user.email : "";
  const enrolledCount = Array.isArray(enrolledIds) ? enrolledIds.length : 0;
  const bookmarkCount = Array.isArray(bookmarks) ? bookmarks.length : 0;
  const progress = Math.min(100, bookmarkCount * 10);

  useEffect(() => {
    void track("screen_profile");
  }, []);

  const pickAvatarFromSource = useCallback(
    async (source: ProfileAvatarSource): Promise<void> => {
      if (!user?.id) {
        return;
      }
      setAvatarBusy(true);
      try {
        const uri = await pickProfileAvatarFromSource(
          user.id,
          typeof user?.avatar === "string" ? user.avatar : null,
          source
        );
        if (uri) {
          updateUser({ avatar: uri });
          void track("profile_avatar_update");
        }
      } finally {
        setAvatarBusy(false);
      }
    },
    [updateUser, user?.avatar, user?.id]
  );

  const scheduleAvatarPick = useCallback(
    (source: ProfileAvatarSource) => {
      setPhotoSourceModalVisible(false);
      requestAnimationFrame(() => {
        setTimeout(() => void pickAvatarFromSource(source), 120);
      });
    },
    [pickAvatarFromSource]
  );

  const onPressChangePhoto = useCallback(() => {
    if (!user?.id) {
      return;
    }
    if (Platform.OS === "web") {
      Alert.alert("Not available", "Changing your profile photo is not supported on web.");
      return;
    }
    setPhotoSourceModalVisible(true);
  }, [user?.id]);

  const performLogout = useCallback(async (): Promise<void> => {
    setLogoutModalVisible(false);
    void track("auth_logout");
    await clearToken();
    setSession(null);
    router.replace("/(auth)/login");
  }, [setSession]);

  const onPressLogout = useCallback(() => {
    setLogoutModalVisible(true);
  }, []);

  return (
    <SafeAreaView className="flex-1 bg-hoed-cream" edges={["top"]}>
      <OrientedScreenBody>
        <ScrollView
          showsVerticalScrollIndicator={false}
          className="flex-1 pt-0"
          contentContainerStyle={{ paddingBottom: 36 }}
          keyboardShouldPersistTaps="handled"
        >
          <Text className="text-sm font-semibold uppercase tracking-widest text-brand-700">House of Edtech</Text>
          <Text className="mb-1 text-3xl font-bold text-hoed-navy">Profile</Text>
          <Text className="mb-5 text-base leading-6 text-slate-600">Account and stats</Text>
          <View className="mb-4 items-center rounded-2xl border border-stone-200/90 bg-white p-6 shadow-sm shadow-stone-900/5">
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Change profile photo"
              className="mb-3 items-center"
              disabled={avatarBusy}
              onPress={onPressChangePhoto}
            >
              <View className="relative mb-1" style={{ width: 88, height: 88 }}>
                <Image
                  key={resolveImageUrl(user?.avatar, DUMMY_AVATAR_IMAGE)}
                  source={{ uri: resolveImageUrl(user?.avatar, DUMMY_AVATAR_IMAGE) }}
                  style={{ width: 88, height: 88, borderRadius: 44, backgroundColor: "#e2e8f0" }}
                />
                {avatarBusy ? (
                  <View
                    className="absolute inset-0 items-center justify-center rounded-full bg-black/35"
                    pointerEvents="none"
                  >
                    <ActivityIndicator color="#ffffff" />
                  </View>
                ) : null}
              </View>
              <Text className="text-base font-semibold text-brand-600">Change photo</Text>
            </Pressable>
            <Text className="text-2xl font-semibold text-hoed-navy">{safeName}</Text>
            <Text className="mt-1 text-base text-slate-500">{safeEmail}</Text>
          </View>
          <View className="mb-6 rounded-2xl border border-stone-200/90 bg-white p-5 shadow-sm shadow-stone-900/5">
            <Text className="mb-3 text-base font-semibold uppercase tracking-wide text-brand-800">Statistics</Text>
            <Text className="text-lg leading-7 text-slate-800">Courses enrolled: {String(enrolledCount)}</Text>
            <Text className="text-lg leading-7 text-slate-800">Bookmarks: {String(bookmarkCount)}</Text>
            <Text className="text-lg leading-7 text-slate-800">Progress: {String(progress)}%</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Activity"
            className="mb-6 flex-row items-center rounded-2xl border border-stone-200/90 bg-white p-5 shadow-sm shadow-stone-900/5 active:bg-stone-50"
            onPress={() => router.push("/activity")}
          >
            <View className="min-w-0 flex-1 pr-3">
              <Text className="text-base font-semibold text-hoed-navy">Activity</Text>
              <Text className="mt-1 text-sm leading-5 text-slate-500">Events from this device.</Text>
            </View>
            <ChevronRight size={22} color="#0d9488" />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Log out"
            className="mb-2 rounded-2xl bg-hoed-navy p-4 shadow-md"
            onPress={onPressLogout}
          >
            <Text className="text-center text-lg font-semibold text-white">Logout</Text>
          </Pressable>
        </ScrollView>
      </OrientedScreenBody>

      <ProfilePhotoSourceModal
        visible={photoSourceModalVisible}
        onClose={() => setPhotoSourceModalVisible(false)}
        onChooseCamera={() => scheduleAvatarPick("camera")}
        onChooseLibrary={() => scheduleAvatarPick("library")}
      />

      <Modal
        visible={logoutModalVisible}
        animationType="fade"
        transparent
        onRequestClose={() => setLogoutModalVisible(false)}
      >
        <View className="flex-1 justify-center px-6">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Dismiss"
            className="absolute inset-0 bg-black/50"
            onPress={() => setLogoutModalVisible(false)}
          />
          <View className="relative overflow-hidden rounded-2xl border border-stone-200/90 bg-white p-6 shadow-xl">
            <Text className="text-center text-xs font-semibold uppercase tracking-widest text-brand-700">House of Edtech</Text>
            <Text className="mt-2 text-center text-xl font-bold text-hoed-navy">Log out?</Text>
            <Text className="mt-2 text-center text-sm leading-5 text-slate-600">You will need to sign in again.</Text>
            <View className="mt-6 flex-row gap-3">
              <Pressable
                accessibilityRole="button"
                className="min-h-[48px] flex-1 items-center justify-center rounded-xl border border-stone-200 bg-white px-4 py-3 active:bg-stone-50"
                onPress={() => setLogoutModalVisible(false)}
              >
                <Text className="text-base font-semibold text-hoed-navy">Cancel</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                className="min-h-[48px] flex-1 items-center justify-center rounded-xl bg-brand-600 px-4 py-3 active:opacity-90"
                onPress={() => void performLogout()}
              >
                <Text className="text-base font-semibold text-white">Log out</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
