import { create } from "zustand";
import { STORAGE_KEYS } from "@/constants/storage";
import { AuthUser, Course, Session } from "@/types/models";
import { createJSONStorage, persist } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";

type AppState = {
  session: Session | null;
  courses: Course[];
  bookmarks: string[];
  enrolledIds: string[];
  hasShownFiveBookmarkAlert: boolean;
  searchQuery: string;
  isOffline: boolean;
  setSession: (session: Session | null) => void;
  updateUser: (updates: Partial<AuthUser>) => void;
  setCourses: (courses: Course[]) => void;
  toggleBookmark: (id: string) => void;
  toggleEnrollment: (id: string) => void;
  setSearchQuery: (value: string) => void;
  setOffline: (value: boolean) => void;
  acknowledgeFiveBookmarkAlert: () => void;
};

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      session: null,
      courses: [],
      bookmarks: [],
      enrolledIds: [],
      hasShownFiveBookmarkAlert: false,
      searchQuery: "",
      isOffline: false,
      setSession: (session) =>
        set(
          session === null
            ? { session: null, bookmarks: [], hasShownFiveBookmarkAlert: false }
            : { session }
        ),
      updateUser: (updates) =>
        set((state) => {
          if (!state.session) {
            return {};
          }
          return {
            session: {
              ...state.session,
              user: { ...state.session.user, ...updates }
            }
          };
        }),
      setCourses: (courses) => set({ courses }),
      toggleBookmark: (id) =>
        set((state) => {
          const exists = state.bookmarks.includes(id);
          const bookmarks = exists
            ? state.bookmarks.filter((item) => item !== id)
            : [...state.bookmarks, id];
          return {
            bookmarks,
            ...(bookmarks.length < 5 ? { hasShownFiveBookmarkAlert: false } : {})
          };
        }),
      toggleEnrollment: (id) =>
        set((state) => {
          const exists = state.enrolledIds.includes(id);
          return {
            enrolledIds: exists ? state.enrolledIds.filter((item) => item !== id) : [...state.enrolledIds, id]
          };
        }),
      setSearchQuery: (searchQuery) => set({ searchQuery }),
      setOffline: (isOffline) => set({ isOffline }),
      acknowledgeFiveBookmarkAlert: () => set({ hasShownFiveBookmarkAlert: true })
    }),
    {
      name: STORAGE_KEYS.appState,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        session: state.session,
        bookmarks: state.bookmarks,
        enrolledIds: state.enrolledIds,
        hasShownFiveBookmarkAlert: state.hasShownFiveBookmarkAlert
      }),
      merge: (persistedState, currentState) => {
        const p = persistedState as Partial<AppState> | undefined;
        if (!p) {
          return currentState;
        }
        return {
          ...currentState,
          ...p,
          enrolledIds: Array.isArray(p.enrolledIds) ? p.enrolledIds : currentState.enrolledIds
        };
      }
    }
  )
);
