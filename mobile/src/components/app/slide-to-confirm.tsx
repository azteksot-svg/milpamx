import { useState } from "react";
import { View, Text } from "react-native";
import { GestureDetector, Gesture } from "react-native-gesture-handler";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  runOnJS,
  interpolate,
  Extrapolation,
} from "react-native-reanimated";
import { success } from "@/lib/haptics";

type Props = {
  onConfirm: () => void;
  label?: string;
  confirmedLabel?: string;
};

const KNOB_SIZE = 56;
const TRACK_PADDING = 4;

export function SlideToConfirm({
  onConfirm,
  label = "Desliza para confirmar",
  confirmedLabel = "¡Enviado!",
}: Props) {
  const [trackWidth, setTrackWidth] = useState(0);
  const [confirmed, setConfirmed] = useState(false);
  const translateX = useSharedValue(0);

  const maxX = Math.max(trackWidth - KNOB_SIZE - TRACK_PADDING * 2, 0);

  function handleConfirm() {
    setConfirmed(true);
    success();
    onConfirm();
  }

  const pan = Gesture.Pan()
    .enabled(!confirmed)
    .onUpdate((e) => {
      const next = Math.max(0, Math.min(maxX, e.translationX));
      translateX.value = next;
    })
    .onFinalize(() => {
      const cur = translateX.value;
      if (cur >= 40 && maxX > 0 && cur > maxX * 0.8) {
        runOnJS(handleConfirm)();
      } else {
        translateX.value = withSpring(0, { damping: 20, stiffness: 200 });
      }
    });

  const knobStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const bgStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      translateX.value,
      [0, Math.max(maxX, 1)],
      [0, 1],
      Extrapolation.CLAMP,
    ),
  }));

  return (
    <View
      onLayout={(e) => setTrackWidth(e.nativeEvent.layout.width)}
      className="relative h-16 rounded-full bg-primary/10 overflow-hidden"
    >
      <Animated.View
        pointerEvents="none"
        style={[bgStyle]}
        className="absolute inset-0 bg-accent"
      />
      <View
        pointerEvents="none"
        className="absolute inset-0 items-center justify-center"
      >
        <Text className="font-body-semi text-sm text-primary">
          {confirmed ? confirmedLabel : label}
        </Text>
      </View>
      <GestureDetector gesture={pan}>
        <Animated.View
          style={[
            knobStyle,
            {
              width: KNOB_SIZE,
              height: KNOB_SIZE,
              top: TRACK_PADDING,
              left: TRACK_PADDING,
            },
          ]}
          className="absolute rounded-full bg-primary items-center justify-center"
        >
          <Text className="text-white text-xl">→</Text>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}
