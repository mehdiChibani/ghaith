import { useCreatePasswordResetRequest } from "@/hooks/useParametrage";
import { useNavigation } from "@react-navigation/native";
import { ArrowLeft, Droplets, Mail, User } from "lucide-react-native";
import React, { useState } from "react";
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from "react-native";

const MobileResetPassword = () => {
  const navigation = useNavigation<any>();
  const [matricule, setMatricule] = useState("");
  const [email, setEmail] = useState("");
  
  const createRequest = useCreatePasswordResetRequest();

  const handleSubmit = () => {
    if (!matricule || !email) return;

    createRequest.mutate(
      { matricule, email },
      {
        onSuccess: () => {
          // In RN, we usually use navigation.goBack() or navigate to a specific route
          setTimeout(() => navigation.navigate("Login"), 2000);
        },
      }
    );
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1 bg-white"
    >
      <ScrollView 
        contentContainerStyle={{ flexGrow: 1 }} 
        className="px-6 justify-center"
      >
        {/* Header Section */}
        <View className="items-center mb-8">
          <View className="w-16 h-16 rounded-full bg-blue-50 items-center justify-center mb-4">
            <Droplets size={32} color="#3b82f6" />
          </View>
          <Text className="text-2xl font-bold text-slate-900">GHAITH</Text>
          <View className="items-center mt-2 px-4">
            <Text className="text-base font-semibold text-slate-800 text-center">
              Réinitialisation du mot de passe
            </Text>
            <Text className="text-sm text-slate-500 text-center mt-1">
              Entrez votre matricule et email pour demander une réinitialisation.
            </Text>
          </View>
        </View>

        {/* Form Section */}
        <View className="space-y-4">
          {/* Matricule Input */}
          <View>
            <Text className="text-sm font-medium text-slate-700 mb-1.5 ml-1">Matricule</Text>
            <View className="relative flex-row items-center border border-slate-200 bg-slate-50 rounded-xl px-4 h-12">
              <User size={20} color="#94a3b8" />
              <TextInput
                className="flex-1 ml-3 text-base text-slate-900"
                placeholder="Votre matricule"
                value={matricule}
                onChangeText={setMatricule}
                autoCapitalize="none"
              />
            </View>
          </View>

          {/* Email Input */}
          <View>
            <Text className="text-sm font-medium text-slate-700 mb-1.5 ml-1">Email</Text>
            <View className="relative flex-row items-center border border-slate-200 bg-slate-50 rounded-xl px-4 h-12">
              <Mail size={20} color="#94a3b8" />
              <TextInput
                className="flex-1 ml-3 text-base text-slate-900"
                placeholder="nom@exemple.com"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>
          </View>

          {/* Submit Button */}
          <TouchableOpacity
            onPress={handleSubmit}
            disabled={createRequest.isPending || !matricule || !email}
            activeOpacity={0.7}
            className={`h-12 rounded-xl items-center justify-center mt-4 ${
              createRequest.isPending || !matricule || !email ? "bg-blue-300" : "bg-blue-600"
            }`}
          >
            {createRequest.isPending ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text className="text-white font-bold text-base">Envoyer la demande</Text>
            )}
          </TouchableOpacity>

          {/* Back Button */}
          <TouchableOpacity
            onPress={() => navigation.navigate("Login")}
            className="flex-row items-center justify-center h-12"
          >
            <ArrowLeft size={16} color="#64748b" />
            <Text className="ml-2 text-slate-500 font-medium">Retour à la connexion</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default MobileResetPassword;