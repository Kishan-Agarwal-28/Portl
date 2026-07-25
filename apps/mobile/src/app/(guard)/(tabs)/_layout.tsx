import FontAwesome from "@expo/vector-icons/FontAwesome";
import { Tabs } from "expo-router";
import { THEME, useTheme } from "@/lib/theme";
import { Platform } from "react-native";

export default function TabLayout() {
    const { theme } = useTheme();
    const { colors } = THEME[theme];

    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarActiveTintColor: "#6d28d9",
                tabBarInactiveTintColor: colors.mutedForeground,
                tabBarStyle: {
                    backgroundColor: "transparent",

                    margin: 0,

                    borderTopRightRadius: THEME[theme].radius.md,

                    borderTopLeftRadius: THEME[theme].radius.md,

                    height: 72,
                    borderTopWidth: 1,
          borderTopColor: colors.border,
          paddingBottom: Platform.OS === 'ios' ? 28 : 12,
          paddingTop: 10,
          elevation: 0,
          shadowOpacity: 0,
                },
                tabBarLabelStyle: {
                    fontSize: 12,
                    fontWeight: "600",
                    marginTop: 4,
                },
            sceneStyle: {

          backgroundColor: "transparent",

        },
            }}
        >
            <Tabs.Screen
                name="index"
                options={{
                    title: "Home",
                    tabBarIcon: ({ color }) => <FontAwesome size={24} name="home" color={color} />,
                }}
            />

            <Tabs.Screen
                name="log"
                options={{
                    title: "Residents",
                    tabBarIcon: ({ color }) => <FontAwesome size={24} name="users" color={color} />,
                }}
            />

            <Tabs.Screen
                name="directory"
                options={{
                    title: "Billing",
                    tabBarIcon: ({ color }) => <FontAwesome size={24} name="credit-card" color={color} />,
                }}
            />
            <Tabs.Screen
                name="shift"
                options={{
                    title: "Community",
                    tabBarIcon: ({ color }) => <FontAwesome size={24} name="comments" color={color} />,
                }}
            />
        </Tabs>
    );
}
