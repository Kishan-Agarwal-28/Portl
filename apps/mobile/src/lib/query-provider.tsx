import { focusManager, onlineManager, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import * as Network from "expo-network";
import { useEffect } from "react";
import { AppState, type AppStateStatus } from "react-native";

onlineManager.setEventListener((setOnline) => {
  const subscription = Network.addNetworkStateListener((state) => {
    setOnline(!!state.isConnected);
  });

  Network.getNetworkStateAsync().then((state) => {
    setOnline(!!state.isConnected);
  });

  return subscription.remove;
});

const queryClient = new QueryClient();

function onAppStateChange(status: AppStateStatus) {
    focusManager.setFocused(status === "active");
}

export function QueryProvider({ children }: { children: React.ReactNode }) {
    useEffect(() => {

        const subscription = AppState.addEventListener("change", onAppStateChange);

        return () => subscription.remove();
    }, []);


    return (
        <QueryClientProvider client={queryClient}>
        {children}
        </QueryClientProvider>
    )
}
