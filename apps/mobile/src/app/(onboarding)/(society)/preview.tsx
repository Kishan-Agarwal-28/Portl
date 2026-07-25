import { Dimensions, StyleSheet } from "react-native";
import { 
  Canvas, 
  Group, 
  Skia, 
  Skottie, 
  useClock, 
  vec, 
  BackdropBlur, 
  Fill,
  RoundedRect,
  rect,
  rrect,
  useSVG,
  ImageSVG
} from "@shopify/react-native-skia";
import { useDerivedValue } from "react-native-reanimated";

import View from "@/components/ui/view";
import Text from "@/components/ui/text";
import Button from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import useStyles from "@/lib/use-styles";
import { useTheme } from "@/lib/theme";
import Bg from "@/components/bg";
import { router, useLocalSearchParams } from "expo-router";

import { toast } from "@/components/ui/sonner";
import { useQuery } from "@tanstack/react-query";
import { orpc } from "@/lib/client";
import { authClient } from "@/lib/auth-client";

const JsonLottie = require('@/assets/images/city-skyline.json');
const animation = Skia.Skottie.Make(JSON.stringify(JsonLottie));

const { width: W, height: H } = Dimensions.get("screen");

const cardWidth = W * 0.85;
const cardHeight = H * 0.45;
const cardX = (W - cardWidth) / 2;
const cardY = (H - cardHeight) / 2;

const cardShape = rrect(rect(cardX, cardY, cardWidth, cardHeight), 24, 24);

function Preview() {
  const clock = useClock();
  const { theme } = useTheme();
  const params = useLocalSearchParams();
  const organizationId = params.organizationId as string ??"";
  const invitationId = params.invitationId as string ??"";
  const styles = useStyles((_, { colors, spacing, radius, typography }) => ({
    container: {
      flex: 1,
    },
    cardContent: {
      position: 'absolute',
    },
    transparentCard: {
      width: "100%",
      height: "100%",
      backgroundColor: "transparent",
      borderWidth: 0,
      shadowOpacity: 0,
      alignItems: 'center',
      justifyContent: 'center',
      padding: spacing["2xl"], 
    },
    svgWrapper: {
      backgroundColor: `${colors.card}80`,
      padding: spacing.sm,
      borderRadius: radius.xl,
      marginBottom: spacing.lg,
      width: 72,
      height: 72,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: colors.border,
    },
    subtitle: {
      color: colors.mutedForeground, 
      fontSize: typography.sm,
      marginBottom: spacing.sm,
    },
    title: {
      color: colors.foreground,
      fontSize: typography.lg,
      fontWeight: "bold",
      marginBottom: spacing.lg,
    },
    statsContainer: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.lg, 
      marginBottom: spacing["3xl"],
    },
    statItem: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.xs,
    },
    dotOnline: {
      width: 10,
      height: 10,
      borderRadius: radius.full,
      backgroundColor: "#22C55E", 
    },
    dotOffline: {
      width: 10,
      height: 10,
      borderRadius: radius.full,
      backgroundColor: colors.mutedForeground,
    },
    statText: {
      color: colors.mutedForeground,
      fontSize: typography.xs,
    },
    acceptButton: {
      width: "100%",
      backgroundColor: colors.primary, 
      borderRadius: radius.md,
      paddingVertical: spacing.md,
    },
  }));

  const frame = useDerivedValue(() => {
    if (!animation) return 0;
    const fps = animation.fps();
    const duration = animation.duration();
    return Math.floor((clock.value / 1000) * fps) % (duration * fps);
  });

  const svg = useSVG(require("@/assets/images/buildings-svgrepo-com.svg"));

  const glassTint = theme === "dark" ? "rgba(24, 24, 27, 0.6)" : "rgba(255, 255, 255, 0.6)";
  const glassBorder = theme === "dark" ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.1)";
  const {data:orgData,error}=useQuery(orpc.society.getSocietyMembersCountAndOwner.queryOptions({
    input:{
      id:organizationId
    }
  }))
  if(error){
    console.log(error)
    toast.error(error.message)
    return null
  }

  return (
    <>
    <Bg/>
    <View style={styles.container}>
      <Canvas style={StyleSheet.absoluteFill}>
        <Group transform={[{ scale: 0.35 }]} origin={vec(0, H / 3)}>
          {animation && <Skottie animation={animation} frame={frame} />}
        </Group>
        <Group clip={cardShape}>
          <BackdropBlur blur={25} clip={cardShape}>
            <Fill color={glassTint} /> 
          </BackdropBlur>
          <RoundedRect
            rect={cardShape}
            color={glassBorder}
            style="stroke"
            strokeWidth={1.5}
          />
        </Group>
      </Canvas>
      <View style={[styles.cardContent, { 
        top: cardY, 
        left: cardX, 
        width: cardWidth, 
        height: cardHeight 
      }]}>
        <Card style={styles.transparentCard}>
          <View style={styles.svgWrapper}>
             <Canvas style={{ width: 56, height: 56 }}>
                {svg && (
                  <ImageSVG
                    svg={svg}
                    x={0}
                    y={0}
                    transform={[{scale: 0.1}]}
                    width={56}
                    height={56}
                  />
                )}
             </Canvas>
          </View>
          <Text style={styles.subtitle}>
            You've been invited to join
          </Text>
          <Text style={styles.title}>
            {orgData?.organizationName??""} - {orgData?.organizationAddress??""}
          </Text>
          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <View style={styles.dotOnline} />
              <Text style={styles.statText}>Secretary{" "}{orgData?.owner.name??""}</Text>
            </View>
            <View style={styles.statItem}>
              <View style={styles.dotOffline} />
              <Text style={styles.statText}>{orgData?.membersCount??0}{" "}Members</Text>
            </View>
          </View>

          <Button buttonStyle={styles.acceptButton} title="Accept Invite" onPress={async()=>{
            const resp=await authClient.organization.acceptInvitation({
              invitationId
            })
            if(resp.error){
              toast.error(resp.error.message)
              return
            }
            toast.success("Invitation accepted successfully")
            router.replace("/")
          }}/>
        </Card>
      </View>
    </View>
    </>
  );
}

export default Preview;