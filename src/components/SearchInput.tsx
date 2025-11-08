import { memo, useState } from "react";
import { Platform, StyleSheet, TextInput, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { colors, radii, spacing } from "../styles/theme";

type SearchInputProps = {
  value: string;
  placeholder?: string;
  onChangeText: (value: string) => void;
};

export const SearchInput = memo(({ value, onChangeText, placeholder }: SearchInputProps) => {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View style={[styles.container, isFocused && styles.containerFocused]}>
      <Feather name="search" size={18} color={colors.textMuted} style={styles.icon} />
      <TextInput
        value={value}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        onChangeText={onChangeText}
        style={styles.input}
        returnKeyType="search"
        clearButtonMode={Platform.OS === "ios" ? "while-editing" : "never"}
        autoCorrect={false}
        autoCapitalize="none"
        selectionColor={colors.accent}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        accessibilityLabel="Search Roblox games"
      />
    </View>
  );
});

SearchInput.displayName = "SearchInput";

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: radii.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: Platform.select({ ios: spacing.sm, default: spacing.sm + 2 })
  },
  containerFocused: {
    borderColor: colors.accent,
    shadowColor: colors.accent,
    shadowOpacity: 0.2,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6
  },
  icon: {
    marginRight: spacing.sm
  },
  input: {
    flex: 1,
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: "600",
    paddingVertical: 0
  }
});
