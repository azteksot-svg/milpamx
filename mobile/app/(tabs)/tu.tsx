import { ScrollView, View, Text, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { PlaceholderScreen } from "@/components/app/placeholder-screen";
import { useAppStore } from "@/lib/store";

export default function Tu() {
  const reset = useAppStore((s) => s.reset);

  return (
    <SafeAreaView className="flex-1 bg-bg">
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        <PlaceholderScreen
          title="Tu perfil · próximamente"
          icon="☺"
          description="Tarjeta, referidos, educación financiera y ajustes. En construcción."
          bullets={[
            "Tarjeta física y virtual",
            "Programa de referidos",
            "Micro-lecciones financieras",
            "Seguridad y notificaciones",
          ]}
          waitlistKey="tu"
        />
        <View className="px-5 pt-6">
          <Pressable
            onPress={() => reset()}
            className="rounded-2xl border border-danger/40 py-3 active:bg-danger/5"
          >
            <Text className="text-center font-body-semi text-danger">
              Reiniciar demo
            </Text>
          </Pressable>
          <Text className="mt-2 text-center text-[10px] text-ink-muted font-body">
            Borra saldo, movimientos, posiciones y sesión. Vuelve al estado inicial.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
