import { useCallback, useState } from "react";
import { router } from "expo-router";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pressable, Text, TextInput, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { Eye, EyeOff } from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { LinearGradient } from "expo-linear-gradient";
import { getUserFacingNetworkMessage } from "@/lib/apiErrors";
import { registerUser } from "@/services/authService";
import { saveToken } from "@/lib/secureStore";
import { track } from "@/lib/analytics";
import { OrientedScreenBody } from "@/components/OrientedScreenBody";
import { useAppStore } from "@/store/useAppStore";
import { ACCENT_GOLD, HOED_NAVY, HOED_NAVY_MID } from "@/constants/theme";

const schema = z.object({
  fullName: z
    .string()
    .min(1, "Full name is required")
    .min(2, "Name must be at least 2 characters"),
  email: z
    .string()
    .min(1, "Email is required")
    .email("Enter a valid email address"),
  password: z
    .string()
    .min(1, "Password is required")
    .min(6, "Password must be at least 6 characters")
});

type RegisterInput = z.infer<typeof schema>;

export default function RegisterScreen() {
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const setSession = useAppStore((state) => state.setSession);
  const { control, handleSubmit, formState } = useForm<RegisterInput>({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: { fullName: "", email: "", password: "" }
  });

  const onSubmit = useCallback(
    async (values: RegisterInput): Promise<void> => {
      setError("");
      try {
        const session = await registerUser(values);
        await saveToken(session.accessToken, session.refreshToken);
        setSession(session);
        void track("auth_register");
        router.replace("/(tabs)/courses");
      } catch (err) {
        setError(getUserFacingNetworkMessage(err));
      }
    },
    [setSession]
  );

  const goToLogin = useCallback(() => {
    router.replace("/(auth)/login");
  }, []);

  return (
    <View className="flex-1" style={{ backgroundColor: HOED_NAVY }}>
      <StatusBar style="light" />
      <LinearGradient colors={[HOED_NAVY, HOED_NAVY_MID]} className="absolute inset-0" />
      <SafeAreaView className="flex-1" edges={["top", "left", "right", "bottom"]}>
        <OrientedScreenBody>
          <KeyboardAwareScrollView
            style={{ flex: 1 }}
            contentContainerStyle={{
              flexGrow: 1,
              justifyContent: "center",
              paddingVertical: 24
            }}
            keyboardShouldPersistTaps="handled"
            enableOnAndroid
            extraScrollHeight={28}
            showsVerticalScrollIndicator={false}
          >
            <View className="mb-8 items-center">
              <Text className="mb-1 text-center text-sm font-semibold uppercase tracking-[0.3em]" style={{ color: ACCENT_GOLD }}>
                House of
              </Text>
              <Text className="text-center text-4xl font-bold text-white">Edtech</Text>
              <Text className="mt-2 text-center text-base text-white/75">Create an account</Text>
            </View>
            <View className="rounded-3xl border border-white/15 bg-white/95 p-6 shadow-xl">
              <Text className="mb-6 text-3xl font-bold text-hoed-navy">Create account</Text>
              <Controller
                control={control}
                name="fullName"
                render={({ field: { onChange, value, onBlur }, fieldState }) => (
                  <View className="mb-3">
                    <TextInput
                      className={`rounded-2xl border bg-stone-50/90 px-4 py-4 text-lg text-hoed-navy ${
                        fieldState.error ? "border-red-500" : "border-stone-200"
                      }`}
                      placeholder="Full name"
                      placeholderTextColor="#78716c"
                      value={value}
                      onBlur={onBlur}
                      onChangeText={onChange}
                    />
                    {fieldState.error?.message ? (
                      <Text className="mt-1.5 text-sm text-red-600">{fieldState.error.message}</Text>
                    ) : null}
                  </View>
                )}
              />
              <Controller
                control={control}
                name="email"
                render={({ field: { onChange, value, onBlur }, fieldState }) => (
                  <View className="mb-3">
                    <TextInput
                      className={`rounded-2xl border bg-stone-50/90 px-4 py-4 text-lg text-hoed-navy ${
                        fieldState.error ? "border-red-500" : "border-stone-200"
                      }`}
                      placeholder="Email"
                      placeholderTextColor="#78716c"
                      value={value}
                      autoCapitalize="none"
                      keyboardType="email-address"
                      onBlur={onBlur}
                      onChangeText={onChange}
                    />
                    {fieldState.error?.message ? (
                      <Text className="mt-1.5 text-sm text-red-600">{fieldState.error.message}</Text>
                    ) : null}
                  </View>
                )}
              />
              <Controller
                control={control}
                name="password"
                render={({ field: { onChange, value, onBlur }, fieldState }) => (
                  <View className="mb-6">
                    <View className="relative">
                      <TextInput
                        className={`rounded-2xl border bg-stone-50/90 py-4 pl-4 pr-12 text-lg text-hoed-navy ${
                          fieldState.error ? "border-red-500" : "border-stone-200"
                        }`}
                        placeholder="Password"
                        placeholderTextColor="#78716c"
                        value={value}
                        secureTextEntry={!showPassword}
                        onBlur={onBlur}
                        onChangeText={onChange}
                      />
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={showPassword ? "Hide password" : "Show password"}
                        className="absolute bottom-0 right-2 top-0 justify-center px-2"
                        hitSlop={8}
                        onPress={() => setShowPassword((v) => !v)}
                      >
                        {showPassword ? (
                          <EyeOff size={22} color="#57534e" />
                        ) : (
                          <Eye size={22} color="#57534e" />
                        )}
                      </Pressable>
                    </View>
                    {fieldState.error?.message ? (
                      <Text className="mt-1.5 text-sm text-red-600">{fieldState.error.message}</Text>
                    ) : null}
                  </View>
                )}
              />
              {!!error ? <Text className="mb-3 text-base text-red-600">{error}</Text> : null}
              <Pressable
                className="rounded-2xl bg-brand-600 px-5 py-4 shadow-md shadow-brand-900/20"
                disabled={formState.isSubmitting}
                onPress={handleSubmit(onSubmit)}
              >
                <Text className="text-center text-lg font-semibold text-white">
                  {formState.isSubmitting ? "Creating…" : "Create account"}
                </Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Back to login"
                className="mt-5 py-2"
                onPress={goToLogin}
              >
                <Text className="text-center text-lg font-semibold text-brand-700">Back to login</Text>
              </Pressable>
            </View>
          </KeyboardAwareScrollView>
        </OrientedScreenBody>
      </SafeAreaView>
    </View>
  );
}
