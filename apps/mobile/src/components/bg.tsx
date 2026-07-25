import {
  Canvas,
  ColorMatrix,
  Group,
  ImageShader,
  Mask,
  Paint,
  RadialGradient,
  Rect,
  useImage,
  vec,
} from "@shopify/react-native-skia";
import { useMemo } from "react";
import { Dimensions, StyleSheet, View } from "react-native";
import { THEME, useTheme } from "../lib/theme";

const INVERT_MATRIX = [
  -1, 0, 0, 0, 255, 
  0, -1, 0, 0, 255, 
  0, 0, -1, 0, 255, 
  0, 0, 0, 1, 0
];

export default function Bg() {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const image = useImage(require("../../assets/images/noise.webp"));

  const { width: W, height: H } = Dimensions.get("screen");
  const R = Math.sqrt((W / 2) ** 2 + (H / 2) ** 2);

  const bgColor = THEME[theme].colors.background;

  const scale = useMemo(() => {
    if (!image) return 1;
    return (W * 0.5) / image.width();
  }, [image, W]);

  if (!image) return null;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Canvas style={{ position: "absolute", top: 0, left: 0, width: W, height: H }}>
        {isDark ? (
          <>
            <Rect x={0} y={0} width={W} height={H} color={bgColor} />
            <Group opacity={0.15}>
              <Rect x={0} y={0} width={W} height={H}>
                <ImageShader
                  image={image}
                  tx="repeat"
                  ty="repeat"
                  transform={[{ scale }]}
                />
              </Rect>
            </Group>
            <Rect x={0} y={0} width={W} height={H}>
              <RadialGradient
                c={vec(W / 2, H / 2)}
                r={R*1.16}
                colors={["transparent", "transparent", bgColor]}
                positions={[0, 0.75, 1]}
              />
            </Rect>
          </>
        ) : (
          <Mask
            mode="luminance"
            mask={
              <Rect x={0} y={0} width={W} height={H}>
                <RadialGradient
                  c={vec(W / 2, H / 2)}
                  r={R}
                  colors={["white", "white", "black"]}
                  positions={[0, 0.75, 1]}
                />
              </Rect>
            }
          >
            <Group
              opacity={0.25}
              layer={
                <Paint>
                  <ColorMatrix matrix={INVERT_MATRIX} />
                </Paint>
              }
            >
              <Rect x={0} y={0} width={W} height={H}>
                <ImageShader
                  image={image}
                  tx="repeat"
                  ty="repeat"
                  transform={[{ scale }]}
                />
              </Rect>
            </Group>
          </Mask>
        )}
      </Canvas>
    </View>
  );
}