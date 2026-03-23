import { useCloturerPeriode, usePeriodeActive } from "@/hooks/usePeriodes";
import { CheckCircle, Info, Lock, XCircle } from "lucide-react-native";
import React, { useState } from "react";
import { ActivityIndicator, Alert, Modal, ScrollView, Text, TouchableOpacity, View } from "react-native";

const Cloture = () => {
  const { data: periode, isLoading: loadingPeriode } = usePeriodeActive();
  const { mutate: cloturer, isPending: cloturing } = useCloturerPeriode();
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  // Mocked completude (as in original)
  const completude = {
    relevesHydrauliques: true,
    relevesEnergie: true,
    relevesGep: true,
    relevesPertes: true,
    transactionsInternes: true,
  };

  const items = [
    { label: "Relevés hydrauliques", value: completude?.relevesHydrauliques },
    { label: "Relevés énergie", value: completude?.relevesEnergie },
    { label: "Relevés GEP", value: completude?.relevesGep },
    { label: "Relevés des pertes", value: completude?.relevesPertes },
    { label: "Relevés des Transactions Internes", value: completude?.transactionsInternes },
  ];

  const allComplete = Object.values(completude).every((v) => v === true);
  const isCloturee = periode?.statut === "cloturee";

  const handleCloturer = () => {
    setShowConfirmModal(false);
    cloturer(undefined, {
      onSuccess: () => Alert.alert("Succès", "La période a été clôturée."),
      onError: () => Alert.alert("Erreur", "Une erreur est survenue lors de la clôture.")
    });
  };

  return (
    <ScrollView className="flex-1 bg-slate-50">
      <View className="p-6 space-y-6">
        {/* Header */}
        <View className="pt-4">
          <Text className="text-2xl font-bold text-slate-900">Clôture Mensuelle</Text>
          <Text className="text-slate-500 mt-1 text-base">Validation et clôture de la période</Text>
        </View>

        {/* Status Card */}
        <View className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100">
          <View className="flex-row items-center justify-between mb-6">
            <View>
              <Text className="text-lg font-bold text-slate-800">
                Période: {loadingPeriode ? "..." : `${periode?.mois}/${periode?.annee}`}
              </Text>
              <Text className="text-slate-400 text-xs uppercase tracking-wider font-semibold">
                Statut du centre
              </Text>
            </View>
            <View className={`px-3 py-1.5 rounded-full ${isCloturee ? 'bg-slate-900' : 'bg-amber-100'}`}>
              <Text className={`text-xs font-bold ${isCloturee ? 'text-white' : 'text-amber-700'}`}>
                {isCloturee ? "CLÔTURÉE" : "EN COURS"}
              </Text>
            </View>
          </View>

          {loadingPeriode ? (
            <ActivityIndicator color="#6366f1" className="py-10" />
          ) : (
            <View className="space-y-1">
              {items.map((item, index) => (
                <View 
                  key={index} 
                  className={`flex-row items-center justify-between py-4 ${index !== items.length - 1 ? 'border-b border-slate-50' : ''}`}
                >
                  <Text className="text-slate-700 font-medium flex-1 mr-4">
                    {item.label}
                  </Text>
                  {item.value ? (
                    <CheckCircle size={22} color="#16a34a" />
                  ) : (
                    <XCircle size={22} color="#dc2626" />
                  )}
                </View>
              ))}

              <View className="mt-6">
                {isCloturee ? (
                  <View className="bg-slate-100 h-14 rounded-2xl flex-row items-center justify-center opacity-70">
                    <Lock size={18} color="#64748b" className="mr-2" />
                    <Text className="text-slate-500 font-bold">Période déjà clôturée</Text>
                  </View>
                ) : (
                  <TouchableOpacity
                    disabled={!allComplete || cloturing}
                    onPress={() => setShowConfirmModal(true)}
                    className={`h-14 rounded-2xl flex-row items-center justify-center shadow-lg ${
                      allComplete ? 'bg-indigo-600 shadow-indigo-200' : 'bg-slate-200'
                    }`}
                  >
                    {cloturing ? (
                      <ActivityIndicator color="white" className="mr-2" />
                    ) : (
                      <Lock size={18} color={allComplete ? "white" : "#94a3b8"} className="mr-2" />
                    )}
                    <Text className={`font-bold text-base ${allComplete ? 'text-white' : 'text-slate-400'}`}>
                      {cloturing ? "Clôture en cours..." : "Clôturer la période"}
                    </Text>
                  </TouchableOpacity>
                )}

                {!allComplete && !isCloturee && (
                  <View className="mt-4 flex-row items-center justify-center bg-red-50 p-3 rounded-xl">
                    <Info size={14} color="#ef4444" className="mr-2" />
                    <Text className="text-red-600 text-xs font-medium text-center flex-1">
                      Tous les relevés doivent être complétés pour clôturer.
                    </Text>
                  </View>
                )}
              </View>
            </View>
          )}
        </View>
      </View>

      {/* Confirmation Modal */}
      <Modal
        visible={showConfirmModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowConfirmModal(false)}
      >
        <View className="flex-1 justify-center items-center bg-black/50 px-6">
          <View className="bg-white w-full rounded-3xl p-6">
            <Text className="text-xl font-bold text-slate-900 mb-2">Confirmer la clôture</Text>
            <Text className="text-slate-500 mb-6 leading-5">
              Êtes-vous sûr de vouloir clôturer la période {periode?.mois}/{periode?.annee} ? Cette action est {""}
              <Text className="font-bold text-red-600">irréversible</Text> et empêchera toute modification ultérieure.
            </Text>
            
            <View className="flex-row gap-3">
              <TouchableOpacity 
                onPress={() => setShowConfirmModal(false)}
                className="flex-1 h-12 bg-slate-100 rounded-xl items-center justify-center"
              >
                <Text className="text-slate-600 font-bold">Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                onPress={handleCloturer}
                className="flex-1 h-12 bg-indigo-600 rounded-xl items-center justify-center"
              >
                <Text className="text-white font-bold">Confirmer</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};

export default Cloture;