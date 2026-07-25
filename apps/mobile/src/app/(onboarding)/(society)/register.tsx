import React, { useState, useRef, useEffect } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, TextInput } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useForm } from '@tanstack/react-form';
import { z } from "zod";
import * as crypto from "expo-crypto";

import Text from "@/components/ui/text";
import View from "@/components/ui/view";
import Input from '@/components/ui/input';
import Button from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { authClient } from "@/lib/auth-client";
import { toast } from "@/components/ui/sonner";
import { useAuthStore } from "@/lib/auth-store";
import Bg from "@/components/bg";
import { router } from "expo-router";
import { storage } from "@/lib/storage";

// --- Helpers ---
const getErrorMessages = (errors: any[]): string | undefined => {
  if (!errors || errors.length === 0) return undefined;
  return errors
    .map((err) => (typeof err === "string" ? err : err?.message))
    .filter(Boolean)
    .join(", ");
};

// --- Validators ---
const requiredString = z.string().trim().min(1, "This field is required");
const pincodeValidator = z.string().trim().length(6, "Pincode must be 6 digits");
const emailValidator = z.union([
  z.email("Invalid email address"), 
  z.literal(""), 
  z.string().trim().length(0)
]);

// Accepts either a completely empty string, or exactly 10 digits.
const phoneValidator = z.union([
  z.string().trim().length(0),
  z.string().trim().regex(/^\d{10}$/, "Phone number must be exactly 10 digits")
]);

const CreateSociety: React.FC = () => {
  const [step, setStep] = useState(0);

  // --- Refs for Input Focus Management ---
  const nameRef = useRef<TextInput>(null);
  const slugRef = useRef<TextInput>(null);
  const addressRef = useRef<TextInput>(null);
  const cityRef = useRef<TextInput>(null);
  const stateRef = useRef<TextInput>(null);
  const pincodeRef = useRef<TextInput>(null);
  const totalFlatsRef = useRef<TextInput>(null);
  const regNoRef = useRef<TextInput>(null);
  const emailRef = useRef<TextInput>(null);
  const phoneRef = useRef<TextInput>(null);
const  {setCurrentOrganization,user}  = useAuthStore((state) => state);
  const form = useForm({
    defaultValues: {
      name: "",
      slug: "",
      address: "",
      city: "",
      state: "",
      pincode: "",
      totalFlats: "",
      registrationNo: "",
      contactEmail: user?.email ?? "",
      contactPhone: ""
    },
    onSubmit: async ({ value }) => {
      const resp=await authClient.organization.create(value)
      if(resp.error){
        toast.error(resp.error.message)
        return
      }
      setCurrentOrganization(resp.data)
      toast.success("Society created successfully")
      storage.set("hasOnboarded",true)
      form.reset()
      router.replace("/(admin)/(tabs)")
    }
  });
  
  const randomSuffix = crypto.randomUUID().substring(0, 3);
  
  const handleNameChange = (text: string, field: any) => {
    field.handleChange(text);
    const autoSlug = text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');
    
    form.setFieldValue("slug", `${autoSlug}-${randomSuffix}`);
  };

  // Guarded nextStep: Evaluates current step values before moving forward
  const nextStep = () => {
    const values = form.state.values;
    
    if (step === 0) {
      const isValid = requiredString.safeParse(values.name).success && 
                      requiredString.safeParse(values.slug).success;
      if (isValid) setStep(1);
    } 
    else if (step === 1) {
      const isValid = requiredString.safeParse(values.address).success &&
                      requiredString.safeParse(values.city).success &&
                      requiredString.safeParse(values.state).success &&
                      pincodeValidator.safeParse(values.pincode).success;
      if (isValid) setStep(2);
    }
  };

  const prevStep = () => setStep((s) => Math.max(s - 1, 0));

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (step === 0) nameRef.current?.focus();
      if (step === 1) addressRef.current?.focus();
      if (step === 2) totalFlatsRef.current?.focus();
    }, 100);
    return () => clearTimeout(timeout);
  }, [step]);

  return (
    <>
    <Bg/>
    <View style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1, zIndex: 5 }}>
        <KeyboardAvoidingView 
          style={{ flex: 1 }} 
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <ScrollView 
            contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 20, paddingTop: 20, paddingBottom: 40 }}
            keyboardShouldPersistTaps="handled"
          >
            {/* Header & Step Indicator */}
            <View style={{ marginBottom: 40, marginTop: 20 }}>
              <Text style={{ color: "#706161", fontSize: 32, fontWeight: '700', textAlign: "center" }}>
                Setup Society
              </Text>
              <Text style={{ color: "#777779", fontSize: 14, textAlign: "center", marginTop: 8 }}>
                Step {step + 1} of 3
              </Text>
              
              <View style={{ flexDirection: 'row', height: 4, backgroundColor: '#3f3f46', borderRadius: 2, marginTop: 20, overflow: 'hidden' }}>
                <View style={{ flex: (step + 1) / 3, backgroundColor: '#ffffff' }} />
              </View>
            </View>

            {/* --- STEP 1: Basic Details --- */}
            {step === 0 && (
              <View style={{ flex: 1 }}>
                <form.Field name="name" validators={{ onChange: requiredString }}>
                  {(field) => (
                    <Input
                      ref={nameRef}
                      label="Society Name"
                      placeholder="e.g. Sunrise Apartments"
                      value={field.state.value}
                      onChangeText={(text) => handleNameChange(text, field)}
                      error={getErrorMessages(field.state.meta.errors)}
                      returnKeyType="next"
                      blurOnSubmit={false}
                      onSubmitEditing={() => slugRef.current?.focus()}
                    />
                  )}
                </form.Field>

                <form.Field name="slug" validators={{ onChange: requiredString }}>
                  {(field) => (
                    <Input
                      ref={slugRef}
                      label="Society URL Slug"
                      placeholder="e.g. sunrise-apartments"
                      value={field.state.value}
                      onChangeText={field.handleChange}
                      error={getErrorMessages(field.state.meta.errors)}
                      autoCapitalize="none"
                      returnKeyType="next"
                      blurOnSubmit={false}
                      onSubmitEditing={nextStep}
                    />
                  )}
                </form.Field>
              </View>
            )}

            {/* --- STEP 2: Location --- */}
            {step === 1 && (
              <View style={{ flex: 1 }}>
                <form.Field name="address" validators={{ onChange: requiredString }}>
                  {(field) => (
                    <Input
                      ref={addressRef}
                      label="Street Address"
                      placeholder="123 Main Street"
                      value={field.state.value}
                      onChangeText={field.handleChange}
                      error={getErrorMessages(field.state.meta.errors)}
                      returnKeyType="next"
                      blurOnSubmit={false}
                      onSubmitEditing={() => cityRef.current?.focus()}
                    />
                  )}
                </form.Field>

                <View style={{ flexDirection: 'row', gap: 12 }}>
                  <View style={{ flex: 1 }}>
                    <form.Field name="city" validators={{ onChange: requiredString }}>
                      {(field) => (
                        <Input
                          ref={cityRef}
                          label="City"
                          placeholder="Mumbai"
                          value={field.state.value}
                          onChangeText={field.handleChange}
                          error={getErrorMessages(field.state.meta.errors)}
                          returnKeyType="next"
                          blurOnSubmit={false}
                          onSubmitEditing={() => stateRef.current?.focus()}
                        />
                      )}
                    </form.Field>
                  </View>
                  <View style={{ flex: 1 }}>
                    <form.Field name="state" validators={{ onChange: requiredString }}>
                      {(field) => (
                        <Input
                          ref={stateRef}
                          label="State"
                          placeholder="Maharashtra"
                          value={field.state.value}
                          onChangeText={field.handleChange}
                          error={getErrorMessages(field.state.meta.errors)}
                          returnKeyType="next"
                          blurOnSubmit={false}
                          onSubmitEditing={() => pincodeRef.current?.focus()}
                        />
                      )}
                    </form.Field>
                  </View>
                </View>

                <form.Field name="pincode" validators={{ onChange: pincodeValidator }}>
                  {(field) => (
                    <Input
                      ref={pincodeRef}
                      label="Pincode"
                      placeholder="400001"
                      keyboardType="numeric"
                      value={field.state.value}
                      onChangeText={field.handleChange}
                      error={getErrorMessages(field.state.meta.errors)}
                      returnKeyType="next"
                      blurOnSubmit={false}
                      onSubmitEditing={nextStep}
                    />
                  )}
                </form.Field>
              </View>
            )}

            {/* --- STEP 3: Additional Info --- */}
            {step === 2 && (
              <View style={{ flex: 1 }}>
                <form.Field name="totalFlats">
                  {(field) => (
                    <Input
                      ref={totalFlatsRef}
                      label="Total Flats (Optional)"
                      placeholder="e.g. 150"
                      keyboardType="numeric"
                      value={field.state.value}
                      onChangeText={field.handleChange}
                      returnKeyType="next"
                      blurOnSubmit={false}
                      onSubmitEditing={() => regNoRef.current?.focus()}
                    />
                  )}
                </form.Field>

                <form.Field name="registrationNo">
                  {(field) => (
                    <Input
                      ref={regNoRef}
                      label="Registration Number (Optional)"
                      placeholder="e.g. HSG/2024/123"
                      value={field.state.value}
                      onChangeText={field.handleChange}
                      returnKeyType="next"
                      blurOnSubmit={false}
                      onSubmitEditing={() => emailRef.current?.focus()}
                    />
                  )}
                </form.Field>

                <form.Field name="contactEmail" validators={{ onChange: emailValidator }}>
                  {(field) => (
                    <Input
                      ref={emailRef}
                      label="Contact Email (Optional)"
                      placeholder="admin@society.com"
                      inputMode="email"
                      autoCapitalize="none"
                      value={field.state.value}
                      onChangeText={field.handleChange}
                      error={getErrorMessages(field.state.meta.errors)}
                      returnKeyType="next"
                      blurOnSubmit={false}
                      onSubmitEditing={() => phoneRef.current?.focus()}
                    />
                  )}
                </form.Field>

                <form.Field name="contactPhone" validators={{ onChange: phoneValidator }}>
                  {(field) => (
                    <Input
                      ref={phoneRef}
                      label="Contact Phone (Optional)"
                      placeholder="9876543210"
                      keyboardType="phone-pad"
                      value={field.state.value}
                      onChangeText={field.handleChange}
                      error={getErrorMessages(field.state.meta.errors)}
                      returnKeyType="done"
                      onSubmitEditing={() => form.handleSubmit()}
                    />
                  )}
                </form.Field>
              </View>
            )}

            {/* --- Navigation Footer with ButtonGroup --- */}
            <View style={{ marginTop: 20 }}>
              <form.Subscribe selector={(state) => ({
                values: state.values, 
                canSubmit: state.canSubmit, 
                isSubmitting: state.isSubmitting 
              })}>
                {({ values, canSubmit, isSubmitting }) => {
                  
                  // Dynamically evaluate step validity for the "Continue" button
                  const isStep0Valid = requiredString.safeParse(values.name).success && 
                                       requiredString.safeParse(values.slug).success;
                  
                  const isStep1Valid = requiredString.safeParse(values.address).success &&
                                       requiredString.safeParse(values.city).success &&
                                       requiredString.safeParse(values.state).success &&
                                       pincodeValidator.safeParse(values.pincode).success;

                  const canGoNext = step === 0 ? isStep0Valid : step === 1 ? isStep1Valid : false;

                  return (
                    <ButtonGroup orientation="horizontal">
                      {step > 0 && (
                        <Button 
                          variant="outline"
                          buttonStyle={{ borderColor: "#ddd9d9" }}
                          title="Back" 
                          onPress={prevStep} 
                        />
                      )}

                      {step < 2 ? (
                        <Button 
                          variant="default" 
                          title="Continue" 
                          onPress={nextStep} 
                          disabled={!canGoNext}
                        />
                      ) : (
                        <Button
                          variant="default"
                          title={isSubmitting ? "Creating..." : "Create Society"}
                          onPress={form.handleSubmit}
                          disabled={!canSubmit || isSubmitting}
                        />
                      )}
                    </ButtonGroup>
                  );
                }}
              </form.Subscribe>
            </View>

          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
    </>
  );
};

export default CreateSociety;