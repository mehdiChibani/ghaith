import { Calculator, Check, ChevronDown, Pencil, Plus, Save, Trash2, X, Zap } from "lucide-react-native";
import React, { useState } from "react";
import { ActivityIndicator, Alert, Modal, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";

import MobileLayout from "@/components/MobileLayout";
import {
    useCompteursEnergie,
    useCreateReleveEnergie,
    useDeleteReleveEnergie,
    useInstallationsService,
    useRelevesEnergieByPeriode,
    useUpdateReleveEnergie
} from "@/hooks";
import { authService } from "@/services/auth.service";

// Helper for status styles
const getStatusStyles = (statut: string) => {
  switch (statut) {
    case 'BROUILLON': return "bg-slate-100 text-slate-600";
    case 'DECLOTURÉ': return "bg-red-100 text-red-600";
    case 'VALIDE': 
    case 'VALIDÉ': return "bg-green-100 text-green-600";
    default: return "bg-slate-100 text-slate-600";
  }
};

const MobileRelevesEnergie = () => {
  const { data: installations = [] } = useInstallationsService();
  const { data: compteursEnergie = [] } = useCompteursEnergie();
  const { data: releves = [], isLoading: loadingReleves } = useRelevesEnergieByPeriode();
  const createMutation = useCreateReleveEnergie();
  const updateMutation = useUpdateReleveEnergie();
  const deleteMutation = useDeleteReleveEnergie();
  const user = authService.getCurrentUser();

  // Form States (Simplified for example, keep your existing logic)
  const [addInstId, setAddInstId] = useState("");
  const [addCompteurId, setAddCompteurId] = useState("");
  const [addDateReleve, setAddDateReleve] = useState(new Date().toISOString().split('T')[0]);
  const [addIndexPleine, setAddIndexPleine] = useState("0");
  const [addIndexPointe, setAddIndexPointe] = useState("0");
  const [addIndexCreuse, setAddIndexCreuse] = useState("0");
  const [addIndexReactive, setAddIndexReactive] = useState("0");
  const [addHasEstimation, setAddHasEstimation] = useState(false);

  // Modal/Picker States
  const [activePicker, setActivePicker] = useState<string | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // Logic from your web component
  const handleCompteurChange = (value: string) => {
    setAddCompteurId(value);
    const c = compteursEnergie.find((x) => x.id.toString() === value);
    // ... logic to set default start indexes
  };

  const handleCreate = () => {
    createMutation.mutate({
      cptEnergieId: parseInt(addCompteurId),
      dateReleve: addDateReleve,
      indexPleine: parseFloat(addIndexPleine),
      // ... rest of payload
    });
  };

  // Custom Selection Component (BottomSheet style)
  const PickerModal = ({ visible, title, options, onSelect, onClose }: any) => (
    <Modal visible={visible} transparent animationType="slide">
      <View className="flex-1 justify-end bg-black/50">
        <View className="bg-white rounded-t-3xl p-6 max-h-[80%]">
          <View className="flex-row justify-between items-center mb-4">
            <Text className="text-lg font-bold">{title}</Text>
            <TouchableOpacity onPress={onClose}><X size={24} color="black" /></TouchableOpacity>
          </View>
          <ScrollView>
            {options.map((opt: any) => (
              <TouchableOpacity 
                key={opt.id || opt.value} 
                className="py-4 border-b border-slate-100"
                onPress={() => { onSelect(opt.id?.toString() || opt.value); onClose(); }}
              >
                <Text className="text-base">{opt.label || opt.codeInstallation || opt.codeCompteur}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );

  // Grid component for indexes
  const IndexGrid = ({ label, values, editable, onChange }: any) => (
    <View className="mb-4">
      <Text className="text-xs font-bold text-slate-500 uppercase mb-2 ml-1">{label}</Text>
      <View className="flex-row flex-wrap justify-between">
        {["Pleine", "Pointe", "Creuse", "Réactif"].map((name, i) => (
          <View key={name} className="w-[48%] mb-3">
            <Text className="text-[11px] text-slate-400 mb-1 ml-1">{name}</Text>
            {editable ? (
              <TextInput
                keyboardType="numeric"
                className="bg-slate-50 border border-slate-200 rounded-xl h-10 px-3 text-sm"
                value={values[i].toString()}
                onChangeText={(v) => onChange?.(v, i)}
              />
            ) : (
              <View className="bg-slate-100 rounded-xl h-10 px-3 justify-center">
                <Text className="text-sm text-slate-600">{values[i]}</Text>
              </View>
            )}
          </View>
        ))}
      </View>
    </View>
  );

  return (
    <MobileLayout>
      <ScrollView className="flex-1 px-4 pt-4">
        {/* Page Header */}
        <View className="bg-blue-600 rounded-3xl p-5 flex-row items-center mb-6">
          <View className="w-12 h-12 rounded-2xl bg-white/20 items-center justify-center mr-4">
            <Zap color="white" size={24} />
          </View>
          <View>
            <Text className="text-xl font-bold text-white">Relevés Énergie</Text>
            <Text className="text-blue-100 text-sm">{releves.length} enregistrés</Text>
          </View>
        </View>

        {/* Create Form Card */}
        <View className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm mb-6">
          <View className="flex-row items-center mb-4">
            <Plus size={18} color="#2563eb" />
            <Text className="text-base font-bold ml-2">Nouveau Relevé</Text>
          </View>

          {/* Installation Picker */}
          <Text className="text-xs font-bold text-slate-500 mb-1 ml-1">INSTALLATION</Text>
          <TouchableOpacity 
            onPress={() => setActivePicker("inst")}
            className="flex-row justify-between items-center bg-slate-50 border border-slate-200 h-12 px-4 rounded-xl mb-4"
          >
            <Text className="text-slate-700">
              {installations.find(i => i.id.toString() === addInstId)?.codeInstallation || "Sélectionner"}
            </Text>
            <ChevronDown size={18} color="#94a3b8" />
          </TouchableOpacity>

          {/* Date Input */}
          <Text className="text-xs font-bold text-slate-500 mb-1 ml-1">DATE DU RELEVÉ</Text>
          <TextInput
            className="bg-slate-50 border border-slate-200 h-12 px-4 rounded-xl mb-4"
            value={addDateReleve}
            placeholder="YYYY-MM-DD"
            onChangeText={setAddDateReleve}
          />

          <IndexGrid 
            label="Index de fin (kWh)" 
            editable 
            values={[addIndexPleine, addIndexPointe, addIndexCreuse, addIndexReactive]} 
            onChange={(v: string, i: number) => {
              const setters = [setAddIndexPleine, setAddIndexPointe, setAddIndexCreuse, setAddIndexReactive];
              setters[i](v);
            }}
          />

          {/* Checkbox Equivalent */}
          <TouchableOpacity 
            onPress={() => setAddHasEstimation(!addHasEstimation)}
            className="flex-row items-center py-2 mb-4"
          >
            <View className={`w-5 h-5 rounded border items-center justify-center mr-2 ${addHasEstimation ? 'bg-blue-600 border-blue-600' : 'border-slate-300'}`}>
              {addHasEstimation && <Check size={14} color="white" />}
            </View>
            <Calculator size={16} color="#64748b" />
            <Text className="text-sm text-slate-600 ml-2">Estimation</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            onPress={handleCreate}
            className="bg-blue-600 h-14 rounded-2xl flex-row items-center justify-center"
          >
            {createMutation.isPending ? <ActivityIndicator color="white" /> : (
              <>
                <Save size={20} color="white" />
                <Text className="text-white font-bold ml-2">Enregistrer</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {/* List Section */}
        <Text className="text-lg font-bold text-slate-800 mb-4 ml-1">Relevés Récents</Text>
        {releves.map((r) => (
          <View key={r.id} className="bg-white rounded-2xl p-4 border border-slate-100 mb-3 flex-row justify-between">
            <View className="flex-1">
              <View className="flex-row items-center mb-1">
                <Text className="font-bold text-slate-800 mr-2">Compteur #{r.cptEnergieId}</Text>
                <View className={`px-2 py-0.5 rounded-full ${getStatusStyles(r.statut)}`}>
                  <Text className="text-[10px] font-bold">{r.statut}</Text>
                </View>
              </View>
              <Text className="text-xs text-slate-400 mb-2">{r.dateReleve}</Text>
              <Text className="text-xs text-slate-600">Total: {(r.indexPleine || 0) + (r.indexPointe || 0)} kWh</Text>
            </View>
            
            <View className="flex-row items-center">
              <TouchableOpacity className="p-2 mr-1 bg-slate-50 rounded-lg">
                <Pencil size={16} color="#64748b" />
              </TouchableOpacity>
              <TouchableOpacity 
                onPress={() => Alert.alert("Supprimer", "Confirmer la suppression ?", [{text: "Annuler"}, {text: "Supprimer", style: 'destructive'}])}
                className="p-2 bg-red-50 rounded-lg"
              >
                <Trash2 size={16} color="#ef4444" />
              </TouchableOpacity>
            </View>
          </View>
        ))}
        
        {/* Bottom padding for ScrollView */}
        <View className="h-10" />
      </ScrollView>

      {/* Selection Modals */}
      <PickerModal 
        visible={activePicker === "inst"}
        title="Choisir une Installation"
        options={installations}
        onSelect={setAddInstId}
        onClose={() => setActivePicker(null)}
      />
    </MobileLayout>
  );
};

export default MobileRelevesEnergie;