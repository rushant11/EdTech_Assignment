import AsyncStorage from "@react-native-async-storage/async-storage";
import { Alert, Platform } from "react-native";
import { STORAGE_KEYS } from "@/constants/storage";
import { useAppStore } from "@/store/useAppStore";

type NotificationsModule = typeof import("expo-notifications");

const DEFAULT_ANDROID_CHANNEL_ID = "default";

/** Prevents overlapping celebrate runs while the first is awaiting permissions or scheduling. */
let celebrateFiveBookmarksInFlight = false;

let notificationsPromise: Promise<NotificationsModule | null> | null = null;
let androidDefaultChannelReady = false;

const loadNotifications = (): Promise<NotificationsModule | null> => {
  if (!notificationsPromise) {
    notificationsPromise = import("expo-notifications")
      .then((mod) => {
        mod.setNotificationHandler({
          handleNotification: async () => ({
            shouldShowBanner: true,
            shouldShowList: true,
            shouldPlaySound: false,
            shouldSetBadge: false
          })
        });
        return mod;
      })
      .catch(() => null);
  }
  return notificationsPromise;
};

const ensureAndroidDefaultChannel = async (Notifications: NotificationsModule): Promise<void> => {
  if (Platform.OS !== "android" || androidDefaultChannelReady) {
    return;
  }
  await Notifications.setNotificationChannelAsync(DEFAULT_ANDROID_CHANNEL_ID, {
    name: "Default",
    importance: Notifications.AndroidImportance.HIGH,
    vibrationPattern: [0, 250, 250, 250]
  });
  androidDefaultChannelReady = true;
};

export const requestNotificationPermissions = async (): Promise<boolean> => {
  const Notifications = await loadNotifications();
  if (!Notifications) {
    return false;
  }
  const existing = await Notifications.getPermissionsAsync();
  if (existing.granted || existing.status === Notifications.PermissionStatus.GRANTED) {
    return true;
  }
  if (existing.canAskAgain === false) {
    return false;
  }
  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted || requested.status === Notifications.PermissionStatus.GRANTED;
};

export const getNotificationPermissionGranted = async (): Promise<boolean> => {
  const Notifications = await loadNotifications();
  if (!Notifications) {
    return false;
  }
  const settings = await Notifications.getPermissionsAsync();
  return settings.granted || settings.status === Notifications.PermissionStatus.GRANTED;
};

export const setupNotifications = async (): Promise<boolean> => {
  return requestNotificationPermissions();
};

export const notifyFiveBookmarks = async (): Promise<void> => {
  const Notifications = await loadNotifications();
  if (!Notifications) {
    Alert.alert("Bookmarks milestone", "You've saved 5 or more courses. Keep learning!");
    return;
  }

  await ensureAndroidDefaultChannel(Notifications);
  const granted = await requestNotificationPermissions();

  if (granted) {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: "Bookmarks milestone",
          body: "You've saved 5 or more courses. Keep learning!",
          ...(Platform.OS === "android" ? { channelId: DEFAULT_ANDROID_CHANNEL_ID } : {})
        },
        trigger: null
      });
      return;
    } catch {
      // Scheduling failed (e.g. channel misconfiguration); fall through to in-app alert.
    }
  }

  Alert.alert("Bookmarks milestone", "You've saved 5 or more courses. Keep learning!");
};

export const celebrateFifthBookmarkIfNeeded = async (wasBookmarkedBeforeToggle: boolean): Promise<void> => {
  if (wasBookmarkedBeforeToggle) {
    return;
  }
  if (celebrateFiveBookmarksInFlight) {
    return;
  }
  const { bookmarks, hasShownFiveBookmarkAlert } = useAppStore.getState();
  if (bookmarks.length < 5 || hasShownFiveBookmarkAlert) {
    return;
  }
  celebrateFiveBookmarksInFlight = true;
  try {
    await notifyFiveBookmarks();
    // User may have removed bookmarks while the permission dialog or scheduler was in flight.
    if (useAppStore.getState().bookmarks.length >= 5) {
      useAppStore.getState().acknowledgeFiveBookmarkAlert();
    }
  } finally {
    celebrateFiveBookmarksInFlight = false;
  }
};

export const scheduleReengagement = async (): Promise<void> => {
  await AsyncStorage.setItem(STORAGE_KEYS.lastOpenAt, Date.now().toString());
  const Notifications = await loadNotifications();
  if (!Notifications) {
    return;
  }
  const granted = await getNotificationPermissionGranted();
  if (!granted) {
    return;
  }
  await ensureAndroidDefaultChannel(Notifications);
  await Notifications.cancelAllScheduledNotificationsAsync();
  await Notifications.scheduleNotificationAsync({
    content: {
      title: "Resume your learning",
      body: "Your course queue is waiting for you.",
      ...(Platform.OS === "android" ? { channelId: DEFAULT_ANDROID_CHANNEL_ID } : {})
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 24 * 60 * 60
    }
  });
};
