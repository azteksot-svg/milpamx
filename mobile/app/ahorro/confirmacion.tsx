import { View, Text, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Link, useLocalSearchParams } from "expo-router";
import { useAppStore } from "@/lib/store";
import { formatMXN } from "@shared/lib/format";
import { AnimatedLock } from "@/components/app/animated-lock";

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row justify-between items-baseline py-1">
      <Text className="font-body text-sm text-ink-muted">{label}</Text>
      <Text className="font-body-medium text-sm text-primary">{value}</Text>
    </View>
  );
}

export default function Confirmacion() {
  const params = useLocalSearchParams<{ id?: string }>();
  const positions = useAppStore((s) => s.cetesPositions);
  const pos = positions.find((p) => p.id === params.id);

  if (!pos) {
    return (
      <SafeAreaView className="flex-1 bg-bg items-center justify-center px-6">
        <Text className="font-body text-base text-ink-muted">
          No encontramos la operación.
        </Text>
        <Link href="/(tabs)/ahorro" asChild>
          <Pressable className="mt-4">
            <Text className="font-body-medium text-primary">
              Volver a Ahorro
            </Text>
          </Pressable>
        </Link>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-bg">
      <View className="flex-1 items-center justify-center px-6 py-10">
        <AnimatedLock />
        <Text className="mt-6 font-heading-bold text-2xl text-primary text-center">
          ¡Listo! Apartaste {formatMXN(pos.principal)}
        </Text>
        <Text className="mt-2 font-body text-sm text-ink-muted text-center">
          CETES a {pos.tenor} días
        </Text>

        <View className="mt-6 w-full rounded-2xl bg-surface border border-hairline p-5">
          <Row
            label="Vencimiento"
            value={new Date(pos.maturityAt).toLocaleDateString("es-MX", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          />
          <Row
            label="Rendimiento estimado"
            value={`+${formatMXN(pos.estimatedYield)}`}
          />
          <Row label="Tasa referencial" value="10.4% anual" />
        </View>

        <Text className="mt-4 font-body text-xs text-ink-muted text-center">
          Verás intereses acumulados cada día.
        </Text>

        <Link href="/(tabs)/inicio" asChild>
          <Pressable className="mt-6 rounded-2xl bg-primary py-3 w-full active:bg-primary-light">
            <Text className="text-center font-body-semi text-white">
              Volver al inicio
            </Text>
          </Pressable>
        </Link>

        <Text className="mt-4 font-body text-[10px] text-ink-muted text-center">
          Invertir conlleva riesgos, incluyendo la posible pérdida del capital.
          Rendimientos pasados no garantizan resultados futuros.
        </Text>
      </View>
    </SafeAreaView>
  );
}
