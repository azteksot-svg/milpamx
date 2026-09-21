import { View, Text, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAppStore } from "@/lib/store";

// Task 6 replaces this placeholder with the real dashboard.
export default function InicioPlaceholder() {
  const reset = useAppStore((s) => s.reset);
  return (
    <SafeAreaView className="flex-1 bg-bg items-center justify-center">
      <Text className="font-heading-bold text-2xl text-primary">
        Dashboard (Task 6)
      </Text>
      <Pressable
        onPress={() => reset()}
        className="mt-6 rounded-full bg-primary px-4 py-2"
      >
        <Text className="text-white font-body-semi">Reset session (dev)</Text>
      </Pressable>
      <View />
    </SafeAreaView>
  );
}
