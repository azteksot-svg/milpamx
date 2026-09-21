import { forwardRef, useCallback, useMemo } from "react";
import { View, Text, Pressable } from "react-native";
import {
  BottomSheetBackdrop,
  BottomSheetModal,
  type BottomSheetBackdropProps,
} from "@gorhom/bottom-sheet";
import { estimateCetesGrowth, CETES_ANNUAL_RATE, type CetesTenor } from "@shared/lib/cetes";
import { formatMXN } from "@shared/lib/format";

type Props = {
  amount: number;
  onSelect: (tenor: CetesTenor) => void;
  current: CetesTenor;
};

const OPTIONS: CetesTenor[] = [28, 91, 182, 364];

export const TenorSheet = forwardRef<BottomSheetModal, Props>(
  ({ amount, onSelect, current }, ref) => {
    const snapPoints = useMemo(() => ["40%"], []);

    const renderBackdrop = useCallback(
      (props: BottomSheetBackdropProps) => (
        <BottomSheetBackdrop
          {...props}
          appearsOnIndex={0}
          disappearsOnIndex={-1}
          opacity={0.5}
        />
      ),
      [],
    );

    return (
      <BottomSheetModal
        ref={ref}
        snapPoints={snapPoints}
        backdropComponent={renderBackdrop}
        backgroundStyle={{ backgroundColor: "#FFFFFF" }}
        handleIndicatorStyle={{ backgroundColor: "#ECE7DE" }}
      >
        <View className="px-5 pt-2 pb-6">
          <Text className="font-heading-bold text-xl text-primary">
            Elige el plazo
          </Text>
          <Text className="mt-1 font-body text-sm text-ink-muted">
            Puedes retirar antes; los intereses se calculan por día.
          </Text>
          <View className="mt-4 gap-2">
            {OPTIONS.map((t) => {
              const { gain } = estimateCetesGrowth(amount, t, CETES_ANNUAL_RATE);
              const active = t === current;
              return (
                <Pressable
                  key={t}
                  onPress={() => onSelect(t)}
                  className={`rounded-2xl border p-4 flex-row items-center justify-between ${
                    active
                      ? "border-primary bg-primary/5"
                      : "border-hairline bg-white"
                  }`}
                >
                  <View>
                    <Text className="font-heading-bold text-lg text-primary">
                      {t} días
                    </Text>
                    <Text className="font-body text-xs text-ink-muted">
                      Vencimiento en {t} días
                    </Text>
                  </View>
                  <Text className="font-body-semi text-sm text-success">
                    +{formatMXN(gain)}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </BottomSheetModal>
    );
  },
);
TenorSheet.displayName = "TenorSheet";
