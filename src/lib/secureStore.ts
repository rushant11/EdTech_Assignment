import * as SecureStore from "expo-secure-store";
import { STORAGE_KEYS } from "@/constants/storage";

export const saveToken = async (token: string, refreshToken?: string): Promise<void> => {
  await SecureStore.setItemAsync(STORAGE_KEYS.token, token);
  if (refreshToken) {
    await SecureStore.setItemAsync(STORAGE_KEYS.refreshToken, refreshToken);
  }
};

export const getToken = async (): Promise<string | null> => SecureStore.getItemAsync(STORAGE_KEYS.token);

export const clearToken = async (): Promise<void> => {
  await SecureStore.deleteItemAsync(STORAGE_KEYS.token);
  await SecureStore.deleteItemAsync(STORAGE_KEYS.refreshToken);
};
