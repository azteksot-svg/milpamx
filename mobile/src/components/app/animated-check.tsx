import { useEffect } from "react";
import Animated, {
  useSharedValue,
  useAnimatedProps,
  withTiming,
  withDelay,
  Easing,
} from "react-native-reanimated";
import Svg, { Circle, Path } from "react-native-svg";

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedPath = Animated.createAnimatedComponent(Path);

export function AnimatedCheck({ size = 88 }: { size?: number }) {
  const circleProgress = useSharedValue(0);
  const checkProgress = useSharedValue(0);

  useEffect(() => {
    circleProgress.value = withTiming(1, {
      duration: 600,
      easing: Easing.bezier(0.22, 1, 0.36, 1),
    });
    checkProgress.value = withDelay(
      400,
      withTiming(1, { duration: 500, easing: Easing.bezier(0.22, 1, 0.36, 1) }),
    );
  }, [circleProgress, checkProgress]);

  const circleLen = 251;
  const checkLen = 60;

  const circleProps = useAnimatedProps(() => ({
    strokeDasharray: [circleLen, circleLen],
    strokeDashoffset: circleLen * (1 - circleProgress.value),
  }));

  const checkProps = useAnimatedProps(() => ({
    strokeDasharray: [checkLen, checkLen],
    strokeDashoffset: checkLen * (1 - checkProgress.value),
  }));

  return (
    <Svg width={size} height={size} viewBox="0 0 88 88">
      <AnimatedCircle
        cx={44}
        cy={44}
        r={40}
        stroke="#1E9E6B"
        strokeWidth={4}
        fill="none"
        animatedProps={circleProps}
      />
      <AnimatedPath
        d="M28 46 L40 58 L62 34"
        stroke="#1E9E6B"
        strokeWidth={5}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
        animatedProps={checkProps}
      />
    </Svg>
  );
}
