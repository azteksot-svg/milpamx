import { useState } from "react";
import { View, Text, TextInput, Pressable } from "react-native";
import { useAppStore } from "@/lib/store";

type Props = {
  title: string;
  icon: string;
  description: string;
  bullets: string[];
  waitlistKey: "invertir" | "tu";
};

export function PlaceholderScreen({
  title,
  icon,
  description,
  bullets,
  waitlistKey,
}: Props) {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const addToWaitlist = useAppStore((s) => s.addToWaitlist);
  const currentEmail = useAppStore((s) => s.waitlist[waitlistKey]);

  function submit() {
    if (!email.includes("@")) return;
    addToWaitlist(waitlistKey, email);
    setSubmitted(true);
  }

  return (
    <View className="px-5 pt-10 pb-6">
      <View className="w-16 h-16 rounded-2xl bg-accent-soft items-center justify-center">
        <Text className="text-3xl">{icon}</Text>
      </View>
      <Text className="mt-6 font-heading-bold text-3xl text-primary">
        {title}
      </Text>
      <Text className="mt-2 font-body text-base text-ink-muted">
        {description}
      </Text>

      <View className="mt-6">
        {bullets.map((b) => (
          <View key={b} className="flex-row gap-2 mb-2">
            <Text className="font-body-semi text-accent">✓</Text>
            <Text className="font-body text-sm text-ink flex-1">{b}</Text>
          </View>
        ))}
      </View>

      {currentEmail || submitted ? (
        <View className="mt-8 rounded-2xl bg-success/10 border border-success/30 p-4">
          <Text className="font-body-medium text-sm text-success">
            ¡Listo! Te avisamos en {currentEmail ?? email}
          </Text>
        </View>
      ) : (
        <View className="mt-8">
          <Text className="font-body-medium text-sm text-ink mb-2">
            Avísame cuando esté listo
          </Text>
          <View className="flex-row gap-2">
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="tu@correo.com"
              placeholderTextColor="#6B6F76"
              autoCapitalize="none"
              keyboardType="email-address"
              className="flex-1 rounded-xl border border-hairline bg-surface px-3 py-3 font-body text-sm text-ink"
            />
            <Pressable
              onPress={submit}
              className="rounded-xl bg-primary px-4 py-3"
            >
              <Text className="font-body-semi text-white text-sm">Avísame</Text>
            </Pressable>
          </View>
        </View>
      )}
    </View>
  );
}
