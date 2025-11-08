import { designTokens } from "../../../Roblox-codes-2/src/design-system/tokens";

type RGB = { r: number; g: number; b: number };

const tokens = designTokens;
const darkPalette = tokens.colors.dark;

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

const hexToRgb = (hex: string): RGB => {
  const value = hex.replace("#", "");
  const normalized = value.length === 3
    ? value.split("").map((char) => char + char).join("")
    : value;
  const bigint = parseInt(normalized, 16);
  return {
    r: (bigint >> 16) & 255,
    g: (bigint >> 8) & 255,
    b: bigint & 255
  };
};

const rgbToHex = ({ r, g, b }: RGB) =>
  `#${[r, g, b]
    .map((channel) => clamp(channel, 0, 255).toString(16).padStart(2, "0"))
    .join("")}`.toLowerCase();

const mixHex = (hex: string, mixWith: string, amount: number): string => {
  const from = hexToRgb(hex);
  const to = hexToRgb(mixWith);
  const mixChannel = (channelFrom: number, channelTo: number) =>
    Math.round(channelFrom + (channelTo - channelFrom) * amount);

  return rgbToHex({
    r: mixChannel(from.r, to.r),
    g: mixChannel(from.g, to.g),
    b: mixChannel(from.b, to.b)
  });
};

const lighten = (hex: string, amount: number) => mixHex(hex, "#ffffff", amount);

const hexToRgba = (hex: string, alpha: number) => {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r},${g},${b},${clamp(alpha, 0, 1)})`;
};

const backgroundSoft = lighten(darkPalette.background, 0.08);
const surfaceContrast = lighten(darkPalette.surfaceMuted, 0.1);
const accentSecondary = lighten(darkPalette.accent, 0.2);

export const colors = {
  background: darkPalette.background,
  backgroundSoft,
  surface: darkPalette.surface,
  surfaceMuted: darkPalette.surfaceMuted,
  surfaceContrast,
  border: hexToRgba(darkPalette.border, 0.65),
  borderStrong: hexToRgba(darkPalette.border, 0.85),
  accent: darkPalette.accent,
  accentDark: darkPalette.accentDark,
  accentSecondary,
  accentSoft: hexToRgba(darkPalette.accent, 0.14),
  textPrimary: darkPalette.foreground,
  textSecondary: hexToRgba(darkPalette.foreground, 0.8),
  textMuted: hexToRgba(darkPalette.muted, 0.78),
  success: "#34d399",
  warning: "#facc15",
  danger: "#f87171"
};

export const spacing = {
  xxs: tokens.spacing.xxs,
  xs: tokens.spacing.xs,
  sm: tokens.spacing.sm,
  md: tokens.spacing.md,
  lg: tokens.spacing.lg,
  xl: tokens.spacing.xl,
  "2xl": tokens.spacing["2xl"]
};

export const radii = {
  sm: tokens.radii.sm,
  md: tokens.radii.md,
  lg: tokens.radii.lg,
  xl: tokens.radii.lg + 8
};

export const shadows = {
  soft: tokens.shadows.dark.soft
};

export const typography = {
  fontFamily: tokens.typography.fontFamily,
  baseSize: tokens.typography.baseFontSize
};
