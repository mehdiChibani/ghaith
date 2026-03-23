import * as Location from 'expo-location'; // or react-native-geolocation-service
import { ExternalLink, Locate, MapPin, Navigation } from "lucide-react-native";
import React, { useMemo, useState } from "react";
import { ActivityIndicator, Linking, Platform, ScrollView, Text, TouchableOpacity, View } from "react-native";
import MapView, { Marker, PROVIDER_GOOGLE } from "react-native-maps";

// Hooks (Assuming they are shared or compatible)
import { useInstallationsService } from "@/hooks/useInstallationsService";
import { useRessources } from "@/hooks/useRessources";
import { useSecteurs } from "@/hooks/useSecteurs";
// ... other hooks


const MobileCarte = () => {
  const { data: secteurs = [], isLoading: l1 } = useSecteurs();
  const { data: ressources = [], isLoading: l2 } = useRessources();
  const { data: installations = [], isLoading: l3 } = useInstallationsService();
  // ... other data fetches
  
  const [userPosition, setUserPosition] = useState<{latitude: number, longitude: number} | null>(null);
  const [locating, setLocating] = useState(false);
  const [showSheet, setShowSheet] = useState(false);

  const isLoading = l1 || l2 || l3; // ...

  // Coords Parser for Mobile
  const parseCoords = (geom: any) => {
    if (!geom) return null;
    const parsed = typeof geom === "string" ? JSON.parse(geom) : geom;
    if (parsed?.coordinates) {
      return { latitude: parsed.coordinates[1], longitude: parsed.coordinates[0] };
    }
    return null;
  };

  const infraItems = useMemo(() => {
    return [
      ...installations.map(i => ({ ...i, coords: parseCoords(i.geom), category: "Installation", label: i.libelleInstallation })),
      ...ressources.map(r => ({ ...r, coords: parseCoords(r.geom), category: "Ressource", label: r.nomRessource })),
    ].filter(item => item.coords);
  }, [installations, ressources]);

  const locateUser = async () => {
    setLocating(true);
    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      setLocating(false);
      return;
    }
    let location = await Location.getCurrentPositionAsync({});
    setUserPosition({
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
    });
    setLocating(false);
  };

  const openExternalMap = (item: any) => {
    const scheme = Platform.select({ ios: 'maps:0,0?q=', android: 'geo:0,0?q=' });
    const latLng = `${item.coords.latitude},${item.coords.longitude}`;
    const label = item.label;
    const url = Platform.select({
      ios: `${scheme}${label}@${latLng}`,
      android: `${scheme}${latLng}(${label})`
    });

    if (url) Linking.openURL(url);
  };

  return (
    <View className="flex-1 bg-gray-100">
      {/* Header - Absolute over Map */}
      <View className="absolute top-12 left-4 right-4 z-10 bg-primary p-4 rounded-2xl flex-row justify-between items-center shadow-lg">
        <View className="flex-row items-center gap-3">
          <MapPin color="white" size={20} />
          <View>
            <Text className="text-white font-bold">Cartographie</Text>
            <Text className="text-white/70 text-xs">Vue géographique</Text>
          </View>
        </View>
        <TouchableOpacity 
          onPress={locateUser} 
          disabled={locating}
          className="bg-white/20 p-2 rounded-xl"
        >
          {locating ? <ActivityIndicator size="small" color="white" /> : <Locate color="white" size={20} />}
        </TouchableOpacity>
      </View>

      {/* Main Map */}
      <MapView
        provider={PROVIDER_GOOGLE}
        className="flex-1"
        initialRegion={{
          latitude: 34.224519,
          longitude: -4.005639,
          latitudeDelta: 0.0922,
          longitudeDelta: 0.0421,
        }}
        showsUserLocation={true}
      >
        {infraItems.map((item, idx) => (
          <Marker
            key={idx}
            coordinate={item.coords}
            title={item.label}
            description={item.category}
            pinColor={item.category === 'Installation' ? 'red' : 'green'}
          />
        ))}
      </MapView>

      {/* Manual Bottom Sheet UI */}
      <View
        className={`absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl shadow-2xl transition-all ${showSheet ? 'h-[70%]' : 'h-24'}`}
      >
        <TouchableOpacity 
          onPress={() => setShowSheet(!showSheet)}
          className="items-center py-2"
        >
          <View className="w-12 h-1.5 bg-gray-200 rounded-full mb-2" />
          {!showSheet && (
             <View className="flex-row items-center gap-2">
                <Navigation size={18} color="#6366f1" />
                <Text className="font-semibold text-indigo-600">Itinéraires</Text>
             </View>
          )}
        </TouchableOpacity>

        {showSheet && (
          <ScrollView className="px-5">
            <Text className="text-lg font-bold mb-4">Choisir une destination</Text>
            {infraItems.map((item, idx) => (
              <View key={idx} className="flex-row items-center justify-between p-4 bg-gray-50 rounded-2xl mb-3 border border-gray-100">
                <View className="flex-1">
                  <Text className="text-xs text-indigo-500 font-bold uppercase">{item.category}</Text>
                  <Text className="font-semibold text-gray-800">{item.label}</Text>
                </View>
                <TouchableOpacity 
                  onPress={() => openExternalMap(item)}
                  className="bg-white p-3 rounded-xl border border-gray-200"
                >
                  <ExternalLink size={18} color="#4b5563" />
                </TouchableOpacity>
              </View>
            ))}
          </ScrollView>
        )}
      </View>
    </View>
  );
};

export default MobileCarte;