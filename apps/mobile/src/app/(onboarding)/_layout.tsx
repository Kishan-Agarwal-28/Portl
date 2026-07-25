import { Stack } from "expo-router";

export default function Layout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    >
      {/* <Stack.Screen name="(features-list)"/> */}
      <Stack.Screen name="(society)" />
      </Stack>
  );
}