import { useMemo } from "react";
import { ScrollView, View, Text, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, Link } from "expo-router";
import { useAppStore } from "@/lib/store";
import { tap } from "@/lib/haptics";
import { formatMXN, formatMXNCents } from "@shared/lib/format";

type QuickAction = {
  label: string;
  icon: string;
  href?: string;
  onPress?: () => void;
  tint: string;
  fg: string;
};

function movementIcon(type: string) {
  if (type === "remittance_received") return "↙";
  if (type === "remittance_sent") return "↗";
  if (type === "cetes_buy") return "◈";
  return "＋";
}

export default function Inicio() {
  const router = useRouter();
  const user = useAppStore((s) => s.user);
  const balance = useAppStore((s) => s.balance);
  const allMovements = useAppStore((s) => s.movements);
  const lastReceivedAt = useAppStore((s) => s.lastReceivedAt);
  const receive = useAppStore((s) => s.receiveRemittance);

  const movements = useMemo(() => allMovements.slice(0, 5), [allMovements]);

  const canSimulate =
    !lastReceivedAt || Date.now() - lastReceivedAt > 30 * 60 * 1000;

  function handleSimulate() {
    if (!canSimulate) return;
    tap();
    receive();
    setTimeout(() => router.push("/recibir"), 400);
  }

  const actions: QuickAction[] = [
    {
      label: "Enviar",
      icon: "↗",
      href: "/enviar/step1",
      tint: "bg-action-soft",
      fg: "text-action",
    },
    {
      label: "Recibir",
      icon: "↙",
      onPress: handleSimulate,
      tint: "bg-action-soft",
      fg: "text-action",
    },
    {
      label: "Ahorrar",
      icon: "◈",
      href: "/(tabs)/ahorro",
      tint: "bg-accent-soft",
      fg: "text-accent",
    },
    {
      label: "Invertir",
      icon: "▲",
      href: "/(tabs)/invertir",
      tint: "bg-accent-soft",
      fg: "text-accent",
    },
  ];

  return (
    <SafeAreaView className="flex-1 bg-bg">
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        <View className="px-5 pt-6">
          <View className="flex-row items-center justify-between">
            <View>
              <Text className="font-body text-sm text-ink-muted">
                Hola, {user.name.split(" ")[0]} 👋
              </Text>
              <Text className="font-body text-xs text-ink-muted mt-0.5">
                {user.city}
              </Text>
            </View>
            <Link href="/(tabs)/tu" asChild>
              <Pressable className="w-10 h-10 rounded-full bg-primary/10 items-center justify-center">
                <Text className="font-heading-bold text-sm text-primary">
                  {user.initials}
                </Text>
              </Pressable>
            </Link>
          </View>

          <View className="mt-6 rounded-3xl bg-primary p-5">
            <Text className="font-body text-xs text-white/60 uppercase tracking-wider">
              Saldo total
            </Text>
            <Text className="mt-1 font-heading-bold text-3xl text-white">
              {formatMXNCents(balance.mxn)}
            </Text>
            <Text className="text-xs text-white/50 mt-1 font-body">MXN</Text>
          </View>

          <View className="mt-6 flex-row justify-between">
            {actions.map((a) => {
              const content = (
                <>
                  <View
                    className={`w-14 h-14 rounded-2xl ${a.tint} items-center justify-center`}
                  >
                    <Text className={`font-heading-bold text-xl ${a.fg}`}>
                      {a.icon}
                    </Text>
                  </View>
                  <Text className="mt-2 text-xs text-ink font-body">
                    {a.label}
                  </Text>
                </>
              );
              if (a.href) {
                return (
                  <Link key={a.label} href={a.href as never} asChild>
                    <Pressable
                      className="items-center flex-1"
                      onPress={() => tap()}
                    >
                      {content}
                    </Pressable>
                  </Link>
                );
              }
              return (
                <Pressable
                  key={a.label}
                  onPress={a.onPress}
                  className="items-center flex-1"
                >
                  {content}
                </Pressable>
              );
            })}
          </View>

          {canSimulate && (
            <Pressable
              onPress={handleSimulate}
              className="mt-6 rounded-2xl bg-accent-soft border border-accent/30 py-3"
            >
              <Text className="text-center font-body-medium text-sm text-primary">
                🎬 Simular remesa recibida (demo)
              </Text>
            </Pressable>
          )}

          <View className="mt-8">
            <Text className="font-body-semi text-xs text-ink-muted uppercase tracking-wider">
              Movimientos recientes
            </Text>
            <View className="mt-3">
              {movements.map((mv) => (
                <View
                  key={mv.id}
                  className="flex-row items-center justify-between py-2"
                >
                  <View className="flex-row items-center gap-3">
                    <View
                      className={`w-10 h-10 rounded-xl items-center justify-center ${
                        mv.amount >= 0
                          ? "bg-success/10"
                          : "bg-primary/10"
                      }`}
                    >
                      <Text
                        className={`text-lg ${
                          mv.amount >= 0 ? "text-success" : "text-primary"
                        }`}
                      >
                        {movementIcon(mv.type)}
                      </Text>
                    </View>
                    <View>
                      <Text className="font-body-medium text-sm text-ink">
                        {mv.counterparty}
                      </Text>
                      <Text className="font-body text-xs text-ink-muted">
                        {new Date(mv.timestamp).toLocaleDateString("es-MX", {
                          day: "numeric",
                          month: "short",
                        })}
                      </Text>
                    </View>
                  </View>
                  <Text
                    className={`font-body-semi text-sm ${
                      mv.amount >= 0 ? "text-success" : "text-ink"
                    }`}
                  >
                    {mv.amount >= 0 ? "+" : ""}
                    {formatMXN(mv.amount)}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
