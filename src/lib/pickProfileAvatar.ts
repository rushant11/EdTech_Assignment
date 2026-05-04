import * as FileSystem from "expo-file-system/legacy";
import * as ImagePicker from "expo-image-picker";
import { Alert, Platform } from "react-native";

const pickerOptions = {
  mediaTypes: ["images"] as ImagePicker.MediaType[],
  allowsEditing: true,
  aspect: [1, 1] as [number, number],
  quality: 0.85
};

async function pickFromLibrary(): Promise<string | null> {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) {
    Alert.alert("Permission needed", "Allow photo library access to update your profile picture.");
    return null;
  }
  const result = await ImagePicker.launchImageLibraryAsync(pickerOptions);
  if (result.canceled || !result.assets[0]?.uri) {
    return null;
  }
  return result.assets[0].uri;
}

async function pickFromCamera(): Promise<string | null> {
  const permission = await ImagePicker.requestCameraPermissionsAsync();
  if (!permission.granted) {
    Alert.alert("Permission needed", "Allow camera access to take a profile picture.");
    return null;
  }
  const result = await ImagePicker.launchCameraAsync(pickerOptions);
  if (result.canceled || !result.assets[0]?.uri) {
    return null;
  }
  return result.assets[0].uri;
}

export type ProfileAvatarSource = "camera" | "library";

export async function pickProfileAvatarFromSource(
  userId: string,
  previousSavedAvatarUri: string | null | undefined,
  source: ProfileAvatarSource
): Promise<string | null> {
  if (Platform.OS === "web") {
    Alert.alert("Not available", "Changing your profile photo is not supported on web.");
    return null;
  }

  const pickedUri = source === "camera" ? await pickFromCamera() : await pickFromLibrary();
  if (!pickedUri) {
    return null;
  }

  const safeId = userId.replace(/[^a-zA-Z0-9-_]/g, "_") || "user";
  const base = FileSystem.documentDirectory;
  if (!base) {
    Alert.alert("Could not save", "Document storage is not available on this device.");
    return null;
  }
  const dest = `${base}profile-avatar-${safeId}-${Date.now()}.jpg`;

  try {
    await FileSystem.copyAsync({ from: pickedUri, to: dest });
  } catch {
    Alert.alert("Could not save", "Please try another photo.");
    return null;
  }

  const prev = previousSavedAvatarUri?.trim();
  if (
    prev &&
    prev.startsWith("file") &&
    prev.includes(`profile-avatar-${safeId}`) &&
    prev !== dest
  ) {
    try {
      await FileSystem.deleteAsync(prev, { idempotent: true });
    } catch {}
  }

  return dest;
}
