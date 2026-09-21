import { View, Text, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useAppStore } from "@/lib/store";
import { useDraftRemittance } from "@/components/app/draft-remittance";
import { formatMXN, formatMXNCents, formatUSD, formatFX } from "@shared/lib/format";

const FEE_USD = 0.99;

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "0", "⌫"];

export default function EnviarStep2() {
  const router = useRouter();
  const contacts = useAppStore((s) => s.contacts);
  const balance = useAppStore((s) => s.balance);
  const fxRate = useAppStore((s) => s.fxRate);
  const { contactId, amount, setAmount, currency, setCurrency } =
    useDraftRemittance();

  const contact = contacts.find((c) => c.id === contactId);
  if (!contact) {
    router.replace("/enviar/step1");
    return null;
  }

  const amountMXN = currency === "MXN" ? amount : amount * fxRate;
  const feeMXN = FEE_USD * fxRate;
  const totalMXN = amountMXN + feeMXN;
  const canContinue = amountMXN > 0 && totalMXN <= balance.mxn;

  function onKey(k: string) {
    if (k === "⌫") setAmount((v) => Math.floor(v / 10));
    else if (k === ".") return;
    else setAmount((v) => v * 10 + Number(k));
  }

  return (
    <SafeAreaView className="flex-1 bg-bg">
      <View className="flex-1 px-5 pt-4 pb-4">
        <View className="flex-row items-center justify-between">
          <Pressable onPress={() => router.back()}>
            <Text className="font-body text-sm text-ink-muted">← Atrás</Text>
          </Pressable>
          <Text className="font-body text-xs text-ink-muted">
            Enviar a {contact.name}
          </Text>
        </View>

        <View className="flex-1 items-center justify-center">
          <View className="flex-row gap-1 rounded-full bg-primary/10 p-1">
            {(["MXN", "USD"] as const).map((c) => (
              <Pressable
                key={c}
                onPress={() => setCurrency(c)}
                className={`px-4 py-1.5 rounded-full ${
                  currency === c ? "bg-primary" : ""
                }`}
              >
                <Text
                  className={`font-body-semi text-xs ${
                    currency === c ? "text-white" : "text-primary"
                  }`}
                >
                  {c}
                </Text>
              </Pressable>
            ))}
          </View>
          <Text className="mt-6 font-heading-bold text-5xl text-primary">
            {currency === "MXN" ? formatMXN(amount) : formatUSD(amount)}
          </Text>
          <Text className="mt-1 font-body text-sm text-ink-muted">
            {currency === "MXN"
              ? `≈ ${formatUSD(amount / fxRate)}`
              : `≈ ${formatMXN(amount * fxRate)}`}
          </Text>
          <Text className="mt-1 font-body text-xs text-ink-muted">
            FX {formatFX(fxRate)}
          </Text>
        </View>

        <View className="flex-row flex-wrap justify-between mb-3">
          {KEYS.map((k) => (
            <Pressable
              key={k}
              onPress={() => onKey(k)}
              className="w-[32%] rounded-2xl bg-surface border border-hairline py-3 items-center mb-2 active:bg-primary/5"
            >
              <Text className="font-heading-bold text-lg text-primary">{k}</Text>
            </Pressable>
          ))}
        </View>

        <View className="flex-row justify-between mb-2">
          <Text className="font-body text-xs text-ink-muted">
            Comisión: {formatMXNCents(feeMXN)}
          </Text>
          <Text className="font-body text-xs text-ink-muted">
            Total: {formatMXNCents(totalMXN)}
          </Text>
        </View>
        <Pressable
          disabled={!canContinue}
          onPress={() => router.push("/enviar/step3")}
          className={`rounded-2xl py-4 ${
            canContinue ? "bg-primary active:bg-primary-light" : "bg-primary/30"
          }`}
        >
          <Text className="text-center font-body-semi text-white">Continuar</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
