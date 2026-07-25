
import { Dimensions, StyleSheet, View as RNView } from "react-native";
import { Canvas, ImageSVG, useSVG } from "@shopify/react-native-skia";
import { SafeAreaView } from "react-native-safe-area-context";
import { Link, router } from "expo-router";

import Text from "@/components/ui/text";
import View from "@/components/ui/view";
import Button from "@/components/ui/button";
import Separator from "@/components/ui/separator";
import Bg from "@/components/bg";
import { THEME } from "@/lib/theme";
import useStyles from "@/lib/use-styles";

export default function Index() {  
  const svg = useSVG(require("@/assets/images/user-groups-svgrepo-com.svg"));
  const { width: W, height: H } = Dimensions.get("screen");

  const styles = useStyles((t) => ({
    safeArea: {
      flex: 1,
    },
    canvas: {
      ...StyleSheet.absoluteFill,
      zIndex: -1,
      opacity: 0.11,
    },
    content: {
      flex: 1,
      paddingHorizontal: 24,
      justifyContent: "center",
    },
    title: {
      color: THEME[t].colors.foreground,
      fontSize: 32,
      textAlign: "center",
      fontWeight: "700",
      marginBottom: 12,
    },
    subtitle: {
      color: THEME[t].colors.mutedForeground,
      fontSize: 16,
      textAlign: "center",
      marginBottom: 48,
    },
    buttonContainer: {
      gap: 16,
    },
    separator: {
      marginVertical: 10,
    }
  }));

  return (
    <>
      <Bg />
      <SafeAreaView style={styles.safeArea}>
        
        <Canvas style={styles.canvas}>
          {svg && <ImageSVG svg={svg} x={W / 2 - 100} y={H / 2} width={100} height={100} transform={[{
            scale:0.4
          }]}/>}
        </Canvas>

        <RNView style={styles.content}>
          <Text style={styles.title}>
            Welcome to Portl
          </Text>
          <Text style={styles.subtitle}>
            How would you like to get started?
          </Text>

          <View style={styles.buttonContainer}>
            <Button
              title="Create a Society"
              onPress={() => {
                router.push("/(onboarding)/(society)/register");
              }}
            />
            
            <Separator label="OR" style={styles.separator} />
            
            <Button
              variant="secondary"
              title="Join a Society"
              onPress={() => {
                router.push("/(onboarding)/(society)/join");
              }}
            />
          </View>
        </RNView>
        <Link
        href={{
          pathname: "/(onboarding)/(society)/preview",
          params: { organizationId: "XRXIzKWJJovyipci8UUBiL2mb9KipSsM" }
        }}
        >
        click me   
        </Link>
      </SafeAreaView>
    </>
  );
}