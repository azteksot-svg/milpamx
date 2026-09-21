import { ScrollView, View, Text, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Link, useRouter } from "expo-router";
import { useAppStore } from "@/lib/store";
import { useDraftRemittance } from "@/components/app/draft-remittance";
import type { Contact } from "@shared/lib/seed";

function ContactRow({
  contact,
  onPress,
}: {
  contact: Contact;
  onPress: () => void;
}) {
  const tintBg =
    contact.tint === "action"
      ? "bg-action-soft"
      : contact.tint === "accent"
      ? "bg-accent-soft"
      : "bg-primary/10";
  const tintFg =
    contact.tint === "action"
      ? "text-action"
      : contact.tint === "accent"
      ? "text-accent"
      : "text-primary";
  return (
    <Pressable
      onPress={onPress}
      className="w-full flex-row items-center gap-3 rounded-2xl bg-surface border border-hairline p-3 active:border-primary/30"
    >
      <View className={`w-11 h-11 rounded-full ${tintBg} items-center justify-center`}>
        <Text className={`font-heading-bold ${tintFg}`}>{contact.initials}</Text>
      </View>
      <View>
        <Text className="font-body-medium text-sm text-primary">
          {contact.name}
        </Text>
        <Text className="font-body text-xs text-ink-muted">{contact.city}</Text>
      </View>
    </Pressable>
  );
}

export default function EnviarStep1() {
  const router = useRouter();
  const contacts = useAppStore((s) => s.contacts);
  const { setContactId } = useDraftRemittance();

  function pick(id: string) {
    setContactId(id);
    router.push("/enviar/step2");
  }

  return (
    <SafeAreaView className="flex-1 bg-bg">
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <Link href="/(tabs)/inicio" asChild>
          <Pressable>
            <Text className="font-body text-sm text-ink-muted">← Volver</Text>
          </Pressable>
        </Link>
        <Text className="mt-4 font-heading-bold text-2xl text-primary">
          ¿A quién le envías?
        </Text>
        <View className="mt-6 gap-3">
          {contacts.map((c) => (
            <ContactRow key={c.id} contact={c} onPress={() => pick(c.id)} />
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
