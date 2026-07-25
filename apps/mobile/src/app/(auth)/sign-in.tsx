import View from "@/components/ui/view";
import AuthBackground from '@/components/auth/background';
import { useForm } from '@tanstack/react-form';
import { z } from "zod";
import Input from '@/components/ui/input';
import Button from "@/components/ui/button";
import { Keyboard, KeyboardAvoidingView, Platform } from "react-native";
import { Link } from "expo-router";
import Text from "@/components/ui/text";
import { useEffect, useState } from "react";
import { THEME, useTheme } from "@/lib/theme";
import Bg from "@/components/bg";
import { authClient } from "@/lib/auth-client";
import { toast } from "@/components/ui/sonner";
import { Session, useAuthStore, User } from "@/lib/auth-store";


// Helper to extract all error messages into a single string
const getErrorMessages = (errors: any[]): string | undefined => {
  if (!errors || errors.length === 0) return undefined;
  return errors
    .map((err) => (typeof err === "string" ? err : err?.message))
    .filter(Boolean)
    .join(", ");
};

// 1. Define SignIn specific schemas
const emailValidator = z
.email("Please enter a valid email address")
.min(1, "Email is required")

const passwordValidator = z
  .string()
  .min(1, "Password is required");

const SignIn: React.FC = () => {
  const {setUser, setSession}=useAuthStore((state)=>state)
  const form = useForm({
    defaultValues: {
      email: "",
      password: ""
    },
    onSubmit: async({ value }) => {
const resp = await authClient.signIn.email(value);
      if (resp.error) {
        toast.error(resp.error.message);
        return;
      }
      toast.success("Account created successfully");
      form.reset();
      const session = (await authClient.getSession()).data?.session;
      setUser(resp.data.user as User);
      setSession(session as Session);
    }
  });
const [isKeyboardVisible, setKeyboardVisible] = useState(false);

  useEffect(() => {
    // Listeners for keyboard events
    const keyboardDidShowListener = Keyboard.addListener('keyboardDidShow', () => {
      setKeyboardVisible(true);
    });
    const keyboardDidHideListener = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardVisible(false);
    });

    // Cleanup listeners on unmount
    return () => {
      keyboardDidShowListener.remove();
      keyboardDidHideListener.remove();
    };
  }, []);
  const {theme}=useTheme()
  return (
    <>
    <Bg/>
    <View style={{ flex: 1 }}>
      <AuthBackground />
          <KeyboardAvoidingView style={{ flex: 1, zIndex: 5, paddingHorizontal: 20 ,position: 'absolute', left: 0, right: 0, bottom: 150 ,paddingVertical:10}} behavior={Platform.OS === "ios" ? "height" : "padding"}>
         {!isKeyboardVisible && <Text style={{ color: "#ffffff", fontSize: 36, textAlign: "center", marginTop: 10 ,fontWeight: '700', marginBottom: 120 ,}}>
          Welcome back
        </Text>}
        {/* Email Field */}
        <form.Field 
          name="email"
          validators={{ onChange: emailValidator }}
        >
          {(field) => (
            <Input
              label="Email"
              placeholder="Enter your email"
              inputMode="email"
              keyboardType="email-address"
              autoCapitalize="none"
              value={field.state.value}
              onChangeText={field.handleChange}
              error={field.state.meta.isTouched ? getErrorMessages(field.state.meta.errors) : undefined}
               labelStyle={{
                              color:THEME[theme].colors.secondary
                            }}
            />
          )}
        </form.Field>

        {/* Password Field */}
        <form.Field 
          name="password"
          validators={{ onChange: passwordValidator }}
        >
          {(field) => (
            <Input
              label="Password"
              placeholder="Enter your password"
              secureTextEntry={true}
              value={field.state.value}
              onChangeText={field.handleChange}
              error={field.state.meta.isTouched ? getErrorMessages(field.state.meta.errors) : undefined}
               labelStyle={{
                              color:THEME[theme].colors.secondary
                            }}
            />
          )}
        </form.Field>

        {/* Submit Button */}
        <form.Subscribe selector={(state) => [state.canSubmit, state.isSubmitting]}>
          {([canSubmit, isSubmitting]) => (
            <Button
              title={isSubmitting ? "Signing in..." : "Sign In"}
              onPress={form.handleSubmit}
              disabled={!canSubmit || isSubmitting}
            />
          )}
        </form.Subscribe>

      </KeyboardAvoidingView>
        <Link href="/(auth)/sign-up" style={{ position: 'absolute', bottom: 100, left: 0, right: 0, alignItems: 'center' }}>
        <Text style={{ color: THEME[theme].colors.mutedForeground, fontSize: 12, textAlign: "center", marginTop: 10 ,textDecorationLine: 'underline' }}>Don't have an account? Sign up</Text>
      </Link>
    </View>
    </>
  );
};

export default SignIn;