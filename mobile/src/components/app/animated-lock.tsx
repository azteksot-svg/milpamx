import { useEffect } from "react";
import Animated, {
  useSharedValue,
  useAnimatedProps,
  withTiming,
  withDelay,
  Easing,
} from "react-native-reanimated";
import Svg, { Rect, Circle, Path } from "react-native-svg";

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedPath = Animated.createAnimatedComponent(Path);

export function AnimatedLock({ size = 88 }: { size?: number }) {
  const shackleProgress = useSharedValue(0);
  const circleScale = useSharedValue(0);

  useEffect(() => {
    shackleProgress.value = withTiming(1, {
      duration: 700,
      easing: Easing.bezier(0.22, 1, 0.36, 1),
    });
    circleScale.value = withDelay(
      500,
      withTiming(1, { duration: 400, easing: Easing.bezier(0.22, 1, 0.36, 1) }),
    );
  }, [shackleProgress, circleScale]);

  const shackleLength = 60;
  const shackleProps = useAnimatedProps(() => ({
    strokeDasharray: [shackleLength, shackleLength],
    strokeDashoffset: shackleLength * (1 - shackleProgress.value),
  }));

  const circleProps = useAnimatedProps(() => ({
    r: 3 * circleScale.value,
  }));

  return (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      <Rect x={2} y={8} width={28} height={20} rx={4} fill="#D9A441" />
      <AnimatedCircle
        cx={16}
        cy={20}
        fill="#1B2A4A"
        animatedProps={circleProps}
      />
      <AnimatedPath
        d="M10 8V6a6 6 0 0 1 12 0v2"
        stroke="#1B2A4A"
        strokeWidth={2.5}
        strokeLinecap="round"
        fill="none"
        animatedProps={shackleProps}
      />
    </Svg>
  );
}
