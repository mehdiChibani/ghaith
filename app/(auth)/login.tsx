import { useAuth } from "@/contexts/AuthContext"; // Ensure your context is RN-compatible
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation } from "@react-navigation/native";
import { Droplets, Lock, Settings, User, X } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Modal,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from "react-native";

const MobileLogin = () => {
  const navigation = useNavigation<any>();
  const { login } = useAuth();
  
  const [loading, setLoading] = useState(false);
  const [configOpen, setConfigOpen] = useState(false);
  const [formData, setFormData] = useState({ matricule: "", password: "" });

  const [configIp, setConfigIp] = useState("localhost");
  const [configPort, setConfigPort] = useState("3000");

  // Load config on mount
  useEffect(() => {
    const loadConfig = async () => {
      const saved = await AsyncStorage.getItem("backend_config");
      if (saved) {
        const parsed = JSON.parse(saved);
        setConfigIp(parsed.ip);
        setConfigPort(parsed.port);
      }
    };
    loadConfig();
  }, []);

  const handleSubmit = async () => {
    if (!formData.matricule || !formData.password) {
      Alert.alert("Erreur", "Veuillez remplir tous les champs");
      return;
    }

    setLoading(true);
    try {
      await login(formData);
      // Toast replacement for mobile
      Alert.alert("Succès", "Bienvenue sur GDE-SRM Mobile");
      navigation.replace("Dashboard");
    } catch (error: any) {
      Alert.alert("Erreur de connexion", error?.message || "Identifiants invalides");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveConfig = async () => {
    const config = { ip: configIp.trim(), port: configPort.trim() };
    const url = `http://${config.ip}:${config.port}/api/v1`;
    
    await AsyncStorage.setItem("backend_config", JSON.stringify(config));
    await AsyncStorage.setItem("api_base_url", url);
    
    Alert.alert("Configuré", `Serveur : ${config.ip}:${config.port}`);
    setConfigOpen(false);
  };

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="bg-slate-50">
      <View className="flex-1 items-center justify-center p-6">
        
        {/* Card Container */}
        <View className="w-full max-w-sm bg-white p-8 rounded-3xl shadow-xl border border-slate-100">
          
          {/* Header */}
          <View className="items-center mb-8">
            <View className="w-20 h-20 rounded-full bg-blue-100 items-center justify-center mb-4">
              <Droplets size={40} color="#3b82f6" />
            </View>
            <Text className="text-2xl font-bold text-slate-800">GDE-SRM Mobile</Text>
            <Text className="text-slate-500 text-center mt-1">
              Centre de Distribution{"\n"}
              <Text className="text-xs font-medium">Région Fès-Meknès</Text>
            </Text>
          </View>

          {/* Form */}
          <View className="space-y-4">
            <View>
              <Text className="text-sm font-semibold text-slate-700 mb-2">Matricule</Text>
              <View className="flex-row items-center bg-slate-50 border border-slate-200 rounded-xl px-4">
                <User size={18} color="#64748b" />
                <TextInput
                  className="flex-1 h-12 ml-3 text-slate-800"
                  placeholder="Entrez votre matricule"
                  value={formData.matricule}
                  onChangeText={(val) => setFormData({ ...formData, matricule: val })}
                  autoCapitalize="none"
                />
              </View>
            </View>

            <View>
              <Text className="text-sm font-semibold text-slate-700 mb-2">Mot de passe</Text>
              <View className="flex-row items-center bg-slate-50 border border-slate-200 rounded-xl px-4">
                <Lock size={18} color="#64748b" />
                <TextInput
                  className="flex-1 h-12 ml-3 text-slate-800"
                  placeholder="••••••••"
                  secureTextEntry
                  value={formData.password}
                  onChangeText={(val) => setFormData({ ...formData, password: val })}
                />
              </View>
            </View>

            <TouchableOpacity 
              activeOpacity={0.8}
              onPress={handleSubmit}
              disabled={loading}
              className={`w-full h-14 rounded-xl items-center justify-center mt-4 ${loading ? 'bg-blue-300' : 'bg-blue-600'}`}
            >
              {loading ? <ActivityIndicator color="white" /> : <Text className="text-white font-bold text-lg">Se connecter</Text>}
            </TouchableOpacity>

            <TouchableOpacity onPress={() => navigation.navigate("ResetPassword")}>
              <Text className="text-center text-blue-600 text-sm mt-2">Mot de passe oublié ?</Text>
            </TouchableOpacity>
          </View>

          {/* Footer */}
          <View className="mt-10 pt-6 border-t border-slate-100 items-center">
            <Text className="text-slate-400 text-xs">Système de Gestion de l'Exploitation</Text>
            <Text className="text-slate-400 text-xs">© 2025 SRM Fès-Meknès</Text>
            
            <TouchableOpacity 
              onPress={() => setConfigOpen(true)}
              className="mt-4 flex-row items-center"
            >
              <Settings size={14} color="#94a3b8" />
              <Text className="ml-1 text-xs text-slate-500 font-medium">Configurer le serveur</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Configuration Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={configOpen}
        onRequestClose={() => setConfigOpen(false)}
      >
        <View className="flex-1 justify-end bg-black/50">
          <View className="bg-white rounded-t-3xl p-6 shadow-2xl">
            <View className="flex-row justify-between items-center mb-6">
              <Text className="text-xl font-bold text-slate-800">Configuration</Text>
              <TouchableOpacity onPress={() => setConfigOpen(false)}>
                <X size={24} color="#64748b" />
              </TouchableOpacity>
            </View>

            <View className="space-y-4">
              <View>
                <Text className="text-sm font-medium text-slate-600 mb-1">Adresse IP</Text>
                <TextInput
                  className="bg-slate-50 border border-slate-200 h-12 rounded-xl px-4"
                  value={configIp}
                  onChangeText={setConfigIp}
                  placeholder="192.168.1.100"
                />
              </View>
              <View>
                <Text className="text-sm font-medium text-slate-600 mb-1">Port</Text>
                <TextInput
                  className="bg-slate-50 border border-slate-200 h-12 rounded-xl px-4"
                  value={configPort}
                  onChangeText={setConfigPort}
                  placeholder="3000"
                  keyboardType="numeric"
                />
              </View>
              
              <View className="flex-row gap-3 mt-4">
                <TouchableOpacity 
                  onPress={() => setConfigOpen(false)}
                  className="flex-1 h-12 border border-slate-200 rounded-xl items-center justify-center"
                >
                  <Text className="text-slate-600 font-semibold">Annuler</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  onPress={handleSaveConfig}
                  className="flex-1 h-12 bg-blue-600 rounded-xl items-center justify-center"
                >
                  <Text className="text-white font-semibold">Enregistrer</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};

export default MobileLogin;