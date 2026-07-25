import { useForm } from "@tanstack/react-form";
import { Link, type RelativePathString, router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Keyboard, KeyboardAvoidingView, Platform } from "react-native";
import { z } from "zod";
import AuthBackground from "@/components/auth/background";
import Bg from "@/components/bg";
import Button from "@/components/ui/button";
import Input from "@/components/ui/input";
import { toast } from "@/components/ui/sonner";
import Text from "@/components/ui/text";
import View from "@/components/ui/view";
import { authClient } from "@/lib/auth-client";
import { type Session, useAuthStore, User } from "@/lib/auth-store";
import { THEME, useTheme } from "@/lib/theme";


const getErrorMessages = (errors: any[]): string | undefined => {
	if (!errors || errors.length === 0) return undefined;
	return errors
		.map((err) => (typeof err === "string" ? err : err?.message))
		.filter(Boolean)
		.join(", ");
};

const getFirstErrorMessage = (errors: any[]): string | undefined => {
	if (!errors || errors.length === 0) return undefined;
	const err = errors[0];
	return typeof err === "string" ? err : err?.message;
};

const SignUp: React.FC = () => {
	const params= useLocalSearchParams();
	const {setUser, setSession} = useAuthStore((state) => state);
	const nameValidator = z.string().min(1, "Name is required");

	const emailValidator = z
		.email("Please enter a valid email address")
		.regex(/[a-z]/, "Please enter a valid email address");

	const passwordValidator = z
		.string()
		.min(8, "Password must be at least 8 characters long")
		.regex(/[A-Z]/, "Password must contain at least one uppercase letter")
		.regex(/[a-z]/, "Password must contain at least one lowercase letter")
		.regex(/[0-9]/, "Password must contain at least one number")
		.regex(/[^A-Za-z0-9]/, "Password must contain at least one special character");
	const form = useForm({
		defaultValues: {
			name: "",
			email: "",
			password: "",
		},
		onSubmit: async ({ value }) => {
			const resp = await authClient.signUp.email(value);
			if (resp.error) {
				toast.error(resp.error.message);
				return;
			}
			toast.success("Account created successfully");
			form.reset();
			const session = (await authClient.getSession()).data?.session;
			setUser(resp.data.user as User);
			setSession(session as Session);
			if(params.redirectTo){
				router.replace(params.redirectTo as RelativePathString);
			}
		},
	});
	const [isKeyboardVisible, setKeyboardVisible] = useState(false);

	useEffect(() => {
		const keyboardDidShowListener = Keyboard.addListener("keyboardDidShow", () => {
			setKeyboardVisible(true);
		});
		const keyboardDidHideListener = Keyboard.addListener("keyboardDidHide", () => {
			setKeyboardVisible(false);
		});
		return () => {
			keyboardDidShowListener.remove();
			keyboardDidHideListener.remove();
		};
	}, []);
	const { theme } = useTheme();
	return (
		<>
			<Bg />
			<View style={{ flex: 1 }}>
				<AuthBackground />

				<KeyboardAvoidingView
					style={{
						flex: 1,
						zIndex: 5,
						paddingHorizontal: 20,
						position: "absolute",
						left: 0,
						right: 0,
						bottom: 100,
						paddingVertical: 10,
					}}
					behavior={Platform.OS === "ios" ? "height" : "padding"}
				>
					{!isKeyboardVisible && (
						<Text
							style={{
								color: "#ffffff",
								fontSize: 36,
								textAlign: "center",
								marginTop: 10,
								fontWeight: "700",
								marginBottom: 60,
							}}
						>
							Create an account
						</Text>
					)}
					{/* Name Field */}
					<form.Field name="name" validators={{ onChange: nameValidator }}>
						{(field) => (
							<Input
								label="Name"
								placeholder="Enter your name"
								value={field.state.value}
								onChangeText={field.handleChange}
								error={getErrorMessages(field.state.meta.errors)}
								labelStyle={{
									color: THEME[theme].colors.secondary,
								}}
							/>
						)}
					</form.Field>

					{/* Email Field */}
					<form.Field name="email" validators={{ onChange: emailValidator }}>
						{(field) => (
							<Input
								label="Email"
								placeholder="Enter your email"
								inputMode="email"
								keyboardType="email-address"
								value={field.state.value}
								onChangeText={field.handleChange}
								error={getErrorMessages(field.state.meta.errors)}
								autoCapitalize="none"
								labelStyle={{
									color: THEME[theme].colors.secondary,
								}}
							/>
						)}
					</form.Field>

					{/* Password Field */}
					<form.Field name="password" validators={{ onChange: passwordValidator }}>
						{(field) => (
							<Input
								label="Password"
								placeholder="Enter your password"
								secureTextEntry={true}
								value={field.state.value}
								onChangeText={field.handleChange}
								error={getFirstErrorMessage(field.state.meta.errors)}
								labelStyle={{
									color: THEME[theme].colors.secondary,
								}}
							/>
						)}
					</form.Field>

					{/* Submit Button */}
					<form.Subscribe selector={(state) => [state.canSubmit, state.isSubmitting]}>
						{([canSubmit, isSubmitting]) => (
							<Button
								title={isSubmitting ? "Signing up..." : "Sign Up"}
								onPress={form.handleSubmit}
								disabled={!canSubmit || isSubmitting}
							/>
						)}
					</form.Subscribe>
				</KeyboardAvoidingView>
				<Link
					href="/(auth)/sign-in"
					style={{ position: "absolute", bottom: 60, left: 0, right: 0, alignItems: "center" }}
				>
					<Text
						style={{
							color: THEME[theme].colors.mutedForeground,
							fontSize: 12,
							textAlign: "center",
							marginTop: 10,
							textDecorationLine: "underline",
						}}
					>
						Already have an account? Sign in
					</Text>
				</Link>
			</View>
		</>
	);
};

export default SignUp;
