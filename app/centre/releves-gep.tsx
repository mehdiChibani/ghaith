import {
    ChevronDown,
    Clock,
    Pencil,
    Plus,
    Save,
    Settings,
    Trash2
} from "lucide-react-native";
import React, { useMemo, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from "react-native";

// Assuming these hooks work similarly in your RN setup
import {
    useCreateReleveGEP,
    useDeleteReleveGEP,
    useGEPs,
    useInstallationsService,
    useRelevesGEPByPeriode,
    useUpdateReleveGEP,
} from "@/hooks";
import { authService } from "@/services/auth.service";
import type { ReleveGEP } from "@/types/backend.types";

const MobileRelevesGEP = () => {
  const { data: installations = [] } = useInstallationsService();
  const { data: geps = [] } = useGEPs();
  const { data: releves = [], isLoading: loadingReleves } = useRelevesGEPByPeriode();
  
  const createMutation = useCreateReleveGEP();
  const updateMutation = useUpdateReleveGEP();
  const deleteMutation = useDeleteReleveGEP();
  const user = authService.getCurrentUser();

  // --- State Management (Keeping your logic) ---
  const [addInstId, setAddInstId] = useState("");
  const [addGepId, setAddGepId] = useState("");
  const [addIndexFin, setAddIndexFin] = useState("0");
  const [addHeures, setAddHeures] = useState("0");
  const [addDateReleve, setAddDateReleve] = useState(new Date().toISOString().split('T')[0]);
  
  // UI State
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedReleve, setSelectedReleve] = useState<ReleveGEP | null>(null);

  const filteredAddGeps = useMemo(() => 
    addInstId ? geps.filter(g => g.installationId === parseInt(addInstId)) : geps, 
    [geps, addInstId]
  );

  const handleSave = () => {
    if (!addGepId) return Alert.alert("Erreur", "Veuillez choisir un GEP");
    
    createMutation.mutate({
      dateReleve: addDateReleve,
      indexReleve: Number(addIndexFin),
      grpElectropompeId: parseInt(addGepId),
      releveParId: user.id,
      statut: "BROUILLON",
      // ... other fields mapping from your web code
    }, {
      onSuccess: () => {
        Alert.alert("Succès", "Relevé enregistré");
        setAddGepId("");
        setAddIndexFin("0");
      }
    });
  };

  const confirmDelete = (releve: ReleveGEP) => {
    Alert.alert(
      "Supprimer",
      "Voulez-vous vraiment supprimer ce relevé ?",
      [
        { text: "Annuler", style: "cancel" },
        { text: "Supprimer", onPress: () => deleteMutation.mutate(releve.id), style: "destructive" }
      ]
    );
  };

  return (
    <ScrollView className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="bg-primary p-6 rounded-b-3xl">
        <View className="flex-row items-center gap-3">
          <View className="w-12 h-12 rounded-2xl bg-white/20 items-center justify-center">
            <Settings color="white" size={24} />
          </View>
          <View>
            <Text className="text-white text-xl font-bold">Relevés GEP</Text>
            <Text className="text-white/80">{releves.length} relevé(s) enregistré(s)</Text>
          </View>
        </View>
      </View>

      <View className="p-4 space-y-6">
        {/* Form Card */}
        <View className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100">
          <View className="flex-row items-center gap-2 mb-4">
            <Plus size={18} color="#6366f1" />
            <Text className="text-lg font-semibold">Nouveau Relevé</Text>
          </View>

          <View className="space-y-4">
            {/* Simple Picker Mock (Native usually uses a Bottom Sheet or Modal for Select) */}
            <View>
              <Text className="text-gray-500 text-xs font-medium mb-1 ml-1">Installation</Text>
              <TouchableOpacity className="h-12 bg-gray-50 rounded-xl px-4 flex-row items-center justify-between border border-gray-200">
                <Text>{addInstId ? installations.find(i => i.id.toString() === addInstId)?.codeInstallation : "Sélectionner"}</Text>
                <ChevronDown size={16} color="gray" />
              </TouchableOpacity>
            </View>

            <View className="flex-row gap-3">
              <View className="flex-1">
                <Text className="text-gray-500 text-xs font-medium mb-1">Index Fin</Text>
                <TextInput
                  keyboardType="numeric"
                  value={addIndexFin}
                  onChangeText={setAddIndexFin}
                  className="h-12 bg-gray-50 rounded-xl px-4 border border-gray-200"
                />
              </View>
              <View className="flex-1">
                <Text className="text-gray-500 text-xs font-medium mb-1">Heures (h)</Text>
                <TextInput
                  keyboardType="numeric"
                  value={addHeures}
                  onChangeText={setAddHeures}
                  className="h-12 bg-gray-50 rounded-xl px-4 border border-gray-200"
                />
              </View>
            </View>

            <TouchableOpacity 
              onPress={handleSave}
              className="bg-primary h-14 rounded-2xl flex-row items-center justify-center gap-2 mt-2 shadow-lg shadow-primary/30"
            >
              <Save color="white" size={20} />
              <Text className="text-white font-bold text-lg">Enregistrer</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* List Section */}
        <View className="flex-row items-center gap-2 mb-2">
          <Clock size={18} color="#64748b" />
          <Text className="text-gray-600 font-semibold">Relevés Récents</Text>
        </View>

        {loadingReleves ? (
          <ActivityIndicator color="#6366f1" />
        ) : (
          releves.map((r) => (
            <View key={r.id} className="bg-white p-4 rounded-2xl mb-3 border border-gray-100 flex-row justify-between items-center">
              <View className="flex-row gap-3 items-center">
                <View className="w-10 h-10 bg-green-50 rounded-full items-center justify-center">
                  <Settings size={18} color="#10b981" />
                </View>
                <View>
                  <Text className="font-bold text-gray-800">GEP #{r.grpElectropompeId}</Text>
                  <Text className="text-xs text-gray-400">{r.dateReleve}</Text>
                </View>
              </View>

              <View className="flex-row gap-2">
                <TouchableOpacity 
                  onPress={() => confirmDelete(r)}
                  className="w-10 h-10 bg-red-50 rounded-xl items-center justify-center"
                >
                  <Trash2 size={16} color="#ef4444" />
                </TouchableOpacity>
                <TouchableOpacity 
                  onPress={() => { setSelectedReleve(r); setEditDialogOpen(true); }}
                  className="w-10 h-10 bg-blue-50 rounded-xl items-center justify-center"
                >
                  <Pencil size={16} color="#3b82f6" />
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
};

export default MobileRelevesGEP;