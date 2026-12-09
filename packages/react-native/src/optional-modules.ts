// ============================================================================
// Optional native modules
//
// expo-gl, react-native-webview, expo-haptics, expo-battery and AsyncStorage
// are optional: an app that does not install one loses that feature instead of
// failing to bundle. Each loader uses a literal require() because Metro only
// bundles modules it can resolve statically, and returns null when the module
// is missing. Keeping them in one place also gives tests a single seam.
// ============================================================================

import type { ComponentType, Ref } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

/** The GL context expo-gl hands to onContextCreate. */
export type ExpoGLContext = WebGLRenderingContext & { endFrameEXP?: () => void };

export type GLViewComponent = ComponentType<{
  style?: StyleProp<ViewStyle>;
  onContextCreate: (gl: ExpoGLContext) => void;
}>;

/** The subset of react-native-webview's imperative handle this package uses. */
export interface WebViewHandle {
  injectJavaScript: (script: string) => void;
}

export type WebViewComponent = ComponentType<{
  ref?: Ref<WebViewHandle>;
  style?: StyleProp<ViewStyle>;
  source: { html: string } | { uri: string };
  originWhitelist?: string[];
  javaScriptEnabled?: boolean;
  onMessage?: (event: { nativeEvent: { data: string } }) => void;
  onLoad?: () => void;
  injectedJavaScript?: string;
}>;

export interface HapticsModule {
  impactAsync: (style: string) => Promise<void>;
}

export interface BatteryModule {
  getBatteryLevelAsync: () => Promise<number>;
  addBatteryLevelListener: (cb: (state: { batteryLevel: number }) => void) => { remove: () => void };
}

/** Minimal AsyncStorage-like interface */
export interface StorageLike {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
}

export function loadGLView(): GLViewComponent | null {
  try {
    return require('expo-gl').GLView ?? null;
  } catch {
    return null;
  }
}

export function loadWebView(): WebViewComponent | null {
  try {
    return require('react-native-webview').default ?? null;
  } catch {
    return null;
  }
}

export function loadHaptics(): HapticsModule | null {
  try {
    return require('expo-haptics');
  } catch {
    return null;
  }
}

export function loadBattery(): BatteryModule | null {
  try {
    return require('expo-battery');
  } catch {
    return null;
  }
}

export function loadStorage(): StorageLike | null {
  // React Native removed the core AsyncStorage export, so reading it yields
  // undefined rather than throwing; only use it when it is really there.
  try {
    const core = require('react-native').AsyncStorage as StorageLike | undefined;
    if (core) return core;
  } catch {
    // fall through to the community package
  }
  try {
    return require('@react-native-async-storage/async-storage').default ?? null;
  } catch {
    return null;
  }
}
