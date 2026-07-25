import React, { useEffect, useState } from "react";
import { Canvas, ImageSVG, useSVG } from "@shopify/react-native-skia";
import { Dimensions, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Link, router, useLocalSearchParams } from "expo-router";

import Text from "@/components/ui/text";
import View from "@/components/ui/view";
import Input from "@/components/ui/input";
import Button from "@/components/ui/button";
import { THEME, useTheme } from "@/lib/theme";
import { useCameraPermissions } from "expo-camera";
import { toast } from "@/components/ui/sonner";
import Separator from "@/components/ui/separator";
import Bg from "@/components/bg";
import * as Linking from 'expo-linking';
import { authClient } from "@/lib/auth-client";


export default function JoinSociety() {
	const params=useLocalSearchParams();
	const { theme } = useTheme();
	const [code, setCode] = useState(params.code[0]??"");

	const svg = useSVG(require("@/assets/images/qrcode.svg"));
	const { width: W, height: H } = Dimensions.get("screen");
	const [permission, requestPermission] = useCameraPermissions();

	const handleJoin = async() => {
		if(code.length<5){
			toast.error("Please enter a valid invite code");
			return;
		}
		const { data, error } = await authClient.organization.getInvitation({
    query: {
        id:code
    },
});
if (error) {
	toast.error(error.message);
	return;
}
if(data){
	router.push({
		pathname: "/(onboarding)/(society)/preview",
		params:{
			organizationId:data.organizationId
		}
	})
}
	};
	return (
		<>
		<Bg/>
		<SafeAreaView style={{ flex: 1 }}>
			{/* Decorative Background SVG */}
			<Canvas style={[StyleSheet.absoluteFill, { zIndex: -1, opacity: 0.11 }]}>
				{svg && <ImageSVG svg={svg} x={W / 2 - 100} y={H / 6} width={200} height={200} />}
			</Canvas>

			<KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
				<ScrollView
					contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 24, justifyContent: "center" }}
					keyboardShouldPersistTaps="handled"
				>
					{/* Header */}
					<Text
						style={{
							color: THEME[theme].colors.foreground,
							fontSize: 32,
							textAlign: "center",
							fontWeight: "700",
							marginBottom: 40,
						}}
					>
						Join a Society
					</Text>

					{/* QR Code Scanner Link */}
					<View style={{ alignItems: "center", marginBottom: 30 }}>
						<Button
							variant="outline"
							title="Scan QR Code"
							containerStyle={{ borderWidth: 1, borderColor: THEME[theme].colors.mutedForeground, borderRadius: 12 }}
							buttonStyle={{ paddingHorizontal: 40, height: 56, borderRadius: 12 }}
							onPress={async () => {
								if (permission?.granted) {
									router.push("/(onboarding)/(society)/join/scanner");
									return;
								}
								const currentPermission = await requestPermission();
								if (currentPermission?.granted) {
									router.push("/(onboarding)/(society)/join/scanner");
								} else {
									toast.error("Please allow camera access from settings to scan QR codes.");
									Linking.openSettings();
								}
							}}
						/>
					</View>

					<Separator
						label="OR"
						style={{
							marginBottom: 30,
						}}
					/>

					{/* Manual Entry */}
					<View style={{ gap: 16 }}>
						<Input
							label="Invite Code"
							placeholder="Enter 6-digit code"
							value={code}
							onChangeText={setCode}
							autoCapitalize="characters"
							returnKeyType="done"
							onSubmitEditing={handleJoin}
						/>

						<Button
							title="Join Society"
							onPress={handleJoin}
							disabled={code.trim().length < 5}
							buttonStyle={{ marginTop: 8 }}
						/>
					</View>
				</ScrollView>
			</KeyboardAvoidingView>
		</SafeAreaView>
		</>
	);
}
