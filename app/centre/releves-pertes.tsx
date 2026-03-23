import MobileLayout from "@/components/MobileLayout";
import * as DocumentPicker from 'expo-document-picker';
import {
    AlertTriangle,
    Check,
    ChevronDown,
    Pencil,
    Plus,
    Save,
    Timer,
    Trash2,
    X
} from "lucide-react-native";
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

import {
    useAdductions,
    useCreatePerteTechnique,
    useDeletePerteTechnique,
    useInstallationsService,
    usePeriodeActive,
    usePertesTechniquesByPeriode,
    useSecteurs,
    useUpdatePerteTechnique,
    useUploadJustificatif,
} from "@/hooks";
import { authService } from "@/services/auth.service";
import type { Pertes } from "@/types/backend.types";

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

const getStatusBadgeStyle = (statut: string) => {
  switch (statut) {
    case 'BROUILLON': return 'bg-gray-100 text-gray-600';
    case 'DECLOTURÉ': return 'bg-red-100 text-red-600';
    case 'VALIDE': case 'VALIDÉ': return 'bg-green-100 text-green-600';
    default: return 'bg-gray-100 text-gray-600';
  }
};

const MobileRelevesPertes = () => {
  const { data: periodeActive } = usePeriodeActive();
  const { data: pertes = [], isLoading: loadingPertes } = usePertesTechniquesByPeriode();
  const { data: secteurs = [] } = useSecteurs();
  const { data: installations = [] } = useInstallationsService();
  const { data: adductions = [] } = useAdductions();
  
  const createMutation = useCreatePerteTechnique();
  const updateMutation = useUpdatePerteTechnique();
  const deleteMutation = useDeletePerteTechnique();
  const uploadMutation = useUploadJustificatif();
  const user = authService.getCurrentUser();

  // State
  const [addSecteurId, setAddSecteurId] = useState("");
  const [addInstallationId, setAddInstallationId] = useState("");
  const [addAdductionId, setAddAdductionId] = useState("");
  const [addTypePerte, setAddTypePerte] = useState("");
  const [addVolume, setAddVolume] = useState("0");
  const [addDateDebut, setAddDateDebut] = useState("");
  const [addDateFin, setAddDateFin] = useState("");
  const [addDureeInterruption, setAddDureeInterruption] = useState("");
  const [addCause, setAddCause] = useState("");
  const [addTypeCause, setAddTypeCause] = useState("");
  const [addJustificatif, setAddJustificatif] = useState<any>(null);

  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedPerte, setSelectedPerte] = useState<Pertes | null>(null);

  // Logic for Duration (Shared logic remains same as React)
  useEffect(() => {
    if (addDateDebut && addDateFin) {
      const debut = new Date(addDateDebut);
      const fin = new Date(addDateFin);
      if (fin > debut) {
        const diffMs = fin.getTime() - debut.getTime();
        const totalMinutes = Math.floor(diffMs / (1000 * 60));
        setAddDureeInterruption(`${Math.floor(totalMinutes / 60)} h ${totalMinutes % 60} min`);
      } else {
        setAddDureeInterruption("");
      }
    }
  }, [addDateDebut, addDateFin]);

  const handlePickDocument = async () => {
    const result = await DocumentPicker.getDocumentAsync({ type: ["image/*", "application/pdf"] });
    if (!result.canceled) {
      setAddJustificatif(result.assets[0]);
    }
  };

  const handleSubmit = () => {
    createMutation.mutate({
      centreId: null,
      periodeId: null,
      secteurId: addSecteurId ? parseInt(addSecteurId) : null,
      installationId: parseInt(addInstallationId),
      adductionId: addAdductionId ? parseInt(addAdductionId) : null,
      typePerte: addTypePerte,
      volume: parseFloat(addVolume),
      commentaire: "",
      descriptionIncident: addCause || "",
      statutValidation: "BROUILLON",
      dateDebutIncident: addDateDebut,
      dateFinIncident: addDateFin,
      dureeInterruption: addDureeInterruption,
      typeCause: addTypeCause,
      releveParId: user.id,
    }, {
      onSuccess: (data) => {
        if (addJustificatif) {
          // React Native FormData approach
          const formData = new FormData();
          formData.append('file', {
            uri: addJustificatif.uri,
            name: addJustificatif.name,
            type: addJustificatif.mimeType,
          } as any);
          uploadMutation.mutate({ id: data.id, file: formData });
        }
        resetForm();
      },
    });
  };

  const handleDelete = (perte: Pertes) => {
    Alert.alert("Supprimer", "Voulez-vous vraiment supprimer ce relevé ?", [
      { text: "Annuler", style: "cancel" },
      { text: "Supprimer", style: "destructive", onPress: () => deleteMutation.mutate(perte.id) }
    ]);
  };

  const resetForm = () => {
      setAddTypePerte("");
      setAddVolume("0");
      setAddCause("");
      setAddInstallationId("");
      setAddJustificatif(null);
  };

  return (
    <MobileLayout>
      <ScrollView className="flex-1 bg-gray-50 p-4" showsVerticalScrollIndicator={false}>
        
        {/* Header */}
        <View className="flex-row items-center mb-6 bg-primary p-4 rounded-3xl">
          <View className="w-12 h-12 bg-white/20 items-center justify-center rounded-2xl mr-3">
            <AlertTriangle color="white" size={24} />
          </View>
          <View>
            <Text className="text-white font-bold text-xl">Pertes Techniques</Text>
            <Text className="text-white/80">{pertes.length} déclaration(s)</Text>
          </View>
        </View>

        {/* Add Form Section */}
        <View className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100 mb-6">
          <View className="flex-row items-center mb-4">
            <View className="bg-blue-50 p-2 rounded-lg mr-2">
              <Plus size={18} color="#3b82f6" />
            </View>
            <Text className="font-semibold text-lg text-gray-800">Nouvelle Perte</Text>
          </View>

          <View className="space-y-4">
            <Text className="text-gray-600 font-medium ml-1">Installation</Text>
            <MobileSelect
              placeholder="Sélectionner installation"
              items={installations.map(i => ({ label: i.libelleInstallation, value: i.id.toString() }))}
              value={addInstallationId}
              onValueChange={setAddInstallationId}
            />

            <View className="flex-row space-x-3">
               <View className="flex-1">
                 <Text className="text-gray-600 font-medium mb-1">Volume (m³)</Text>
                 <TextInput 
                   keyboardType="numeric" 
                   value={addVolume} 
                   onChangeText={setAddVolume} 
                   className="bg-gray-50 border-gray-200 rounded-xl"
                 />
               </View>
               <View className="flex-1">
                 <Text className="text-gray-600 font-medium mb-1">Type de perte</Text>
                 <MobileSelect
                    value={addTypePerte}
                    onValueChange={setAddTypePerte}
                    items={[
                        { label: 'Lavage', value: 'LAVAGE_RESERVOIR' },
                        { label: 'Casse', value: 'CASSE_CONDUITE' },
                    ]}
                 />
               </View>
            </View>

            {addDureeInterruption ? (
              <View className="flex-row items-center bg-red-50 p-3 rounded-2xl border border-red-100">
                <Timer size={16} color="#ef4444" />
                <Text className="ml-2 text-red-600 font-bold">Durée: {addDureeInterruption}</Text>
              </View>
            ) : null}

            <TouchableOpacity 
              onPress={handlePickDocument}
              className="border-2 border-dashed border-gray-200 p-4 rounded-2xl items-center"
            >
              <Text className="text-gray-500">{addJustificatif ? addJustificatif.name : "Joindre un justificatif"}</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              onPress={handleSubmit}
              className="bg-blue-600 h-14 rounded-2xl flex-row items-center justify-center mt-2"
            >
              <Save size={20} color="white" />
              <Text className="text-white font-bold ml-2 text-lg">Enregistrer</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* List Section */}
        <View className="mb-10">
          <Text className="text-gray-800 font-bold text-lg mb-4">Pertes Récentes</Text>
          
          {loadingPertes ? (
            <ActivityIndicator color="#3b82f6" />
          ) : pertes.map((p) => (
            <View key={p.id} className="bg-white p-4 rounded-2xl mb-3 border border-gray-100 shadow-sm">
              <View className="flex-row justify-between items-start">
                <View className="flex-row items-center">
                  <View className="bg-red-50 p-2 rounded-xl mr-3">
                    <AlertTriangle size={20} color="#ef4444" />
                  </View>
                  <View>
                    <Text className="font-bold text-gray-800 uppercase text-xs">{p.typePerte?.replace(/_/g, ' ')}</Text>
                    <Text className="text-gray-500 text-xs">{p.typeCause}</Text>
                  </View>
                </View>
                <View className={`px-3 py-1 rounded-full ${getStatusBadgeStyle(p.statutValidation)}`}>
                  <Text className="text-[10px] font-bold">{p.statutValidation}</Text>
                </View>
              </View>

              <View className="mt-3 pt-3 border-t border-gray-50 flex-row justify-between items-center">
                <View>
                   <Text className="text-red-500 font-bold">{p.volume} m³</Text>
                   <Text className="text-gray-400 text-[10px]">{p.dateDebutIncident}</Text>
                </View>
                <View className="flex-row space-x-2">
                   <TouchableOpacity onPress={() => handleDelete(p)} className="p-2">
                     <Trash2 size={18} color="#ef4444" />
                   </TouchableOpacity>
                   <TouchableOpacity className="p-2">
                     <Pencil size={18} color="#6b7280" />
                   </TouchableOpacity>
                </View>
              </View>
            </View>
          ))}
        </View>

      </ScrollView>
    </MobileLayout>
  );
};

export default MobileRelevesPertes;