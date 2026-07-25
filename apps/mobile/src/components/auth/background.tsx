import { svg } from "@/components/ui/app-name";

import { 
  BlurMask, 
  Canvas, 
  Circle, 
  Image, 
  useImage, 
  vec, 
  Mask, 
  Group, 
  Rect, 
  ImageSVG
} from "@shopify/react-native-skia";
import { Dimensions, StyleSheet } from "react-native";
const AuthBackground = () => {
   const image = useImage(require('@/assets/images/onboarding-bg.png'));
    const { width: W, height: H } = Dimensions.get('screen');
  
    if (!image || !svg) {
      return null; 
    }
  return (
      <Canvas style={StyleSheet.absoluteFill}>
        <Mask
          mode="luminance"
          mask={
            <Group>
              <Rect x={0} y={0} width={W} height={H} color="white" />
              <Circle c={vec(0, H)} r={W * 1.2} color="#302b2b">
                <BlurMask blur={250} style="normal" />
              </Circle>
            </Group>
          }
        >
          <Image 
            image={image} 
            fit="cover" 
            x={-W / 2000} 
            y={-H / 8} 
            width={W} 
            height={H} 
            transform={[{ scale: 1.5 }]} 
          />
        </Mask>
        <ImageSVG
          svg={svg}
          x={50}
          y={10} 
          width={290}
          height={150} 
        />
      </Canvas>
      )
}
export default AuthBackground