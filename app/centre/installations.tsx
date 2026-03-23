import MobileLayout from "@/components/MobileLayout";
import {
    useAdductions, useCompteursHydrauliques,
    useCompteursSortie,
    useCreateReactif,
    useDeleteReactif,
    useInstallationsService,
    usePeriodes,
    useReactifs,
    useRessources,
    useUpdateReactif
} from "@/hooks";
import {
    Beaker,
    ChevronDown,
    ChevronUp,
    Droplets,
    Pencil,
    Plus,
    Trash2
} from "lucide-react-native";
import React, { useMemo, useState } from "react";
import {
    Alert,
    Modal,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from "react-native";

const Installations = () => {
  const [activeTab, setActiveTab] = useState("adductions");
  const [expandedAdduction, setExpandedAdduction] = useState<number | null>(null);

  // Data Fetching
  const { data: adductions = [], isLoading: loadingAdductions } = useAdductions();
  const { data: compteursHydrauliques = [], isLoading: loadingCompteursHyd } = useCompteursHydrauliques();
  const { data: reactifs = [], isLoading: loadingReactifs } = useReactifs();
  const { data: installations = [] } = useInstallationsService();
  const { data: ressources = [] } = useRessources();
  const { data: periodes = [] } = usePeriodes();
  const { data: allSorties = [] } = useCompteursSortie();

  // Mutations
  const createMutation = useCreateReactif();
  const updateMutation = useUpdateReactif();
  const deleteMutation = useDeleteReactif();

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [formData, setFormData] = useState({
    installationId: "",
    periodeId: "",
    code: "",
    nom: "",
    quantite: "",
    date: ""
  });

  // Mappers (useMemo)
  const installationsMap = useMemo(() => 
    Object.fromEntries(installations.map(i => [i.id, i.libelleInstallation])), 
  [installations]);

  const sortedPeriodes = useMemo(() => 
    [...periodes].sort((a, b) => b.annee - a.annee || b.mois - a.mois), 
  [periodes]);

  // Actions
  const handleSaveReactif = () => {
    const payload = {
      installationId: Number(formData.installationId),
      periodeId: Number(formData.periodeId),
      codeReactif: formData.code,
      nomReactif: formData.nom,
      quantiteConsommee: parseFloat(formData.quantite),
      dateUtilisation: formData.date,
    };

    if (editingItem) {
      updateMutation.mutate({ id: editingItem.id, payload }, { onSuccess: closeModal });
    } else {
      createMutation.mutate(payload, { onSuccess: closeModal });
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingItem(null);
    setFormData({ installationId: "", periodeId: "", code: "", nom: "", quantite: "", date: "" });
  };

  const confirmDelete = (id: number) => {
    Alert.alert("Supprimer", "Voulez-vous supprimer ce réactif ?", [
      { text: "Annuler", style: "cancel" },
      { text: "Supprimer", style: "destructive", onPress: () => deleteMutation.mutate(id) }
    ]);
  };

  // UI Components
  const TabButton = ({ id, label }: { id: string, label: string }) => (
    <TouchableOpacity 
      onPress={() => setActiveTab(id)}
      className={`flex-1 py-3 items-center border-b-2 ${activeTab === id ? 'border-blue-600' : 'border-transparent'}`}
    >
      <Text className={`text-[11px] font-bold ${activeTab === id ? 'text-blue-600' : 'text-slate-500'}`}>
        {label}
      </Text>
    </TouchableOpacity>
  );

  return (
    <MobileLayout>
      <View className="flex-1 px-4">
        <Text className="text-xl font-bold py-4">Installations</Text>

        {/* Custom Tabs */}
        <View className="flex-row bg-white rounded-t-xl border-b border-slate-100">
          <TabButton id="adductions" label="ADDUCT." />
          <TabButton id="hydrauliques" label="HYD." />
          <TabButton id="energie" label="ÉNERG." />
          <TabButton id="reactifs" label="RÉACT." />
        </View>

        <ScrollView showsVerticalScrollIndicator={false} className="pt-4">
          {activeTab === "adductions" && (
            <View className="space-y-3 pb-10">
              {adductions.map((item) => (
                <View key={item.id} className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm">
                  <View className="flex-row justify-between items-start mb-2">
                    <View className="flex-row items-center flex-1">
                      <Droplets size={18} color="#3b82f6" />
                      <View className="ml-2">
                        <Text className="font-bold text-slate-900">{item.nomAdduction}</Text>
                        <Text className="text-[10px] text-slate-500">{item.codeAdduction}</Text>
                      </View>
                    </View>
                    <View className="bg-green-50 px-2 py-1 rounded-md">
                      <Text className="text-[10px] text-green-700 font-bold uppercase">{item.statut}</Text>
                    </View>
                  </View>

                  <View className="flex-row justify-between border-t border-slate-50 pt-2">
                    <Text className="text-xs text-slate-400">Installation</Text>
                    <Text className="text-xs font-medium text-slate-700">{installationsMap[item.installationId] || 'N/A'}</Text>
                  </View>

                  {/* Collapsible Sorties */}
                  <TouchableOpacity 
                    onPress={() => setExpandedAdduction(expandedAdduction === item.id ? null : item.id)}
                    className="mt-3 flex-row justify-between items-center bg-slate-50 p-2 rounded-lg"
                  >
                    <Text className="text-xs font-semibold text-slate-600">Sorties</Text>
                    {expandedAdduction === item.id ? <ChevronUp size={16} color="#64748b" /> : <ChevronDown size={16} color="#64748b" />}
                  </TouchableOpacity>
                  
                  {expandedAdduction === item.id && (
                    <View className="mt-2 space-y-1">
                      <Text className="text-[10px] text-center text-slate-400 italic">Détails des compteurs de sortie...</Text>
                    </View>
                  )}
                </View>
              ))}
            </View>
          )}

          {activeTab === "reactifs" && (
            <View className="space-y-3 pb-10">
              <TouchableOpacity 
                onPress={() => setIsModalOpen(true)}
                className="bg-blue-600 flex-row items-center justify-center p-3 rounded-xl mb-2"
              >
                <Plus size={18} color="white" />
                <Text className="text-white font-bold ml-2">Ajouter un Réactif</Text>
              </TouchableOpacity>

              {reactifs.map((r) => (
                <View key={r.id} className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm">
                  <View className="flex-row justify-between items-center mb-3">
                    <View className="flex-row items-center">
                      <Beaker size={18} color="#3b82f6" />
                      <Text className="ml-2 font-bold text-slate-900">{r.nomReactif}</Text>
                    </View>
                    <View className="flex-row gap-x-2">
                      <TouchableOpacity onPress={() => { setEditingItem(r); setIsModalOpen(true); }} className="p-2 bg-slate-50 rounded-full">
                        <Pencil size={14} color="#64748b" />
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => confirmDelete(r.id)} className="p-2 bg-red-50 rounded-full">
                        <Trash2 size={14} color="#ef4444" />
                      </TouchableOpacity>
                    </View>
                  </View>
                  <View className="flex-row justify-between items-end">
                    <View>
                      <Text className="text-[10px] text-slate-400 uppercase font-bold tracking-tighter">Consommation</Text>
                      <Text className="text-lg font-black text-blue-600">{r.quantiteConsommee} Kg</Text>
                    </View>
                    <Text className="text-[10px] text-slate-500">{r.dateUtilisation}</Text>
                  </View>
                </View>
              ))}
            </View>
          )}
        </ScrollView>
      </View>

      {/* Reactif Form Modal */}
      <Modal visible={isModalOpen} animationType="slide" transparent={true}>
        <View className="flex-1 justify-end bg-black/50">
          <View className="bg-white rounded-t-3xl p-6 h-[80%]">
            <Text className="text-lg font-bold mb-4">{editingItem ? "Modifier" : "Ajouter"} un Réactif</Text>
            
            <ScrollView className="space-y-4">
              <View>
                <Text className="text-xs font-bold text-slate-500 mb-1">Nom du Réactif</Text>
                <TextInput 
                  className="bg-slate-50 p-3 rounded-xl border border-slate-200"
                  value={formData.nom}
                  onChangeText={(t) => setFormData({...formData, nom: t})}
                />
              </View>
              <View>
                <Text className="text-xs font-bold text-slate-500 mb-1">Quantité (Kg)</Text>
                <TextInput 
                  className="bg-slate-50 p-3 rounded-xl border border-slate-200"
                  keyboardType="numeric"
                  value={formData.quantite}
                  onChangeText={(t) => setFormData({...formData, quantite: t})}
                />
              </View>
              {/* Note: In a real app, use a Picker for Installations and a DateTimePicker for the Date */}
            </ScrollView>

            <View className="flex-row gap-x-3 mt-4">
              <TouchableOpacity onPress={closeModal} className="flex-1 p-4 rounded-xl bg-slate-100">
                <Text className="text-center font-bold text-slate-600">Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleSaveReactif} className="flex-1 p-4 rounded-xl bg-blue-600">
                <Text className="text-center font-bold text-white">Enregistrer</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </MobileLayout>
  );
};

export default Installations;