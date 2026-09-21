import { View, Text, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Link, useRouter } from "expo-router";
import { useAppStore } from "@/lib/store";
import { decide } from "@/lib/haptics";
import { formatMXN } from "@shared/lib/format";
import { estimateCetesGrowth, CETES_ANNUAL_RATE } from "@shared/lib/cetes";

export default function Recibir() {
  const router = useRouter();
  const movements = useAppStore((s) => s.movements);
  const lastReceived = movements.find(
    (m) => m.type === "remittance_received",
  );

  const received = lastReceived?.amount ?? 4200;
  const tenPct = Math.round(received * 0.1);
  const { future } = estimateCetesGrowth(tenPct, 365, CETES_ANNUAL_RATE);

  function handleApartar() {
    decide();
    router.push(`/ahorro/comprar?monto=${tenPct}&origen=remesa` as never);
  }

  return (
    <SafeAreaView className="flex-1 bg-bg">
      <View className="flex-1 px-5 pt-6">
        <View className="rounded-3xl bg-action p-6 items-center">
          <View className="w-14 h-14 rounded-2xl bg-white/20 items-center justify-center">
            <Text className="text-2xl text-white">↙</Text>
          </View>
          <Text className="mt-4 font-body-semi text-xs text-white/70 uppercase tracking-wider">
            Dinero recibido
          </Text>
          <Text className="mt-1 font-heading-bold text-4xl text-white">
            {formatMXN(received)}
          </Text>
          <Text className="mt-1 font-body text-sm text-white/80">
            De: {lastReceived?.counterparty ?? "Carlos"}
          </Text>
        </View>

        <View className="mt-6 rounded-3xl bg-accent-soft border border-accent/30 p-5">
          <Text className="font-heading-bold text-lg text-primary">
            🌱 Aparta el 10% en CETES
          </Text>
          <Text className="mt-2 font-body text-sm text-primary/80">
            Con {formatMXN(tenPct)} podrías tener {formatMXN(future)} en 12
            meses.
          </Text>
          <View className="mt-5 gap-2">
            <Pressable
              onPress={handleApartar}
              className="rounded-2xl bg-primary py-3 active:bg-primary-light"
            >
              <Text className="text-center font-body-semi text-white">
                Sí, apartar {formatMXN(tenPct)}
              </Text>
            </Pressable>
            <Link href="/(tabs)/inicio" asChild>
              <Pressable className="rounded-2xl border border-primary/20 py-3 active:bg-primary/5">
                <Text className="text-center font-body-medium text-primary">
                  Ahora no
                </Text>
              </Pressable>
            </Link>
          </View>
        </View>

        <Text className="mt-6 text-center font-body text-[10px] text-ink-muted">
          Invertir conlleva riesgos, incluyendo la posible pérdida del capital.
          Rendimientos pasados no garantizan resultados futuros.
        </Text>
      </View>
    </SafeAreaView>
  );
}
