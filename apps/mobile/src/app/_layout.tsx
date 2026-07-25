import { PortalHost } from "@rn-primitives/portal";

import { router, Stack } from "expo-router";

import {  ThemeProvider, useTheme } from "@/lib/theme";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { Toaster } from "@/components/ui/sonner";
import { useAuthStore, useIsAuthenticated } from "@/lib/auth-store";
import { useEffect, useState } from "react";
import ThemeToggle from "@/components/ui/theme-toggle";
import { SafeAreaView } from "react-native-safe-area-context";
import { QueryProvider } from "@/lib/query-provider";
import { storage } from "@/lib/storage";

function Layout() {
  const { theme } = useTheme();
  const authenticated = useIsAuthenticated();
   const hydrated = useAuthStore((state) => state.hydrated);
const [hasOnboarded] = useState<boolean>(() => Boolean(storage.getBoolean("hasOnboarded")));
console.log("hydrated", hydrated, "authenticated", authenticated, "hasOnboarded", hasOnboarded,storage.getBoolean("hasOnboarded"));
 useEffect(() => {
  // if (!hydrated) return;
  //   if (!authenticated) {
  //     router.replace("/(auth)/sign-in");
  //   } else if (!hasOnboarded) {
  //     router.replace("/(onboarding)/(society)");
  //   } else {
  //     router.replace("/(admin)/(tabs)");
  //   }
  router.replace("/(guard)/(tabs)")
  }, [authenticated, hasOnboarded,hydrated]);

  return (
    <>
      <StatusBar style={theme === "dark" ? "light" : "dark"} />
      {/* <SafeAreaView>
              <ThemeToggle />
      </SafeAreaView> */}
    <Stack
      screenOptions={{
        headerShown: false,
      }}
      >
           <Stack.Screen name="(guard)" />
       <Stack.Protected guard={!authenticated}>
          <Stack.Screen name="(auth)" />
        </Stack.Protected>
        <Stack.Protected guard={authenticated && !hasOnboarded}>
          <Stack.Screen name="(onboarding)" />
        </Stack.Protected>
        <Stack.Protected guard={authenticated && hasOnboarded}>
          <Stack.Screen name="(admin)" />
        </Stack.Protected>
      </Stack>
            <Toaster />
      </>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider persist>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <QueryProvider>
      <Layout />
      <PortalHost />
        </QueryProvider>
      </GestureHandlerRootView>
    </ThemeProvider>
  );
}
