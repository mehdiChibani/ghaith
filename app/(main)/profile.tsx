import MobileLayout from "@/components/MobileLayout"; // Ensure this is a View-based wrapper
import { authService } from "@/services/auth.service";
import { useNavigation } from "@react-navigation/native";
import { ArrowLeft, Lock, User } from "lucide-react-native";
import React, { useState } from "react";
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from "react-native";

const Profile = () => {
  const navigation = useNavigation<any>();
  const user = authService.getCurrentUser();
  
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  if (!user) {
    navigation.replace("Login");
    return null;
  }

  const handleChangePassword = async () => {
    if (newPassword !== confirmPassword) {
      Alert.alert("Erreur", "Les mots de passe ne correspondent pas");
      return;
    }

    if (newPassword.length < 6) {
      Alert.alert("Erreur", "Le mot de passe doit contenir au moins 6 caractères");
      return;
    }

    setIsLoading(true);
    try {
      await authService.changePassword(oldPassword, newPassword);
      Alert.alert("Succès", "Mot de passe modifié avec succès");
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      Alert.alert("Erreur", "Erreur lors du changement de mot de passe");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <MobileLayout>
      <KeyboardAvoidingView 
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView className="flex-1 px-4 pt-4" showsVerticalScrollIndicator={false}>
          
          {/* Header */}
          <View className="flex-row items-center mb-6">
            <TouchableOpacity 
              onPress={() => navigation.goBack()}
              className="p-2 mr-3 bg-slate-100 rounded-full"
            >
              <ArrowLeft size={20} color="#0f172a" />
            </TouchableOpacity>
            <View>
              <Text className="text-2xl font-bold text-slate-900">Mon Profil</Text>
              <Text className="text-slate-500 text-sm">Gérez vos accès</Text>
            </View>
          </View>

          {/* User Information Card */}
          <View className="bg-white border border-slate-200 rounded-2xl p-4 mb-4 shadow-sm">
            <View className="flex-row items-center mb-4">
              <User size={18} color="#3b82f6" />
              <Text className="ml-2 font-bold text-slate-800">Informations</Text>
            </View>

            <View className="flex-row mb-4">
              <View className="flex-1">
                <Text className="text-xs text-slate-400 uppercase font-bold">Matricule</Text>
                <Text className="text-sm font-semibold text-slate-800">{user.matricule}</Text>
              </View>
              <View className="flex-1">
                <Text className="text-xs text-slate-400 uppercase font-bold">Profil</Text>
                <Text className="text-sm font-semibold text-slate-800 capitalize">
                  {user.profil.replace("_", " ")}
                </Text>
              </View>
            </View>

            <View>
              <Text className="text-xs text-slate-400 uppercase font-bold">Nom complet</Text>
              <Text className="text-sm font-semibold text-slate-800">
                {user.nom.toUpperCase()} {user.prenom}
              </Text>
            </View>
            
            {user.email && (
              <View className="mt-4">
                <Text className="text-xs text-slate-400 uppercase font-bold">Email</Text>
                <Text className="text-sm font-semibold text-slate-800">{user.email}</Text>
              </View>
            )}
          </View>

          {/* Change Password Card */}
          <View className="bg-white border border-slate-200 rounded-2xl p-4 mb-10 shadow-sm">
            <View className="flex-row items-center mb-1">
              <Lock size={18} color="#3b82f6" />
              <Text className="ml-2 font-bold text-slate-800">Changer Mot de Passe</Text>
            </View>
            <Text className="text-[10px] text-slate-400 mb-4 ml-7">Sécurité de votre compte</Text>

            <View className="space-y-3">
              <View>
                <Text className="text-xs font-medium text-slate-600 mb-1">Ancien mot de passe</Text>
                <TextInput 
                  secureTextEntry
                  className="bg-slate-50 border border-slate-200 rounded-xl h-12 px-4 text-slate-900"
                  value={oldPassword}
                  onChangeText={setOldPassword}
                  placeholder="••••••••"
                />
              </View>

              <View>
                <Text className="text-xs font-medium text-slate-600 mb-1">Nouveau mot de passe</Text>
                <TextInput 
                  secureTextEntry
                  className="bg-slate-50 border border-slate-200 rounded-xl h-12 px-4 text-slate-900"
                  value={newPassword}
                  onChangeText={setNewPassword}
                  placeholder="••••••••"
                />
              </View>

              <View>
                <Text className="text-xs font-medium text-slate-600 mb-1">Confirmation</Text>
                <TextInput 
                  secureTextEntry
                  className="bg-slate-50 border border-slate-200 rounded-xl h-12 px-4 text-slate-900"
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  placeholder="••••••••"
                />
              </View>

              <TouchableOpacity
                onPress={handleChangePassword}
                disabled={isLoading}
                activeOpacity={0.7}
                className={`h-12 rounded-xl items-center justify-center mt-2 ${
                  isLoading ? "bg-blue-300" : "bg-blue-600"
                }`}
              >
                {isLoading ? (
                  <ActivityIndicator color="white" />
                ) : (
                  <Text className="text-white font-bold">Mettre à jour le mot de passe</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </MobileLayout>
  );
};

export default Profile;