import "react-native-gesture-handler";
import { useEffect } from "react";
import { AppState, Platform, StatusBar } from "react-native";
import { Stack } from "expo-router";
import { QueryClient, QueryClientProvider, focusManager } from "@tanstack/react-query";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { colors } from "../src/styles/theme";

const queryClient = new QueryClient();

function useAppStateFocusSync() {
  useEffect(() => {
    const onAppStateChange = (status: string) => {
      if (Platform.OS !== "web") {
        focusManager.setFocused(status === "active");
      }
    };

    const subscription = AppState.addEventListener("change", onAppStateChange);
    return () => subscription.remove();
  }, []);
}

export default function RootLayout() {
  useAppStateFocusSync();

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <StatusBar barStyle="light-content" backgroundColor={colors.background} />
          <Stack
            screenOptions={{
              headerShown: false,
              animation: "fade"
            }}
          />
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
