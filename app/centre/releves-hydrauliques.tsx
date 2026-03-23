import MobileLayout from "@/components/MobileLayout";
import {
    useCompteursHydrauliques,
    useCreateReleveHydraulique,
    useDeleteReleveHydraulique,
    useInstallationsService,
    useRelevesHydrauliquesByPeriode,
    useUpdateReleveHydraulique,
} from "@/hooks";
import { useEstimationBlocked } from "@/hooks/useEstimationCheck";
import { authService } from "@/services/auth.service";
import type { ReleveHydraulique } from "@/types/backend.types";
import {
    Calculator,
    Check,
    ChevronDown,
    Droplets,
    Pencil,
    Plus,
    Save,
    Trash2,
    X
} from "lucide-react-native";
import React, { useCallback, useMemo, useState } from "react";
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

// --- Custom Reusable Components for Mobile ---

const MobileSelect = ({ label, value, options, onValueChange, placeholder, disabled = false }: any) => {
  const [open, setOpen] = useState(false);
  const selectedLabel = options.find((o: any) => o.value === value)?.label || placeholder;

  return (
    <View className="mb-4">
      <Text className="text-slate-500 text-xs font-bold mb-1 ml-1 uppercase">{label}</Text>
      <TouchableOpacity 
        disabled={disabled}
        onPress={() => setOpen(true)}
        className={`flex-row justify-between items-center h-12 px-4 rounded-xl border border-slate-200 bg-white ${disabled ? 'opacity-50' : ''}`}
      >
        <Text className="text-slate-700">{selectedLabel}</Text>
        <ChevronDown size={18} color="#64748b" />
      </TouchableOpacity>

      <Modal visible={open} animationType="slide" transparent>
        <View className="flex-1 justify-end bg-black/50">
          <View className="bg-white rounded-t-3xl p-6 max-h-[70%]">
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-lg font-bold">{label}</Text>
              <TouchableOpacity onPress={() => setOpen(false)}><X size={24} color="#000" /></TouchableOpacity>
            </View>
            <ScrollView>
              {options.map((opt: any) => (
                <TouchableOpacity 
                  key={opt.value} 
                  className="py-4 border-b border-slate-100 flex-row justify-between items-center"
                  onPress={() => { onValueChange(opt.value); setOpen(false); }}
                >
                  <Text className="text-base text-slate-700">{opt.label}</Text>
                  {value === opt.value && <Check size={20} color="#2563eb" />}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const MobileRelevesHydrauliques = () => {
  const { data: installations = [] } = useInstallationsService();
  const { data: allCompteursHydrauliques = [] } = useCompteursHydrauliques();
  const { data: releves = [], isLoading: loadingReleves } = useRelevesHydrauliquesByPeriode();
  const createMutation = useCreateReleveHydraulique();
  const updateMutation = useUpdateReleveHydraulique();
  const deleteMutation = useDeleteReleveHydraulique();
  const user = authService.getCurrentUser();

  const filteredCompteurs = allCompteursHydrauliques.filter((c) => c.typeComptage !== "CESSION");

  // Form States
  const [addInstId, setAddInstId] = useState("");
  const [addIndexDebut, setAddIndexDebut] = useState(0);
  const [addIndexFin, setAddIndexFin] = useState("");
  const [addCompteurId, setAddCompteurId] = useState("");
  const [addDateReleve, setAddDateReleve] = useState(new Date().toISOString().split('T')[0]);
  const [addEstimation, setAddEstimation] = useState(false);
  const [addVolumeEstime, setAddVolumeEstime] = useState("");

  // Logic
  const isEstimatedFn = useCallback((r: ReleveHydraulique) => !!r.estimation, []);
  const getPeriodeIdFn = useCallback((r: ReleveHydraulique) => r.periodeId, []);
  const addEstimationCheck = useEstimationBlocked(releves, "cptHydrauliqueId", addCompteurId, isEstimatedFn, getPeriodeIdFn);

  const addVolumeM3 = useMemo(() => {
    return (Number(addIndexFin) || 0) - addIndexDebut + (addEstimation ? (Number(addVolumeEstime) || 0) : 0);
  }, [addIndexFin, addIndexDebut, addEstimation, addVolumeEstime]);

  const handleCompteurChange = (value: string) => {
    setAddCompteurId(value);
    const c = filteredCompteurs.find((x) => x.id.toString() === value);
    if (c) setAddIndexDebut(c.indexReleve ?? 0);
  };

  const handleCreate = () => {
    if (addVolumeM3 < 0) {
      Alert.alert("Erreur", "L'index final doit être supérieur à l'index initial.");
      return;
    }
    createMutation.mutate({
      cptHydrauliqueId: parseInt(addCompteurId),
      dateReleve: addDateReleve,
      indexReleve: Number(addIndexFin),
      volumeCalcule: addVolumeM3,
      statut: "BROUILLON",
      releveParId: user.id,
      // ... rest of payload
    });
  };

  return (
    <MobileLayout>
      <ScrollView className="flex-1 bg-slate-50" contentContainerStyle={{ padding: 20 }}>
        {/* Header */}
        <View className="bg-blue-600 rounded-3xl p-6 flex-row items-center mb-6 shadow-lg shadow-blue-200">
          <View className="w-12 h-12 rounded-2xl bg-white/20 items-center justify-center mr-4">
            <Droplets color="white" size={24} />
          </View>
          <View>
            <Text className="text-white text-xl font-bold">Relevés Hydrauliques</Text>
            <Text className="text-blue-100">{releves.length} relevé(s) enregistré(s)</Text>
          </View>
        </View>

        {/* Form Card */}
        <View className="bg-white rounded-3xl p-5 border border-slate-100 mb-6 shadow-sm">
          <View className="flex-row items-center mb-5">
            <Plus size={20} color="#2563eb" />
            <Text className="text-lg font-bold ml-2 text-slate-800">Nouveau Relevé</Text>
          </View>

          <MobileSelect
            label="Installation"
            value={addInstId}
            onValueChange={(v: string) => { setAddInstId(v); setAddCompteurId(""); }}
            options={installations.map(i => ({ label: i.codeInstallation, value: i.id.toString() }))}
            placeholder="Choisir l'installation"
          />

          <MobileSelect
            label="Compteur"
            value={addCompteurId}
            disabled={!addInstId}
            onValueChange={handleCompteurChange}
            options={filteredCompteurs
              .filter(c => c.installationId.toString() === addInstId)
              .map(c => ({ label: `${c.codeCompteur} (${c.typeComptage})`, value: c.id.toString() }))}
            placeholder="Choisir le compteur"
          />

          <View className="flex-row justify-between mb-4">
            <View className="w-[30%]">
              <Text className="text-slate-500 text-[10px] font-bold mb-1 uppercase">Index Début</Text>
              <View className="bg-slate-100 h-10 rounded-xl items-center justify-center border border-slate-200">
                <Text className="text-slate-600 font-bold">{addIndexDebut}</Text>
              </View>
            </View>
            <View className="w-[35%]">
              <Text className="text-slate-500 text-[10px] font-bold mb-1 uppercase">Index Fin</Text>
              <TextInput 
                keyboardType="numeric"
                value={addIndexFin.toString()}
                onChangeText={setAddIndexFin}
                className="bg-white h-10 rounded-xl border border-blue-200 text-center font-bold text-blue-600"
              />
            </View>
            <View className="w-[30%]">
              <Text className="text-slate-500 text-[10px] font-bold mb-1 uppercase">Vol (m³)</Text>
              <View className="bg-blue-50 h-10 rounded-xl items-center justify-center border border-blue-100">
                <Text className="text-blue-700 font-bold">{Math.max(0, addVolumeM3)}</Text>
              </View>
            </View>
          </View>

          {/* Estimation Section */}
          <TouchableOpacity 
            disabled={addEstimationCheck.blocked}
            onPress={() => setAddEstimation(!addEstimation)}
            className={`flex-row items-center p-3 rounded-xl mb-4 ${addEstimation ? 'bg-amber-50 border border-amber-100' : 'bg-slate-50 border border-slate-100'}`}
          >
            <View className={`w-5 h-5 rounded border items-center justify-center mr-3 ${addEstimation ? 'bg-amber-500 border-amber-500' : 'bg-white border-slate-300'}`}>
              {addEstimation && <Check size={14} color="white" />}
            </View>
            <Calculator size={16} color={addEstimation ? "#d97706" : "#64748b"} />
            <Text className={`ml-2 text-sm font-medium ${addEstimation ? 'text-amber-700' : 'text-slate-600'}`}>Estimation</Text>
          </TouchableOpacity>

          {addEstimation && (
            <View className="bg-amber-50/50 p-4 rounded-2xl border border-amber-100 mb-4 animate-in fade-in">
               <TextInput 
                placeholder="Volume estimé (m³)"
                keyboardType="numeric"
                value={addVolumeEstime}
                onChangeText={setAddVolumeEstime}
                className="bg-white h-12 rounded-xl border border-amber-200 px-4 mb-2"
              />
            </View>
          )}

          <TouchableOpacity 
            onPress={handleCreate}
            disabled={createMutation.isPending || !addCompteurId}
            className="bg-blue-600 h-14 rounded-2xl flex-row items-center justify-center shadow-md shadow-blue-300"
          >
            {createMutation.isPending ? <ActivityIndicator color="white" /> : (
              <>
                <Save size={20} color="white" />
                <Text className="text-white font-bold text-lg ml-2">Enregistrer</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {/* List Section */}
        <Text className="text-slate-800 text-lg font-bold mb-4">Relevés Récents</Text>
        {releves.map((r) => (
          <View key={r.id} className="bg-white rounded-2xl p-4 border border-slate-100 mb-3 shadow-sm">
            <View className="flex-row justify-between items-start">
              <View className="flex-row items-center flex-1">
                <View className="w-10 h-10 rounded-full bg-blue-50 items-center justify-center">
                  <Droplets size={18} color="#3b82f6" />
                </View>
                <View className="ml-3">
                  <Text className="font-bold text-slate-800">Compteur #{r.cptHydrauliqueId}</Text>
                  <Text className="text-slate-400 text-xs">{new Date(r.dateReleve).toLocaleDateString()}</Text>
                </View>
              </View>
              <View className="bg-slate-100 px-3 py-1 rounded-full">
                <Text className="text-[10px] font-bold text-slate-500 uppercase">{r.statut}</Text>
              </View>
            </View>
            
            <View className="mt-4 flex-row justify-between items-center border-t border-slate-50 pt-3">
              <View>
                <Text className="text-slate-400 text-[10px] uppercase font-bold">Consommation</Text>
                <Text className="text-blue-600 font-bold text-base">{r.volumeCalcule} m³</Text>
              </View>
              <View className="flex-row">
                <TouchableOpacity className="p-2 bg-slate-50 rounded-lg mr-2">
                  <Pencil size={16} color="#64748b" />
                </TouchableOpacity>
                <TouchableOpacity className="p-2 bg-red-50 rounded-lg">
                  <Trash2 size={16} color="#ef4444" />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        ))}
        
        {/* Footer padding for ScrollView */}
        <View className="h-10" />
      </ScrollView>
    </MobileLayout>
  );
};

export default MobileRelevesHydrauliques;