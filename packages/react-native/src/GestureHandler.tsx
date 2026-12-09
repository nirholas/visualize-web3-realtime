// ============================================================================
// GestureHandler — Touch gesture management for mobile
//
// Wraps the visualization with pinch-to-zoom, drag-to-pan, and tap-to-select
// using react-native-gesture-handler and react-native-reanimated.
// ============================================================================

import { useMemo, type ComponentType, type ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { runOnJS, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { loadHaptics } from './optional-modules';

// Resolved once: the module either is installed or is not.
const Haptics = loadHaptics();

// Reanimated 3's Animated.View props recurse past TypeScript's instantiation
// limit against current react-native types; this narrower type is all we pass.
const AnimatedView = Animated.View as unknown as ComponentType<{
  style: StyleProp<ViewStyle | ReturnType<typeof useAnimatedStyle>>;
  children: ReactNode;
}>;

interface GestureHandlerProps {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  hapticsEnabled?: boolean;
  /** Tap position in the content's own (untransformed) coordinates, in dp. */
  onTap?: (x: number, y: number) => void;
  onPanUpdate?: (dx: number, dy: number) => void;
  onZoomUpdate?: (scale: number) => void;
  minZoom?: number;
  maxZoom?: number;
}

export function GestureHandler({
  children,
  style,
  hapticsEnabled = false,
  onTap,
  onPanUpdate,
  onZoomUpdate,
  minZoom = 0.5,
  maxZoom = 4.0,
}: GestureHandlerProps) {
  // Gesture callbacks run as worklets on the UI thread, where React refs are
  // frozen copies, so everything they write must be a shared value.
  const scale = useSharedValue(1);
  const savedScale = useSharedValue(1);
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const savedTranslateX = useSharedValue(0);
  const savedTranslateY = useSharedValue(0);

  const gesture = useMemo(() => {
    // JS-thread callbacks, reached from worklets through runOnJS.
    const notifyZoom = (value: number) => onZoomUpdate?.(value);
    const notifyPan = (dx: number, dy: number) => onPanUpdate?.(dx, dy);

    const pinch = Gesture.Pinch()
      .onUpdate((event) => {
        const next = Math.min(maxZoom, Math.max(minZoom, savedScale.value * event.scale));
        scale.value = next;
        runOnJS(notifyZoom)(next);
      })
      .onEnd(() => {
        savedScale.value = scale.value;
      });

    const pan = Gesture.Pan()
      .minPointers(1)
      .onUpdate((event) => {
        translateX.value = savedTranslateX.value + event.translationX;
        translateY.value = savedTranslateY.value + event.translationY;
        runOnJS(notifyPan)(event.translationX, event.translationY);
      })
      .onEnd(() => {
        savedTranslateX.value = translateX.value;
        savedTranslateY.value = translateY.value;
      });

    // The tap handler only calls JS, so run it on the JS thread. Its x/y are
    // relative to the transformed content view, so they already undo pan and zoom.
    const tap = Gesture.Tap()
      .runOnJS(true)
      .onEnd((event) => {
        if (hapticsEnabled) Haptics?.impactAsync('light').catch(() => {});
        onTap?.(event.x, event.y);
      });

    return Gesture.Simultaneous(pinch, Gesture.Race(pan, tap));
  }, [
    hapticsEnabled,
    maxZoom,
    minZoom,
    onPanUpdate,
    onTap,
    onZoomUpdate,
    savedScale,
    savedTranslateX,
    savedTranslateY,
    scale,
    translateX,
    translateY,
  ]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: withSpring(scale.value, { damping: 20, stiffness: 200 }) },
    ],
  }));

  return (
    <View style={[styles.fill, style]}>
      <GestureDetector gesture={gesture}>
        <AnimatedView style={[styles.fill, animatedStyle]}>{children}</AnimatedView>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
});
