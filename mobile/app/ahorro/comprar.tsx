import { useMemo, useRef, useState, useEffect } from "react";
import { View, Text, Pressable } from "react-native";
import Slider from "@react-native-community/slider";
import { SafeAreaView } from "react-native-safe-area-context";
import { Link, useLocalSearchParams, useRouter } from "expo-router";
import type { BottomSheetModal } from "@gorhom/bottom-sheet";
import { useAppStore } from "@/lib/store";
import { formatMXN } from "@shared/lib/format";
import { estimateCetesGrowth, CETES_ANNUAL_RATE, type CetesTenor } from "@shared/lib/cetes";
import { TenorSheet } from "@/components/app/tenor-sheet";

export default function Comprar() {
  const router = useRouter();
  const params = useLocalSearchParams<{ monto?: string; origen?: string }>();
  const buy = useAppStore((s) => s.buyCetes);

  const initialAmount = Number(params.monto) || 1000;
  const [amount, setAmount] = useState(initialAmount);
  const [tenor, setTenor] = useState<CetesTenor>(91);
  const sheetRef = useRef<BottomSheetModal>(null);

  useEffect(() => {
    setAmount(Number(params.monto) || 1000);
  }, [params.monto]);

  const { future, gain } = useMemo(
    () => estimateCetesGrowth(amount, tenor, CETES_ANNUAL_RATE),
    [amount, tenor],
  );

  function handleBuy() {
    const pos = buy(amount, tenor);
    router.replace(`/ahorro/confirmacion?id=${pos.id}` as never);
  }

  function openSheet() {
    sheetRef.current?.present();
  }

  function handleTenorSelect(t: CetesTenor) {
    setTenor(t);
    sheetRef.current?.dismiss();
  }

  return (
    <SafeAreaView className="flex-1 bg-bg">
      <View className="flex-1 px-5 pt-6">
        <Link href="/(tabs)/ahorro" asChild>
          <Pressable>
            <Text className="font-body text-sm text-ink-muted">← Atrás</Text>
          </Pressable>
        </Link>
        <Text className="mt-4 font-heading-bold text-2xl text-primary">
          Comprar CETES
        </Text>
        <Text className="mt-1 font-body text-sm text-ink-muted">
          Elige monto y plazo. Puedes retirar tu dinero cuando lo necesites.
        </Text>

        <View className="mt-6 rounded-3xl bg-surface border border-hairline p-5">
          <Text className="font-body-medium text-sm text-ink">
            Monto a apartar
          </Text>
          <Text className="mt-2 font-heading-bold text-3xl text-primary">
            {formatMXN(amount)}
          </Text>
          <Slider
            style={{ marginTop: 12, width: "100%", height: 40 }}
            minimumValue={100}
            maximumValue={100000}
            step={100}
            value={amount}
            onValueChange={setAmount}
            minimumTrackTintColor="#D9A441"
            maximumTrackTintColor="#ECE7DE"
            thumbTintColor="#D9A441"
          />
          <View className="flex-row justify-between">
            <Text className="font-body text-xs text-ink-muted">$100</Text>
            <Text className="font-body text-xs text-ink-muted">$100,000</Text>
          </View>

          <Text className="mt-6 font-body-medium text-sm text-ink">Plazo</Text>
          <Pressable
            onPress={openSheet}
            className="mt-2 rounded-2xl border border-hairline bg-white py-3 px-4 flex-row justify-between items-center"
          >
            <Text className="font-body-semi text-primary">{tenor} días</Text>
            <Text className="font-body text-ink-muted">▾</Text>
          </Pressable>

          <View className="mt-6 rounded-2xl bg-accent-soft p-5">
            <Text className="font-body-semi text-xs text-primary uppercase tracking-wider">
              Al terminar el plazo tendrías
            </Text>
            <Text className="mt-1 font-heading-bold text-4xl text-primary">
              {formatMXN(future)}
            </Text>
            <Text className="mt-1 font-body-medium text-sm text-success">
              +{formatMXN(gain)} de rendimiento
            </Text>
          </View>

          <Pressable
            onPress={handleBuy}
            className="mt-6 rounded-2xl bg-primary py-3 active:bg-primary-light"
          >
            <Text className="text-center font-body-semi text-white">
              Comprar CETES
            </Text>
          </Pressable>
        </View>

        <Text className="mt-6 font-body text-[10px] text-ink-muted">
          Invertir conlleva riesgos, incluyendo la posible pérdida del capital.
          Rendimientos pasados no garantizan resultados futuros.
        </Text>
      </View>

      <TenorSheet
        ref={sheetRef}
        amount={amount}
        current={tenor}
        onSelect={handleTenorSelect}
      />
    </SafeAreaView>
  );
}
