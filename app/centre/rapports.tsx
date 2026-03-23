import MobileLayout from "@/components/MobileLayout";
import { useRapportDownload } from "@/hooks";
import type { ReportType } from "@/services/rapport.service";
import { reportTypes } from "@/services/rapport.service";
import { Calendar, Check, ChevronDown, Clock, Download, FileBarChart, FileText } from "lucide-react-native";
import React, { useMemo, useState } from "react";
import { ActivityIndicator, Modal, ScrollView, Text, TouchableOpacity, View } from "react-native";

const getLast12Months = () => {
  const now = new Date();
  const months = [];
  const monthNames = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];
  for (let i = 0; i < 12; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({ 
      label: `${monthNames[d.getMonth()]} ${d.getFullYear()}`, 
      value: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}` 
    });
  }
  return months;
};

const MobileRapports = () => {
  const moisDisponibles = useMemo(() => getLast12Months(), []);
  const [periode, setPeriode] = useState("");
  const [duree, setDuree] = useState("");
  const [typeRapport, setTypeRapport] = useState("");
  
  // UI State for custom dropdowns
  const [activePicker, setActivePicker] = useState<"periode" | "duree" | "type" | null>(null);

  const { mutate: downloadReport, isPending } = useRapportDownload();
  const now = new Date();
  const durees = [
    { value: "1", label: "1 mois" }, 
    { value: "3", label: "3 mois" }, 
    { value: "6", label: "6 mois" }, 
    { value: "12", label: "1 année" }
  ];

  const filteredDurees = useMemo(() => {
    if (!periode) return durees;
    const startDate = new Date(periode + "-01");
    return durees.filter((d) => {
      const end = new Date(startDate);
      end.setMonth(end.getMonth() + Number(d.value) - 1);
      return end <= now;
    });
  }, [periode]);

  const handleExport = () => {
    if (!typeRapport || !periode || !duree) return;
    const [year, month] = periode.split("-");
    downloadReport({ 
      reportType: typeRapport as ReportType, 
      payload: { 
        annee: parseInt(year), 
        moisDepart: parseInt(month), 
        nombreMois: parseInt(duree), 
        scopeType: 'CENTRE' 
      } 
    });
  };

  const isReady = !!typeRapport && !!periode && !!duree;

  // Helper to render the selection modals
  const PickerModal = ({ 
    visible, 
    onClose, 
    title, 
    options, 
    currentValue, 
    onSelect 
  }: any) => (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View className="flex-1 justify-end bg-black/40">
        <View className="bg-white rounded-t-3xl p-6 max-h-[70%]">
          <View className="flex-row justify-between items-center mb-4">
            <Text className="text-lg font-bold text-slate-800">{title}</Text>
            <TouchableOpacity onPress={onClose}><Text className="text-blue-600 font-semibold">Fermer</Text></TouchableOpacity>
          </View>
          <ScrollView>
            {options.map((opt: any) => (
              <TouchableOpacity 
                key={opt.value} 
                onPress={() => { onSelect(opt.value); onClose(); }}
                className="flex-row items-center justify-between py-4 border-b border-slate-50"
              >
                <Text className={`text-base ${currentValue === opt.value ? 'text-blue-600 font-bold' : 'text-slate-600'}`}>
                  {opt.label}
                </Text>
                {currentValue === opt.value && <Check size={20} color="#2563eb" />}
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );

  return (
    <MobileLayout>
      <ScrollView className="flex-1 px-4 space-y-6 pt-4">
        
        {/* Header Section */}
        <View className="bg-blue-600 rounded-3xl p-5 flex-row items-center">
          <View className="w-12 h-12 rounded-2xl bg-white/20 items-center justify-center mr-4">
            <FileText color="white" size={24} />
          </View>
          <View>
            <Text className="text-xl font-bold text-white">Rapports</Text>
            <Text className="text-blue-100 text-sm">Générer et exporter des rapports</Text>
          </View>
        </View>

        {/* Form Container */}
        <View className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm">
          <View className="flex-row items-center mb-6">
            <View className="w-8 h-8 rounded-lg bg-blue-50 items-center justify-center mr-3">
              <FileBarChart size={18} color="#2563eb" />
            </View>
            <View>
              <Text className="text-base font-bold text-slate-800">Paramètres</Text>
              <Text className="text-xs text-slate-400">Configurez votre export</Text>
            </View>
          </View>

          <View className="space-y-4">
            {/* Periode Picker Trigger */}
            <View>
              <Text className="text-xs font-bold text-slate-500 mb-2 ml-1 uppercase">Période de départ</Text>
              <TouchableOpacity 
                onPress={() => setActivePicker("periode")}
                className="flex-row items-center justify-between bg-slate-50 border border-slate-200 h-14 px-4 rounded-2xl"
              >
                <View className="flex-row items-center">
                  <Calendar size={18} color="#64748b" />
                  <Text className="ml-3 text-slate-700">
                    {moisDisponibles.find(m => m.value === periode)?.label || "Sélectionner un mois"}
                  </Text>
                </View>
                <ChevronDown size={18} color="#94a3b8" />
              </TouchableOpacity>
            </View>

            {/* Duree Picker Trigger */}
            <View>
              <Text className="text-xs font-bold text-slate-500 mb-2 ml-1 uppercase">Durée</Text>
              <TouchableOpacity 
                onPress={() => setActivePicker("duree")}
                className="flex-row items-center justify-between bg-slate-50 border border-slate-200 h-14 px-4 rounded-2xl"
              >
                <View className="flex-row items-center">
                  <Clock size={18} color="#64748b" />
                  <Text className="ml-3 text-slate-700">
                    {durees.find(d => d.value === duree)?.label || "Sélectionner la durée"}
                  </Text>
                </View>
                <ChevronDown size={18} color="#94a3b8" />
              </TouchableOpacity>
            </View>

            {/* Type Picker Trigger */}
            <View>
              <Text className="text-xs font-bold text-slate-500 mb-2 ml-1 uppercase">Type de rapport</Text>
              <TouchableOpacity 
                onPress={() => setActivePicker("type")}
                className="flex-row items-center justify-between bg-slate-50 border border-slate-200 h-14 px-4 rounded-2xl"
              >
                <View className="flex-row items-center">
                  <FileText size={18} color="#64748b" />
                  <Text className="ml-3 text-slate-700">
                    {reportTypes.find(t => t.value === typeRapport)?.label || "Sélectionner le type"}
                  </Text>
                </View>
                <ChevronDown size={18} color="#94a3b8" />
              </TouchableOpacity>
            </View>

            {/* Summary Box */}
            {isReady && (
              <View className="bg-slate-50 rounded-2xl p-4 border border-slate-100 mt-2">
                <Text className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Résumé de l'export</Text>
                <View className="flex-row justify-between mb-1">
                  <Text className="text-xs text-slate-500">Type</Text>
                  <Text className="text-xs font-bold text-slate-700">{reportTypes.find(t => t.value === typeRapport)?.label}</Text>
                </View>
                <View className="flex-row justify-between">
                  <Text className="text-xs text-slate-500">Période</Text>
                  <Text className="text-xs font-bold text-slate-700">
                    {moisDisponibles.find(m => m.value === periode)?.label} ({durees.find(d => d.value === duree)?.label})
                  </Text>
                </View>
              </View>
            )}

            {/* Submit Button */}
            <TouchableOpacity 
              onPress={handleExport}
              disabled={!isReady || isPending}
              className={`h-14 rounded-2xl flex-row items-center justify-center mt-4 ${isReady && !isPending ? 'bg-blue-600' : 'bg-slate-200'}`}
            >
              {isPending ? (
                <ActivityIndicator color="white" className="mr-2" />
              ) : (
                <Download size={20} color={isReady ? "white" : "#94a3b8"} className="mr-2" />
              )}
              <Text className={`font-bold text-base ${isReady && !isPending ? 'text-white' : 'text-slate-400'}`}>
                {isPending ? "Génération..." : "Exporter le rapport"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Modals for Pickers */}
        <PickerModal 
          visible={activePicker === "periode"}
          onClose={() => setActivePicker(null)}
          title="Période de départ"
          options={moisDisponibles}
          currentValue={periode}
          onSelect={setPeriode}
        />
        <PickerModal 
          visible={activePicker === "duree"}
          onClose={() => setActivePicker(null)}
          title="Sélectionner la durée"
          options={filteredDurees}
          currentValue={duree}
          onSelect={setDuree}
        />
        <PickerModal 
          visible={activePicker === "type"}
          onClose={() => setActivePicker(null)}
          title="Type de rapport"
          options={reportTypes}
          currentValue={typeRapport}
          onSelect={setTypeRapport}
        />
      </ScrollView>
    </MobileLayout>
  );
};

export default MobileRapports;