import { useMemo } from "react";
import { ScrollView, View, Text, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Link, useRouter } from "expo-router";
import { useAppStore } from "@/lib/store";
import { formatMXN } from "@shared/lib/format";

export default function Remesas() {
  const router = useRouter();
  const allMovements = useAppStore((s) => s.movements);
  const receive = useAppStore((s) => s.receiveRemittance);
  const lastReceivedAt = useAppStore((s) => s.lastReceivedAt);

  const movements = useMemo(
    () =>
      allMovements.filter(
        (m) => m.type === "remittance_sent" || m.type === "remittance_received",
      ),
    [allMovements],
  );

  const canSimulate =
    !lastReceivedAt || Date.now() - lastReceivedAt > 30 * 60 * 1000;

  function simulateReceive() {
    if (!canSimulate) return;
    receive();
    setTimeout(() => router.push("/recibir"), 400);
  }

  return (
    <SafeAreaView className="flex-1 bg-bg">
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        <View className="px-5 pt-6">
          <Text className="font-body-semi text-sm text-action uppercase tracking-wider">
            Remesas
          </Text>
          <Text className="mt-1 font-heading-bold text-3xl text-primary">
            Historial de envíos
          </Text>

          <View className="mt-6 flex-row gap-3">
            <Link href="/enviar/step1" asChild>
              <Pressable className="flex-1 rounded-2xl bg-primary py-4 active:bg-primary-light">
                <Text className="text-center font-body-semi text-white">
                  Enviar dinero
                </Text>
              </Pressable>
            </Link>
            <Pressable
              onPress={simulateReceive}
              className="flex-1 rounded-2xl border border-primary/20 py-4 active:bg-primary/5"
            >
              <Text className="text-center font-body-semi text-primary">
                Simular recepción
              </Text>
            </Pressable>
          </View>

          {movements.length === 0 ? (
            <Text className="mt-10 text-center font-body text-sm text-ink-muted">
              Aún no tienes movimientos de remesas.
            </Text>
          ) : (
            <View className="mt-8">
              {movements.map((mv) => {
                const isReceived = mv.type === "remittance_received";
                return (
                  <View
                    key={mv.id}
                    className="flex-row items-center justify-between py-3 border-b border-hairline"
                  >
                    <View className="flex-row items-center gap-3">
                      <View
                        className={`w-10 h-10 rounded-xl items-center justify-center ${
                          isReceived ? "bg-success/10" : "bg-primary/10"
                        }`}
                      >
                        <Text
                          className={`text-lg ${
                            isReceived ? "text-success" : "text-primary"
                          }`}
                        >
                          {isReceived ? "↙" : "↗"}
                        </Text>
                      </View>
                      <View>
                        <Text className="font-body-medium text-sm text-ink">
                          {isReceived ? "Recibido de" : "Enviado a"}{" "}
                          {mv.counterparty}
                        </Text>
                        <Text className="font-body text-xs text-ink-muted">
                          {new Date(mv.timestamp).toLocaleString("es-MX", {
                            day: "numeric",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </Text>
                      </View>
                    </View>
                    <Text
                      className={`font-body-semi text-sm ${
                        isReceived ? "text-success" : "text-ink"
                      }`}
                    >
                      {mv.amount >= 0 ? "+" : ""}
                      {formatMXN(mv.amount)}
                    </Text>
                  </View>
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
