import { Canvas, DiffRect, rect, rrect } from '@shopify/react-native-skia'
import { CameraView } from 'expo-camera'
import { useEffect, useRef } from 'react'
import { AppState, Dimensions, Linking, StyleSheet, Animated, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import * as Haptics from 'expo-haptics'

const Scanner = () => {
    const qrcodeRef = useRef<boolean>(false);
    const appState = useRef(AppState.currentState);

    useEffect(() => {
        const listener = AppState.addEventListener('change', nextAppState => {
            if (AppState.currentState.match(/inactive|background/) && nextAppState === 'active') {
                qrcodeRef.current = false;
            }
            appState.current = nextAppState;
        });
        return () => {
            listener.remove();
        };
    }, []);

  return (
    <SafeAreaView style={{ flex: 1 }}>
        <CameraView 
            style={{ flex: 1 }}
            facing='back'
            barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
            onBarcodeScanned={({data}) => {
                if(data && !qrcodeRef.current){
                    qrcodeRef.current = true;
                    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                    
                    const timeout = setTimeout(async() => {
                        clearTimeout(timeout)
                        await Linking.openURL(data);
                    }, 1000);
                }
            }}
         />
         <Overlay />
    </SafeAreaView>
  )
}
export default Scanner

const Overlay = () => {
    const { width: W, height: H } = Dimensions.get('screen');
    const innerDimension = 300;
    
    // Animation value for the scanning line
    const scanAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        // Loop the animation endlessly back and forth
        Animated.loop(
            Animated.sequence([
                Animated.timing(scanAnim, {
                    toValue: innerDimension,
                    duration: 1500, // Speed of the line moving down
                    useNativeDriver: true,
                }),
                Animated.timing(scanAnim, {
                    toValue: 0,
                    duration: 1500, // Speed of the line moving up
                    useNativeDriver: true,
                })
            ])
        ).start();
    }, [scanAnim]);

    const outer = rrect(rect(0, 0, W, H), 0, 0);
    const inner = rrect(rect((W - innerDimension) / 2, (H - innerDimension) / 2, innerDimension, innerDimension), 50, 50);
    
    return (
        <View style={[StyleSheet.absoluteFill, { zIndex: 1 }]} pointerEvents="none">
            {/* Skia dark overlay with clear cutout */}
            <Canvas style={StyleSheet.absoluteFill}>
                <DiffRect inner={inner} outer={outer} color="rgba(0, 0, 0, 0.6)" />
            </Canvas>

            {/* Bounding box perfectly aligned with the Skia cutout */}
            <View style={{
                position: 'absolute',
                top: (H - innerDimension) / 2,
                left: (W - innerDimension) / 2,
                width: innerDimension,
                height: innerDimension,
                overflow: 'hidden', 
                borderRadius: 50, 
            }}>
                <Animated.View style={{
                    width: '100%',
                    height: 3,
                    backgroundColor: '#00FF00',
                    shadowColor: '#00FF00',
                    shadowOffset: { width: 0, height: 0 },
                    shadowOpacity: 1,
                    shadowRadius: 8,
                    elevation: 5,
                    transform: [{ translateY: scanAnim }]
                }} />
            </View>
        </View>
    )
}