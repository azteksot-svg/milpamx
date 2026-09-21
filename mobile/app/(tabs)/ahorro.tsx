import { ScrollView, View, Text, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Link } from "expo-router";
import { useAppStore } from "@/lib/store";
import { formatMXN } from "@shared/lib/format";

export default function Ahorro() {
  const positions = useAppStore((s) => s.cetesPositions);
  const totalPrincipal = positions.reduce((a, p) => a + p.principal, 0);
  const totalYield = positions.reduce((a, p) => a + p.estimatedYield, 0);

  return (
    <SafeAreaView className="flex-1 bg-bg">
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        <View className="px-5 pt-6">
          <Text className="font-body-semi text-sm text-accent uppercase tracking-wider">
            Ahorro
          </Text>
          <Text className="mt-1 font-heading-bold text-3xl text-primary">
            Tu dinero, trabajando.
          </Text>

          <View className="mt-6 rounded-3xl bg-primary p-5">
            <Text className="font-body text-xs text-white/60 uppercase tracking-wider">
              Total en CETES
            </Text>
            <Text className="mt-1 font-heading-bold text-3xl text-white">
              {formatMXN(totalPrincipal)}
            </Text>
            <Text className="mt-1 font-body text-xs text-accent">
              + {formatMXN(totalYield)} rendimiento estimado
            </Text>
          </View>

          <Link href="/ahorro/comprar" asChild>
            <Pressable className="mt-6 rounded-2xl bg-accent py-4 active:opacity-90">
              <Text className="text-center font-body-semi text-primary">
                Comprar CETES
              </Text>
            </Pressable>
          </Link>

          {positions.length > 0 && (
            <View className="mt-8">
              <Text className="font-body-semi text-xs text-ink-muted uppercase tracking-wider">
                Tus posiciones
              </Text>
              <View className="mt-3 gap-2">
                {positions.map((p) => (
                  <View
                    key={p.id}
                    className="rounded-2xl bg-surface border border-hairline p-4"
                  >
                    <View className="flex-row justify-between items-baseline">
                      <Text className="font-body-medium text-primary">
                        CETES {p.tenor} días
                      </Text>
                      <Text className="font-body-semi text-primary">
                        {formatMXN(p.principal)}
                      </Text>
                    </View>
                    <View className="flex-row justify-between items-baseline mt-1">
                      <Text className="font-body text-xs text-ink-muted">
                        Vence:{" "}
                        {new Date(p.maturityAt).toLocaleDateString("es-MX", {
                          day: "numeric",
                          month: "short",
                        })}
                      </Text>
                      <Text className="font-body text-xs text-success">
                        + {formatMXN(p.estimatedYield)}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          )}

          <Text className="mt-8 font-body text-[10px] text-ink-muted">
            Invertir conlleva riesgos, incluyendo la posible pérdida del capital.
            Rendimientos pasados no garantizan resultados futuros. Tasa
            referencial 10.4% anual.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
