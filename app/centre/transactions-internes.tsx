import {
    ArrowRightLeft,
    Calculator,
    ChevronDown,
    Plus,
    Save,
    X
} from "lucide-react-native";
import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Modal,
    Platform,
    ScrollView,
    Switch,
    Text,
    TextInput, TouchableOpacity,
    View
} from "react-native";

// Assuming these hooks are available in your mobile services layer
import {
    useCentresOfProvince,
    useCompteursHydrauliques,
    useCreateTransactionInterne,
    useDeleteTransactionInterne,
    usePeriodeActive,
    useTransactionsInternesByPeriode,
    useUpdateTransactionInterne
} from "@/hooks";
import { authService } from "@/services";

const MobileTransactionsInternes = () => {
  const centreId = authService.getCurrentUser().entiteId;
  const { data: periodeActive } = usePeriodeActive();
  const { data: transactions = [], isLoading: loadingTransactions } = useTransactionsInternesByPeriode();
  const { data: centres = [] } = useCentresOfProvince();
  const { data: compteursHydrauliques = [] } = useCompteursHydrauliques();

  const createMutation = useCreateTransactionInterne();
  const updateMutation = useUpdateTransactionInterne();
  const deleteMutation = useDeleteTransactionInterne();

  // Form States
  const [addCompteurId, setAddCompteurId] = useState("");
  const [addIndexReleve, setAddIndexReleve] = useState("0");
  const [addIndexDebut, setAddIndexDebut] = useState(0);
  const [addEstimation, setAddEstimation] = useState(false);
  const [addVolumeEstime, setAddVolumeEstime] = useState("0");
  const [addDateReleve, setAddDateReleve] = useState(new Date().toISOString().split('T')[0]);
  
  const [isPickerVisible, setPickerVisible] = useState(false);

  // Logic: Volume Calculation
  const addVolumeCede = (parseInt(addIndexReleve) || 0) - addIndexDebut + (addEstimation ? (parseInt(addVolumeEstime) || 0) : 0);

  // Sync Index Debut when counter changes
  useEffect(() => {
    if (!addCompteurId) return;
    const compteur = compteursHydrauliques.find((c) => c.id.toString() === addCompteurId);
    if (compteur) setAddIndexDebut(compteur.indexReleve || 0);
  }, [addCompteurId, compteursHydrauliques]);

  const handleSubmit = () => {
    if (!addCompteurId) {
      Alert.alert("Erreur", "Veuillez sélectionner un centre.");
      return;
    }

    createMutation.mutate({
      centreVendeurId: centreId,
      centreAcheteurId: parseInt(addCompteurId),
      indexReleve: parseInt(addIndexReleve),
      volumeCede: addVolumeCede,
      dateReleve: addDateReleve,
      statutValidation: "BROUILLON",
      estimation: addEstimation,
      volumeEstime: addEstimation ? parseInt(addVolumeEstime) : 0,
      createdAt: new Date().toISOString(),
    }, {
      onSuccess: () => {
        Alert.alert("Succès", "Transaction enregistrée");
        setAddCompteurId("");
        setAddIndexReleve("0");
      }
    });
  };

  const getStatusStyle = (statut: string) => {
    if (statut === 'VALIDE') return "bg-green-100 text-green-700";
    if (statut === 'DECLOTURÉ') return "bg-red-100 text-red-700";
    return "bg-amber-100 text-amber-700";
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1 bg-slate-50"
    >
      <ScrollView className="flex-1 px-4 py-6">
        {/* Header */}
        <View className="flex-row items-center bg-indigo-600 p-4 rounded-3xl mb-6 shadow-sm">
          <View className="bg-white/20 p-2 rounded-xl mr-3">
            <ArrowRightLeft color="white" size={24} />
          </View>
          <View>
            <Text className="text-white font-bold text-lg">Transactions Internes</Text>
            <Text className="text-indigo-100 text-xs">{transactions.length} enregistrements</Text>
          </View>
        </View>

        {/* Form Card */}
        <View className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100 mb-6">
          <View className="flex-row items-center mb-4">
            <Plus size={18} color="#4f46e5" className="mr-2" />
            <Text className="font-bold text-slate-800">Nouvelle Saisie</Text>
          </View>

          {/* Custom Select Trigger */}
          <Text className="text-slate-500 text-xs font-bold mb-2 ml-1">COMPTEUR DESTINATION</Text>
          <TouchableOpacity 
            onPress={() => setPickerVisible(true)}
            className="flex-row items-center justify-between bg-slate-50 border border-slate-200 h-14 px-4 rounded-2xl mb-4"
          >
            <Text className={addCompteurId ? "text-slate-900" : "text-slate-400"}>
              {addCompteurId 
                ? centres.find(c => c.id.toString() === addCompteurId)?.nomCentre 
                : "Sélectionner un centre"}
            </Text>
            <ChevronDown size={20} color="#94a3b8" />
          </TouchableOpacity>

          <View className="flex-row gap-3 mb-4">
            <View className="flex-1">
              <Text className="text-slate-500 text-xs font-bold mb-2 ml-1">INDEX DÉBUT</Text>
              <View className="bg-slate-100 h-12 rounded-xl items-center justify-center border border-slate-200">
                <Text className="text-slate-600 font-bold">{addIndexDebut}</Text>
              </View>
            </View>
            <View className="flex-1">
              <Text className="text-slate-500 text-xs font-bold mb-2 ml-1">INDEX FIN</Text>
              <TextInput 
                keyboardType="numeric"
                value={addIndexReleve}
                onChangeText={setAddIndexReleve}
                className="bg-slate-50 h-12 rounded-xl px-4 border border-slate-200 text-center font-bold text-indigo-600"
              />
            </View>
          </View>

          {/* Estimation Toggle */}
          <View className="flex-row items-center justify-between bg-indigo-50/50 p-3 rounded-2xl mb-4">
            <View className="flex-row items-center">
              <Calculator size={18} color="#4f46e5" className="mr-2" />
              <Text className="text-indigo-900 font-medium">Estimation</Text>
            </View>
            <Switch 
              value={addEstimation} 
              onValueChange={setAddEstimation}
              trackColor={{ false: "#cbd5e1", true: "#818cf8" }}
              thumbColor={addEstimation ? "#4f46e5" : "#f1f5f9"}
            />
          </View>

          {addEstimation && (
            <View className="mb-4 animate-in fade-in">
              <Text className="text-slate-500 text-xs font-bold mb-2 ml-1">VOLUME ESTIMÉ (M³)</Text>
              <TextInput 
                keyboardType="numeric"
                value={addVolumeEstime}
                onChangeText={setAddVolumeEstime}
                className="bg-white h-12 rounded-xl px-4 border border-amber-200 text-amber-700 font-bold"
              />
            </View>
          )}

          {/* Result & Submit */}
          <View className="flex-row items-center justify-between mt-2 pt-4 border-t border-slate-50">
            <View>
              <Text className="text-slate-400 text-[10px] font-bold uppercase">Volume Total</Text>
              <Text className="text-2xl font-black text-indigo-600">{addVolumeCede} m³</Text>
            </View>
            <TouchableOpacity 
              onPress={handleSubmit}
              className="bg-indigo-600 px-6 h-12 rounded-2xl flex-row items-center shadow-md shadow-indigo-200"
            >
              <Save size={18} color="white" className="mr-2" />
              <Text className="text-white font-bold">Enregistrer</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* History List */}
        <Text className="text-slate-800 font-bold text-lg mb-4 ml-1">Historique Récent</Text>
        {loadingTransactions ? (
          <ActivityIndicator color="#4f46e5" />
        ) : (
          transactions.map((tx) => (
            <View key={tx.id} className="bg-white rounded-2xl p-4 mb-3 border border-slate-100 flex-row items-center">
              <View className="bg-slate-50 p-3 rounded-full mr-4">
                <ArrowRightLeft size={20} color="#64748b" />
              </View>
              <View className="flex-1">
                <View className="flex-row justify-between items-start">
                  <Text className="font-bold text-slate-800 text-sm" numberOfLines={1}>
                    Vers {centres.find(c => c.id === tx.centreAcheteurId)?.nomCentre || "Centre"}
                  </Text>
                  <View className={`px-2 py-0.5 rounded-md ${getStatusStyle(tx.statutValidation)}`}>
                    <Text className="text-[10px] font-bold">{tx.statutValidation}</Text>
                  </View>
                </View>
                <Text className="text-indigo-600 font-bold text-base">{tx.volumeCede} m³</Text>
                <Text className="text-slate-400 text-[10px] mt-1">
                  {new Date(tx.dateReleve).toLocaleDateString()} • Index: {tx.indexReleve}
                </Text>
              </View>
            </View>
          ))
        )}
        <View className="h-10" />
      </ScrollView>

      {/* Modal for Centre Selection */}
      <Modal visible={isPickerVisible} transparent animationType="slide">
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-3xl p-6 h-1/2">
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-lg font-bold">Sélectionner un centre</Text>
              <TouchableOpacity onPress={() => setPickerVisible(false)}>
                <X size={24} color="#64748b" />
              </TouchableOpacity>
            </View>
            <ScrollView>
              {centres.map((centre) => (
                <TouchableOpacity 
                  key={centre.id}
                  onPress={() => {
                    setAddCompteurId(centre.id.toString());
                    setPickerVisible(false);
                  }}
                  className="py-4 border-b border-slate-50"
                >
                  <Text className="text-slate-700 text-base">{centre.nomCentre}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
};

export default MobileTransactionsInternes;