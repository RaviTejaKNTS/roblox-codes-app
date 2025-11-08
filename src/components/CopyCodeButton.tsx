import { memo, useCallback, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import { Feather } from "@expo/vector-icons";
import { colors, radii, spacing } from "../styles/theme";

type CopyCodeButtonProps = {
  value: string;
  tone?: "accent" | "surface";
};

export const CopyCodeButton = memo(({ value, tone = "surface" }: CopyCodeButtonProps) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    if (!value) return;
    await Clipboard.setStringAsync(value);
    setCopied(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    setTimeout(() => setCopied(false), 2000);
  }, [value]);

  const backgroundStyle =
    tone === "accent"
      ? styles.accentBackground
      : styles.surfaceBackground;

  return (
    <Pressable onPress={handleCopy} style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}>
      <View style={[styles.pill, backgroundStyle]}>
        <Feather name={copied ? "check" : "copy"} size={14} color={colors.textPrimary} />
        <Text style={styles.label}>{copied ? "Copied" : "Copy"}</Text>
      </View>
    </Pressable>
  );
});

CopyCodeButton.displayName = "CopyCodeButton";

const styles = StyleSheet.create({
  button: {
    borderRadius: radii.sm
  },
  buttonPressed: {
    opacity: 0.85
  },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs + 2,
    borderRadius: radii.sm
  },
  accentBackground: {
    backgroundColor: colors.accent
  },
  surfaceBackground: {
    backgroundColor: colors.accentSoft
  },
  label: {
    color: colors.textPrimary,
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 0.4,
    textTransform: "uppercase"
  }
});
