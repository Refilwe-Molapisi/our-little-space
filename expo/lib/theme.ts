import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// Hex mirror of the RGB channels in global.css — change a token in both places.
export const palette = {
  light: {
    background: "#fff9f8",
    foreground: "#403740",
    card: "#ffffff",
    cardForeground: "#403740",
    primary: "#c58ba2",
    primaryForeground: "#403740",
    secondary: "#f4e4ea",
    secondaryForeground: "#403740",
    muted: "#faf4ec",
    mutedForeground: "#6f626b",
    destructive: "#b44150",
    destructiveForeground: "#ffffff",
    border: "#f0e7e8",
    input: "#f4e4ea",
  },
  dark: {
    background: "#1f191e",
    foreground: "#f8f0f4",
    card: "#2b2229",
    cardForeground: "#f8f0f4",
    primary: "#e0aec2",
    primaryForeground: "#33232c",
    secondary: "#372932",
    secondaryForeground: "#f8f0f4",
    muted: "#372b33",
    mutedForeground: "#c5b2bd",
    destructive: "#ff828c",
    destructiveForeground: "#26181d",
    border: "#463741",
    input: "#3b2c35",
  },
} as const;

export type ColorScheme = keyof typeof palette;
export type ThemeColors = (typeof palette)[ColorScheme];

// NativeWind's store is what `dark:` utilities read, so hook colors and utilities cannot disagree.
export function useAppColorScheme(): ColorScheme {
  return useColorScheme().colorScheme === "dark" ? "dark" : "light";
}

export function useThemeColors(): ThemeColors {
  return palette[useAppColorScheme()];
}

/**
 * A color with a light and a dark value, for style props on every platform (`DynamicColorIOS` throws on Android).
 *
 * iOS swaps it natively when the appearance changes. Android and web return the value for the scheme at the time
 * of the call, so call it while rendering a component that re-renders on a scheme change (one using `useThemeColors`).
 */
export function dynamicColor(light: string, dark: string): ColorValue {
  if (Platform.OS === "ios") return DynamicColorIOS({ light, dark });
  return colorScheme.get() === "dark" ? dark : light;
}

function navigationTheme(scheme: ColorScheme, base: Theme): Theme {
  const colors = palette[scheme];
  return {
    ...base,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.foreground,
      border: colors.border,
      notification: colors.destructive,
    },
  };
}

export const navigationThemes: Record<ColorScheme, Theme> = {
  light: navigationTheme("light", DefaultTheme),
  dark: navigationTheme("dark", DarkTheme),
};
