import { useState } from "react";
import { View, Text, Pressable, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import * as Clipboard from "expo-clipboard";
import { useAppStore } from "@/lib/store";
import { useDraftRemittance } from "@/components/app/draft-remittance";
import { SlideToConfirm } from "@/components/app/slide-to-confirm";
import { AnimatedCheck } from "@/components/app/animated-check";
import { formatMXNCents, formatFX } from "@shared/lib/format";

const FEE_USD = 0.99;

function Row({
  label,
  value,
  bold,
}: {
  label: string;
  value: string;
  bold?: boolean;
}) {
  return (
    <View className="flex-row justify-between items-baseline py-1">
      <Text className="font-body text-sm text-ink-muted">{label}</Text>
      <Text
        className={
          bold
            ? "font-heading-bold text-lg text-primary"
            : "font-body text-sm text-ink"
        }
      >
        {value}
      </Text>
    </View>
  );
}

export default function EnviarStep3() {
  const router = useRouter();
  const contacts = useAppStore((s) => s.contacts);
  const fxRate = useAppStore((s) => s.fxRate);
  const send = useAppStore((s) => s.sendRemittance);
  const { contactId, amount, currency, reset: resetDraft } =
    useDraftRemittance();

  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);

  const contact = contacts.find((c) => c.id === contactId);
  if (!contact) {
    router.replace("/enviar/step1");
    return null;
  }

  const amountMXN = currency === "MXN" ? amount : amount * fxRate;
  const feeMXN = FEE_USD * fxRate;
  const totalMXN = amountMXN + feeMXN;

  async function handleConfirm() {
    setSending(true);
    await new Promise((r) => setTimeout(r, 800));
    send({ contactId: contact!.id, amountMXN, feeMXN });
    setSending(false);
    setDone(true);
  }

  async function share() {
    await Clipboard.setStringAsync(
      `Envié ${formatMXNCents(amountMXN)} a ${contact!.name} con Cofre.`,
    );
  }

  function goHome() {
    resetDraft();
    router.replace("/(tabs)/inicio");
  }

  if (done) {
    return (
      <SafeAreaView className="flex-1 bg-bg items-center justify-center px-6">
        <AnimatedCheck />
        <Text className="mt-6 font-heading-bold text-2xl text-primary text-center">
          ¡Listo! Enviaste {formatMXNCents(amountMXN)}
        </Text>
        <Text className="mt-2 font-body text-sm text-ink-muted text-center">
          A {contact.name} en {contact.city}
        </Text>
        <View className="mt-8 w-full gap-2">
          <Pressable
            onPress={share}
            className="rounded-2xl border border-hairline py-3 active:bg-primary/5"
          >
            <Text className="text-center font-body-semi text-primary">
              Compartir comprobante
            </Text>
          </Pressable>
          <Pressable
            onPress={goHome}
            className="rounded-2xl bg-primary py-3 active:bg-primary-light"
          >
            <Text className="text-center font-body-semi text-white">
              Volver al inicio
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-bg">
      <View className="flex-1 px-5 pt-4 pb-6">
        <Pressable onPress={() => router.back()}>
          <Text className="font-body text-sm text-ink-muted">← Atrás</Text>
        </Pressable>
        <Text className="mt-4 font-heading-bold text-2xl text-primary">
          Confirma el envío
        </Text>

        <View className="mt-6 rounded-2xl bg-surface border border-hairline p-5">
          <Row label="A" value={`${contact.name} · ${contact.city}`} />
          <Row label="Envías" value={formatMXNCents(amountMXN)} />
          <Row label="FX" value={formatFX(fxRate)} />
          <Row label="Comisión" value={formatMXNCents(feeMXN)} />
          <View className="border-t border-hairline mt-2 pt-2">
            <Row label="Total" value={formatMXNCents(totalMXN)} bold />
          </View>
        </View>

        <View className="flex-1" />

        {sending ? (
          <View className="flex-row items-center justify-center py-6">
            <ActivityIndicator color="#D9A441" />
            <Text className="ml-3 font-body text-sm text-ink-muted">
              Enviando...
            </Text>
          </View>
        ) : (
          <SlideToConfirm onConfirm={handleConfirm} />
        )}
      </View>
    </SafeAreaView>
  );
}
