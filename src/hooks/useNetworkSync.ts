import { useEffect } from "react";
import * as Network from "expo-network";
import { useAppStore } from "@/store/useAppStore";

const isEffectivelyOffline = (state: Network.NetworkState): boolean =>
  state.isConnected === false || state.isInternetReachable === false;

export const useNetworkSync = (): void => {
  const setOffline = useAppStore((s) => s.setOffline);

  useEffect(() => {
    let active = true;

    const apply = (state: Network.NetworkState): void => {
      if (active) {
        setOffline(isEffectivelyOffline(state));
      }
    };

    void Network.getNetworkStateAsync().then(apply);

    const subscription = Network.addNetworkStateListener(({ isConnected, isInternetReachable, type }) => {
      apply({ isConnected, isInternetReachable, type });
    });

    return () => {
      active = false;
      subscription.remove();
    };
  }, [setOffline]);
};
