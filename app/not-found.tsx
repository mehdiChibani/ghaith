import { authService } from "@/services/auth.service"; // Ensure this service is platform-agnostic
import { useNavigation, useRoute } from "@react-navigation/native";
import React, { useEffect } from "react";
import { Text, TouchableOpacity, View } from "react-native";

const NotFound = () => {
  const route = useRoute();
  const navigation = useNavigation<any>();
  const dashboardRoute = authService.getDashboardRoute();

  useEffect(() => {
    // In RN, we log the route name instead of pathname
    console.error("404 Error: User attempted to access non-existent route:", route.name);
  }, [route.name]);

  const handleNavigate = () => {
    // dashboardRoute usually returns a string like "/dashboard"
    // In RN, ensure this matches your Stack screen name (e.g., "Dashboard")
    const screenName = dashboardRoute.replace("/", ""); 
    navigation.replace(screenName || "Dashboard");
  };

  return (
    <View className="flex-1 items-center justify-center bg-white px-6">
      <View className="items-center">
        <Text className="mb-2 text-6xl font-extrabold text-slate-900">404</Text>
        
        <Text className="mb-6 text-xl font-medium text-slate-500 text-center">
          Oups! Page introuvable
        </Text>

        <TouchableOpacity 
          onPress={handleNavigate}
          activeOpacity={0.7}
        >
          <Text className="text-blue-600 text-lg font-semibold underline">
            Retour au tableau de bord
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default NotFound;