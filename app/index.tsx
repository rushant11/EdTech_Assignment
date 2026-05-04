import { Redirect } from "expo-router";
import { useAppStore } from "@/store/useAppStore";

export default function Index() {
  const session = useAppStore((state) => state.session);
  return <Redirect href={session ? "/(tabs)/courses" : "/(auth)/login"} />;
}
