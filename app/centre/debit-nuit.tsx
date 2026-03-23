import {
    ChevronDown,
    Clock,
    Moon,
    Pencil,
    Plus,
    Save,
    Trash2,
    X
} from "lucide-react-native";
import React, { useState } from "react";
import {
    ActivityIndicator, Alert,
    KeyboardAvoidingView,
    Modal,
    Platform,
    ScrollView,
    Text,
    TextInput, TouchableOpacity,
    View
} from "react-native";

// Services & Hooks
import { useInstallationsService } from "@/hooks";
import { useCreateDebitNuit, useDebitsNuit, useDeleteDebitNuit, useUpdateDebitNuit } from "@/hooks/useDebitsNuit";
import { usePeriodeActive } from "@/hooks/usePeriodes";
import { authService } from "@/services/auth.service";

const MobileDebitNuit = () => {
  const { data: periodeActive } = usePeriodeActive();
  const { data: installations = [] } = useInstallationsService();
  const { data: debitsNuit = [], isLoading } = useDebitsNuit(periodeActive?.id?.toString());
  const user = authService.getCurrentUser();

  const createMutation = useCreateDebitNuit();
  const updateMutation = useUpdateDebitNuit();
  const deleteMutation = useDeleteDebitNuit();

  // Add Form State
  const [addInstId, setAddInstId] = useState("");
  const [addDate, setAddDate] = useState(new Date().toISOString().split('T')[0]);
  const [addDuree, setAddDuree] = useState("");
  const [addDebit, setAddDebit] = useState("");
  const [addCommentaire, setAddCommentaire] = useState("");
  
  const [isPickerVisible, setPickerVisible] = useState(false);

  // Volume Calculation
  const estimatedVolume = (parseFloat(addDuree) || 0) * (parseFloat(addDebit) || 0);

  const handleSubmit = () => {
    if (!addInstId || !addDate || !addDuree || !addDebit || !periodeActive || !user) {
      Alert.alert("Champs manquants", "Veuillez remplir tous les champs obligatoires.");
      return;
    }

    createMutation.mutate({
      installationId: parseInt(addInstId),
      dateMesure: addDate,
      duree: parseFloat(addDuree),
      debit: parseFloat(addDebit),
      commentaire: addCommentaire,
      centreId: user.entiteId,
      periodeId: periodeActive.id,
      releveParId: user.id,
      statut: "BROUILLON",
      createdAt: new Date().toISOString(),
    }, { 
      onSuccess: () => {
        setAddInstId(""); setAddDuree(""); setAddDebit(""); setAddCommentaire("");
        Alert.alert("Succès", "Mesure enregistrée.");
      } 
    });
  };

  const confirmDelete = (id: number) => {
    Alert.alert(
      "Supprimer",
      "Voulez-vous vraiment supprimer cette mesure ?",
      [
        { text: "Annuler", style: "cancel" },
        { text: "Supprimer", style: "destructive", onPress: () => deleteMutation.mutate(id) }
      ]
    );
  };

  const getStatusColor = (statut: string) => {
    if (statut === 'VALIDE' || statut === 'VALIDÉ') return "bg-green-100 text-green-700";
    return "bg-amber-100 text-amber-700";
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1 bg-slate-50"
    >
      <ScrollView className="flex-1 px-4 py-6">
        {/* Header */}
        <View className="bg-slate-900 p-5 rounded-3xl mb-6 flex-row items-center shadow-lg shadow-black/20">
          <View className="bg-indigo-500 p-2.5 rounded-2xl mr-4">
            <Moon color="white" size={24} />
          </View>
          <View>
            <Text className="text-white font-bold text-lg">Débit de Nuit</Text>
            <Text className="text-slate-400 text-xs">
              Période: {periodeActive ? `${periodeActive.mois}/${periodeActive.annee}` : "Chargement..."}
            </Text>
          </View>
        </View>

        {/* Add Form Section */}
        <View className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100 mb-6">
          <View className="flex-row items-center mb-5">
            <Plus size={18} color="#6366f1" />
            <Text className="font-bold text-slate-800 ml-2">Nouveau relevé</Text>
          </View>

          <View className="space-y-4">
            {/* Installation Picker */}
            <View>
              <Text className="text-slate-500 text-[10px] font-black uppercase mb-2 ml-1">Installation</Text>
              <TouchableOpacity 
                onPress={() => setPickerVisible(true)}
                className="flex-row items-center justify-between bg-slate-50 border border-slate-200 h-14 px-4 rounded-2xl"
              >
                <Text className={addInstId ? "text-slate-900" : "text-slate-400"}>
                  {addInstId 
                    ? installations.find(i => i.id.toString() === addInstId)?.codeInstallation 
                    : "Choisir une installation"}
                </Text>
                <ChevronDown size={20} color="#94a3b8" />
              </TouchableOpacity>
            </View>

            {/* Numeric Inputs */}
            <View className="flex-row gap-3">
              <View className="flex-1">
                <Text className="text-slate-500 text-[10px] font-black uppercase mb-2 ml-1">Durée (min)</Text>
                <TextInput 
                  keyboardType="numeric"
                  placeholder="ex: 5"
                  value={addDuree}
                  onChangeText={setAddDuree}
                  className="bg-slate-50 h-14 rounded-2xl px-4 border border-slate-200 font-bold"
                />
              </View>
              <View className="flex-1">
                <Text className="text-slate-500 text-[10px] font-black uppercase mb-2 ml-1">Débit (l/s)</Text>
                <TextInput 
                  keyboardType="numeric"
                  placeholder="ex: 12.5"
                  value={addDebit}
                  onChangeText={setAddDebit}
                  className="bg-slate-50 h-14 rounded-2xl px-4 border border-slate-200 font-bold"
                />
              </View>
            </View>

            {/* Live Volume Result */}
            {(addDuree && addDebit) ? (
              <View className="bg-indigo-50 border border-indigo-100 p-4 rounded-2xl flex-row items-center justify-between">
                <View>
                  <Text className="text-indigo-400 text-[10px] font-bold uppercase">Volume Estimé</Text>
                  <Text className="text-xl font-black text-indigo-700">{estimatedVolume.toFixed(2)} m³</Text>
                </View>
                <View className="bg-indigo-600/10 p-2 rounded-full">
                  <Moon size={20} color="#4f46e5" />
                </View>
              </View>
            ) : null}

            <TouchableOpacity 
              onPress={handleSubmit}
              disabled={createMutation.isPending}
              className="bg-indigo-600 h-14 rounded-2xl flex-row items-center justify-center shadow-md shadow-indigo-200"
            >
              {createMutation.isPending ? (
                <ActivityIndicator color="white" />
              ) : (
                <>
                  <Save size={20} color="white" className="mr-2" />
                  <Text className="text-white font-bold">Enregistrer la mesure</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* List Section */}
        <View className="flex-row items-center justify-between mb-4 ml-1">
          <Text className="text-slate-800 font-bold text-lg">Mesures Récentes</Text>
          <Clock size={18} color="#94a3b8" />
        </View>

        {isLoading ? (
          <ActivityIndicator color="#6366f1" />
        ) : (
          debitsNuit.map((item) => (
            <View key={item.id} className="bg-white rounded-2xl p-4 mb-3 border border-slate-100">
              <View className="flex-row justify-between items-start mb-3">
                <View className="flex-row items-center">
                  <View className="bg-slate-100 p-2 rounded-xl mr-3">
                    <Moon size={16} color="#475569" />
                  </View>
                  <View>
                    <Text className="font-bold text-slate-800">
                      {installations.find(i => i.id === item.installationId)?.codeInstallation || "Inst."}
                    </Text>
                    <Text className="text-[10px] text-slate-400">
                      {new Date(item.dateMesure).toLocaleDateString()}
                    </Text>
                  </View>
                </View>
                <View className={`px-2 py-1 rounded-lg ${getStatusColor(item.statut)}`}>
                  <Text className="text-[10px] font-bold">{item.statut}</Text>
                </View>
              </View>

              <View className="flex-row justify-between bg-slate-50 p-3 rounded-xl mb-3">
                <View className="items-center">
                  <Text className="text-[9px] text-slate-400 font-bold uppercase">Durée</Text>
                  <Text className="text-slate-700 font-bold">{item.duree} min</Text>
                </View>
                <View className="items-center">
                  <Text className="text-[9px] text-slate-400 font-bold uppercase">Débit</Text>
                  <Text className="text-slate-700 font-bold">{item.debit} l/s</Text>
                </View>
                <View className="items-center">
                  <Text className="text-[9px] text-indigo-400 font-bold uppercase">Volume</Text>
                  <Text className="text-indigo-600 font-black">{(item.duree * item.debit).toFixed(1)} l</Text>
                </View>
              </View>

              {(item.statut === 'BROUILLON' || item.statut === 'DECLOTURÉ') && (
                <View className="flex-row justify-end gap-2 border-t border-slate-50 pt-3">
                  <TouchableOpacity className="bg-slate-50 p-2 rounded-lg">
                    <Pencil size={16} color="#64748b" />
                  </TouchableOpacity>
                  <TouchableOpacity 
                    onPress={() => confirmDelete(item.id)}
                    className="bg-red-50 p-2 rounded-lg"
                  >
                    <Trash2 size={16} color="#ef4444" />
                  </TouchableOpacity>
                </View>
              )}
            </View>
          ))
        )}
        <View className="h-20" />
      </ScrollView>

      {/* Installation Picker Modal */}
      <Modal visible={isPickerVisible} transparent animationType="slide">
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-3xl p-6 h-1/2">
            <View className="flex-row justify-between items-center mb-6">
              <Text className="text-xl font-bold">Installation</Text>
              <TouchableOpacity onPress={() => setPickerVisible(false)}>
                <X size={24} color="#64748b" />
              </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              {installations.map((i) => (
                <TouchableOpacity 
                  key={i.id}
                  onPress={() => {
                    setAddInstId(i.id.toString());
                    setPickerVisible(false);
                  }}
                  className="py-4 border-b border-slate-50 flex-row justify-between items-center"
                >
                  <Text className="text-slate-700 text-lg">{i.codeInstallation}</Text>
                  <Text className="text-slate-400 text-xs">{i.typeInstallation}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
};

export default MobileDebitNuit;