import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import Typography from "@/components/ui/typography";
import View from "@/components/ui/view";
import { THEME, useTheme } from "@/lib/theme";
import { MaterialIcons } from "@expo/vector-icons";
import { router, Stack } from "expo-router";
import { TouchableOpacity } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function Layout() {
    const {theme}=useTheme();
    const insets = useSafeAreaInsets();
    return(
        <Stack>
            <Stack.Screen name="(tabs)" 
            options={{
                header:()=>(
                          <View style={{
                                  flexDirection: 'row',
                                  justifyContent: 'space-between',
                                  alignItems: 'center',
                                  marginBottom: THEME[theme].spacing.xl,
                                 paddingTop: insets.top + THEME[theme].spacing.md,
    paddingHorizontal: THEME[theme].spacing.md,
    paddingBottom: THEME[theme].spacing.md,
    borderBottomLeftRadius: THEME[theme].radius.md,
    borderBottomRightRadius: THEME[theme].radius.md,
    elevation: 8,
    shadowColor: "#9d9b9b",
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
                          }}>
        <View>
          <Typography variant="h2">Sunshine Apts</Typography>
          <Typography variant="muted">Admin dashboard</Typography>
        </View>
        
        {/* TODO: Navigate to profile */}
        <TouchableOpacity activeOpacity={0.8}>
          <Avatar name="Admin User" size={48}>
            <AvatarFallback style={{ backgroundColor: '#6d28d9' }}>
              <Typography variant="p" style={{ color: '#fff', fontWeight: '600' }}>R</Typography>
            </AvatarFallback>
          </Avatar>
        </TouchableOpacity>
      </View>
                )
            }}
            />
            <Stack.Screen name="create-bill"
            options={{
              presentation: "formSheet",
              sheetGrabberVisible: true,
              sheetCornerRadius: 16,
              headerShown: false,
            }}
            />
             <Stack.Screen name="create-invite"
            options={{
              presentation: "formSheet",
              sheetGrabberVisible: true,
              sheetCornerRadius: 16,
              headerShown: false,
            }}
            />
             <Stack.Screen name="create-community-actions"
            options={{
              presentation: "formSheet",
              sheetGrabberVisible: true,
              sheetCornerRadius: 16,
              headerShown: false,
            }}
            />
            <Stack.Screen name="recent-activity"
            options={{
                title: "Recent activity",
              header:()=>(
                          <View style={{
                                  flexDirection: 'row',
                                  gap: THEME[theme].spacing["2xl"],
                                  alignItems: 'center',
                                  marginBottom: THEME[theme].spacing.xl,
                                 paddingTop: insets.top + THEME[theme].spacing.md,
    paddingHorizontal: THEME[theme].spacing.md,
    paddingBottom: THEME[theme].spacing.md,
    borderBottomLeftRadius: THEME[theme].radius.md,
    borderBottomRightRadius: THEME[theme].radius.md,
    elevation: 8,
    shadowColor: "#9d9b9b",
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
                          }}>
        <TouchableOpacity activeOpacity={0.8} onPress={()=>router.canGoBack()&&router.back()}>
                   <MaterialIcons name="keyboard-arrow-left" size={24} color={THEME[theme].colors.foreground} />
        </TouchableOpacity>
        <View>
          <Typography variant="h2">Recent activity</Typography>
          <Typography variant="muted">View all activities in your Society</Typography>
        </View>
      </View>
                )
            }}
            />
        </Stack>
    )
}