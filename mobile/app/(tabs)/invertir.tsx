import { ScrollView, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { PlaceholderScreen } from "@/components/app/placeholder-screen";

export default function Invertir() {
  return (
    <SafeAreaView className="flex-1 bg-bg">
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        <PlaceholderScreen
          title="Invertir · próximamente"
          icon="▲"
          description="Compra fracciones del S&P 500 y Bitcoin desde tu celular, sin comisiones ocultas."
          bullets={[
            "S&P 500 y ETFs en dólares desde $100",
            "Bitcoin al momento con precios claros",
            "Portafolio consolidado en un vistazo",
          ]}
          waitlistKey="invertir"
        />
        <Text className="px-5 pt-4 font-body text-[10px] text-ink-muted">
          Invertir conlleva riesgos, incluyendo la posible pérdida del capital.
          Rendimientos pasados no garantizan resultados futuros.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}
