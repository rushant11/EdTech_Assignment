import { useEffect, useState } from "react";
import { useAppStore } from "@/store/useAppStore";
import { clearToken, getToken, saveToken } from "@/lib/secureStore";
import { fetchCurrentUser } from "@/services/authService";
import { setupNotifications } from "@/lib/notifications";

export const useAppBootstrap = (): boolean => {
  const [ready, setReady] = useState(false);
  const setSession = useAppStore((state) => state.setSession);
  useEffect(() => {
    const waitForStoreHydration = async (): Promise<void> => {
      if (useAppStore.persist.hasHydrated()) {
        return;
      }

      await new Promise<void>((resolve) => {
        const unsubscribe = useAppStore.persist.onFinishHydration(() => {
          unsubscribe();
          resolve();
        });
      });
    };

    const init = async (): Promise<void> => {
      try {
        await waitForStoreHydration();
        await setupNotifications();

        const token = await getToken();
        const persistedSession = useAppStore.getState().session;

        if (!token) {
          if (!persistedSession) {
            setSession(null);
          }
          setReady(true);
          return;
        }

        if (token.startsWith("local-")) {
          if (persistedSession?.accessToken === token) {
            setSession(persistedSession);
          } else {
            await clearToken();
            setSession(null);
          }
          setReady(true);
          return;
        }

        try {
          const user = await fetchCurrentUser(token);
          const prev = persistedSession?.user;
          const mergedUser =
            prev &&
            prev.email === user.email &&
            user.fullName === "Learner" &&
            prev.fullName.trim().length > 0 &&
            prev.fullName !== "Learner"
              ? { ...user, fullName: prev.fullName }
              : user;
          setSession({ accessToken: token, user: mergedUser });
          await saveToken(token);
        } catch {
          if (persistedSession?.accessToken === token) {
            setSession(persistedSession);
          } else {
            await clearToken();
            setSession(null);
          }
        }
      } finally {
        setReady(true);
      }
    };

    void init();
  }, [setSession]);

  return ready;
};
