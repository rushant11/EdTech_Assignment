import AsyncStorage from "@react-native-async-storage/async-storage";
import { STORAGE_KEYS } from "@/constants/storage";
import { useAppStore } from "@/store/useAppStore";

const MAX_EVENTS = 200;

export type AnalyticsEvent = {
  at: number;
  name: string;
  userId?: string;
  props?: Record<string, string | number | boolean>;
};

const sanitize = (props?: Record<string, unknown>): Record<string, string | number | boolean> | undefined => {
  if (!props) {
    return undefined;
  }
  const out: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(props)) {
    if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
      out[key] = value;
    }
  }
  return Object.keys(out).length ? out : undefined;
};

export const track = async (name: string, props?: Record<string, unknown>): Promise<void> => {
  try {
    const userId = useAppStore.getState().session?.user?.id;
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.analyticsEvents);
    const list: AnalyticsEvent[] = raw ? (JSON.parse(raw) as AnalyticsEvent[]) : [];
    list.push({ at: Date.now(), name, userId, props: sanitize(props) });
    await AsyncStorage.setItem(STORAGE_KEYS.analyticsEvents, JSON.stringify(list.slice(-MAX_EVENTS)));
  } catch {
    return;
  }
};

export const readAnalyticsEvents = async (): Promise<AnalyticsEvent[]> => {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.analyticsEvents);
    return raw ? (JSON.parse(raw) as AnalyticsEvent[]) : [];
  } catch {
    return [];
  }
};

export const readAnalyticsEventsForUser = async (userId: string, limit?: number): Promise<AnalyticsEvent[]> => {
  const all = await readAnalyticsEvents();
  const mine = all.filter((e) => e.userId === userId).sort((a, b) => b.at - a.at);
  if (typeof limit === "number") {
    return mine.slice(0, limit);
  }
  return mine;
};

let bootSent = false;

export const trackAppBoot = (): void => {
  if (bootSent) {
    return;
  }
  bootSent = true;
  void track("app_boot");
};
