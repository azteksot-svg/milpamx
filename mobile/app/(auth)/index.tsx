import { View, Text, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Rect, Circle, Path } from "react-native-svg";
import { useAppStore } from "@/lib/store";

export default function AuthIndex() {
  const router = useRouter();
  const user = useAppStore((s) => s.user);
  const setSession = useAppStore((s) => s.setSession);

  const firstName = user.name.split(" ")[0];

  function handleContinue() {
    setSession(true);
    router.replace("/(tabs)/inicio");
  }

  return (
    <SafeAreaView className="flex-1 bg-bg">
      <View className="flex-1 px-6 pt-16 pb-8">
        <View className="flex-1 justify-center">
          <Svg width={56} height={56} viewBox="0 0 32 32">
            <Rect x="2" y="8" width="28" height="20" rx="4" fill="#1B2A4A" />
            <Rect x="2" y="8" width="28" height="6" rx="4" fill="#D9A441" />
            <Circle cx="16" cy="20" r="3" fill="#D9A441" />
            <Path
              d="M10 8V6a6 6 0 0 1 12 0v2"
              stroke="#1B2A4A"
              strokeWidth={2.5}
              strokeLinecap="round"
            />
          </Svg>
          <Text className="mt-6 font-heading-bold text-3xl text-primary">
            Hola de nuevo.
          </Text>
          <Text className="mt-2 font-body text-base text-ink-muted">
            Bienvenida a Cofre, {firstName}.
          </Text>
        </View>

        <Pressable
          onPress={handleContinue}
          className="rounded-2xl bg-primary active:bg-primary-light py-4"
        >
          <Text className="text-center font-body-semi text-white text-base">
            Continuar como {firstName}
          </Text>
        </Pressable>
        <Text className="mt-3 text-center text-xs text-ink-muted font-body">
          Demo interactiva · sin cuenta real
        </Text>
      </View>
    </SafeAreaView>
  );
}
