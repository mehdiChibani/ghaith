import MobileLayout from "@/components/MobileLayout";
import { useAbonnes, useCentreStats, useSecteurs } from "@/hooks";
import { Activity, AlertTriangle, Droplets, MapPin, Users, Zap } from "lucide-react-native";
import React from "react";
import { ActivityIndicator, ScrollView, Text, View } from "react-native";

const CentreDashboard = () => {
  const { data: stats, isLoading: loadingStats } = useCentreStats();
  const { data: abonnes = [], isLoading: loadingAbonnes } = useAbonnes();
  const { data: secteurs = [], isLoading: loadingSecteurs } = useSecteurs();

  const kpis = stats
    ? [
        { label: "Rendement Réseau", value: `${Number(stats.rendementReseau).toFixed(2) || 0}%`, icon: Activity, color: "#16a34a" },
        { label: "Volume Produit", value: `${stats.volumeProduit || 0} m³`, icon: Droplets, color: "#2563eb" },
        { label: "Consommation Énergie", value: `${Number(stats.consommationEnergie || 0).toFixed(2)} kWh`, icon: Zap, color: "#ea580c" },
        { label: "Pertes Techniques", value: `${stats.pertesTechniques || 0} m³`, icon: AlertTriangle, color: "#dc2626" },
      ]
    : [];

  const abonnesParCategorie = abonnes.reduce((acc: Record<string, { effectif: number; volume: number }>, abonne) => {
    if (!acc[abonne.categorie]) acc[abonne.categorie] = { effectif: 0, volume: 0 };
    acc[abonne.categorie].effectif += abonne.effectif;
    acc[abonne.categorie].volume += abonne.volumeConsomme || 0;
    return acc;
  }, {});

  return (
    <MobileLayout>
      <ScrollView className="flex-1 px-4" showsVerticalScrollIndicator={false}>
        <Text className="text-2xl font-bold text-slate-900 pt-6 mb-4">Tableau de Bord</Text>

        {/* KPI Grid Section */}
        <View className="flex-row flex-wrap justify-between">
          {loadingStats ? (
             <View className="w-full py-10 items-center"><ActivityIndicator color="#3b82f6" /></View>
          ) : (
            kpis.map((kpi) => (
              <View key={kpi.label} className="w-[48%] bg-white p-4 rounded-2xl mb-3 border border-slate-100 shadow-sm">
                <View className="flex-row items-center mb-2">
                  <kpi.icon size={14} color={kpi.color} />
                  <Text className="text-[10px] text-slate-500 ml-1 font-medium uppercase tracking-tight" numberOfLines={1}>
                    {kpi.label}
                  </Text>
                </View>
                <Text className="text-lg font-bold text-slate-900">{kpi.value}</Text>
              </View>
            ))
          )}
        </View>

        {/* Categories Section */}
        <View className="mt-4">
          <Text className="text-base font-bold text-slate-800 mb-3">Abonnés par Catégorie</Text>
          {loadingAbonnes ? (
            <ActivityIndicator color="#3b82f6" />
          ) : Object.keys(abonnesParCategorie).length === 0 ? (
            <View className="bg-slate-50 p-6 rounded-2xl items-center border border-dashed border-slate-200">
              <Text className="text-slate-400">Aucun abonné</Text>
            </View>
          ) : (
            <View className="flex-row flex-wrap justify-between">
              {Object.entries(abonnesParCategorie).map(([categorie, data]: [string, any]) => (
                <View key={categorie} className="w-[48%] bg-white p-3 rounded-2xl mb-3 border border-slate-100 shadow-sm">
                  <View className="flex-row items-center mb-1">
                    <Users size={12} color="#3b82f6" />
                    <Text className="text-[11px] font-bold text-slate-700 ml-1" numberOfLines={1}>{categorie}</Text>
                  </View>
                  <Text className="text-xl font-black text-blue-600">{data.effectif}</Text>
                  <Text className="text-[10px] text-slate-400 font-medium">{data.volume} m³</Text>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Sectors Section */}
        <View className="mt-4 mb-10">
          <View className="flex-row justify-between items-center mb-3">
            <Text className="text-base font-bold text-slate-800">Secteurs</Text>
            <View className="bg-blue-100 px-2 py-0.5 rounded-full">
              <Text className="text-[10px] text-blue-700 font-bold">{secteurs.length}</Text>
            </View>
          </View>
          
          {loadingSecteurs ? (
            <ActivityIndicator color="#3b82f6" />
          ) : secteurs.length === 0 ? (
            <Text className="text-center text-slate-400 py-4">Aucun secteur</Text>
          ) : (
            <View className="space-y-3">
              {secteurs.map((secteur: any) => (
                <View key={secteur.id} className="bg-white border-l-4 border-l-blue-500 rounded-xl p-4 shadow-sm border border-slate-100">
                  <View className="flex-row justify-between items-start mb-2">
                    <View className="flex-row items-center flex-1">
                      <MapPin size={14} color="#3b82f6" />
                      <Text className="font-bold text-slate-800 ml-1 text-sm">{secteur.nomSecteur}</Text>
                    </View>
                    <Text className="text-[10px] bg-slate-100 text-slate-500 px-2 py-1 rounded-md font-mono">
                      {secteur.codeSecteur}
                    </Text>
                  </View>
                  <View className="flex-row gap-4">
                    <View>
                      <Text className="text-[10px] text-slate-400 font-bold uppercase">Réseau</Text>
                      <Text className="text-xs font-semibold text-slate-700">{secteur.lineraireReseau || 0} km</Text>
                    </View>
                    <View>
                      <Text className="text-[10px] text-slate-400 font-bold uppercase">Branchements</Text>
                      <Text className="text-xs font-semibold text-slate-700">{secteur.nombreBranchements || 0}</Text>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </MobileLayout>
  );
};

export default CentreDashboard;