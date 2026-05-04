import { Modal, Pressable, Text, View } from "react-native";

type ProfilePhotoSourceModalProps = {
  visible: boolean;
  onClose: () => void;
  onChooseCamera: () => void;
  onChooseLibrary: () => void;
};

export function ProfilePhotoSourceModal({
  visible,
  onClose,
  onChooseCamera,
  onChooseLibrary
}: ProfilePhotoSourceModalProps) {
  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
      <View className="flex-1 justify-center px-6">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Dismiss"
          className="absolute inset-0 bg-black/50"
          onPress={onClose}
        />
        <View className="relative overflow-hidden rounded-2xl border border-stone-200/90 bg-white p-6 shadow-xl">
          <Text className="text-center text-xs font-semibold uppercase tracking-widest text-brand-700">House of Edtech</Text>
          <Text className="mt-2 text-center text-xl font-bold text-hoed-navy">Profile photo</Text>
          <Text className="mt-2 text-center text-sm leading-5 text-slate-600">
            Take a new photo or choose one from your library.
          </Text>
          <View className="mt-6 gap-3">
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Open camera"
              className="min-h-[48px] items-center justify-center rounded-xl bg-brand-600 px-4 py-3 active:opacity-90"
              onPress={onChooseCamera}
            >
              <Text className="text-base font-semibold text-white">Camera</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Open photo library"
              className="min-h-[48px] items-center justify-center rounded-xl border border-stone-200 bg-white px-4 py-3 active:bg-stone-50"
              onPress={onChooseLibrary}
            >
              <Text className="text-base font-semibold text-hoed-navy">Photo library</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              className="min-h-[48px] items-center justify-center rounded-xl border border-stone-200 bg-white px-4 py-3 active:bg-stone-50"
              onPress={onClose}
            >
              <Text className="text-base font-semibold text-slate-600">Cancel</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
