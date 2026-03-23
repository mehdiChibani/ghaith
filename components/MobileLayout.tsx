import { useAuth } from "@/contexts/AuthContext";
import { useNavigation, useRoute } from "@react-navigation/native";
import {
  AlertTriangle,
  ArrowRightLeft,
  BarChart3,
  Bell,
  Building2,
  CheckCircle,
  Droplets,
  FileText,
  LogOut,
  Map,
  Menu, Moon,
  Settings,
  User,
  Zap
} from "lucide-react-native";
import React, { useState } from "react";
import {
  SafeAreaView,
  ScrollView,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import Modal from "react-native-modal"; // Recommended for the Drawer effect
import { useOfflineSync } from "../hooks/useOfflineSync";

// Menu configurations
const menuItems = [
  { path: "Dashboard", icon: BarChart3, label: "Dashboard" },
  { path: "Installations", icon: Building2, label: "Installations" },
  { path: "Hydrauliques", icon: Droplets, label: "Relevés Hydrauliques" },
  { path: "Energie", icon: Zap, label: "Relevés Énergie" },
  { path: "GEP", icon: Settings, label: "Relevés GEP" },
  { path: "Pertes", icon: AlertTriangle, label: "Pertes Techniques" },
  { path: "DebitNuit", icon: Moon, label: "Débit de Nuit" },
  { path: "Transactions", icon: ArrowRightLeft, label: "Transactions" },
  { path: "Cloture", icon: CheckCircle, label: "Clôture" },
  { path: "Cartographie", icon: Map, label: "Cartographie" },
  { path: "Rapports", icon: FileText, label: "Rapports" },
];

const bottomTabs = [
  { path: "Dashboard", icon: BarChart3, label: "Accueil" },
  { path: "Installations", icon: Building2, label: "Infra" },
  { path: "Hydrauliques", icon: Droplets, label: "Relevés" },
  { path: "Cloture", icon: CheckCircle, label: "Clôture" },
];

const MobileLayout = ({ children }: { children: React.ReactNode }) => {
  const navigation = useNavigation<any>();
  const route = useRoute();
  const { user, logout } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { isOnline } = useOfflineSync();

  const handleLogout = () => {
    setDrawerOpen(false);
    logout();
    navigation.replace("Login");
  };

  return (
    <View className="flex-1 bg-slate-50">
      <SafeAreaView className="bg-white border-b border-slate-100 shadow-sm z-50">
        <View className="h-14 flex-row items-center justify-between px-4">
          <View className="flex-row items-center">
            <TouchableOpacity 
              onPress={() => setDrawerOpen(true)}
              className="p-2 mr-2"
            >
              <Menu size={22} color="#0f172a" />
            </TouchableOpacity>
            <Text className="text-lg font-bold text-slate-900">GHAITH</Text>
          </View>

          <View className="flex-row items-center gap-x-2">
            <TouchableOpacity className="p-2">
              <Bell size={20} color="#64748b" />
            </TouchableOpacity>
            <TouchableOpacity 
              onPress={() => navigation.navigate("Profile")}
              className="p-2"
            >
              <User size={20} color="#64748b" />
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>

      {/* Main Content Area */}
      <View className="flex-1">
        {!isOnline && (
           <View className="bg-orange-500 py-1 items-center">
             <Text className="text-white text-[10px] font-bold">MODE HORS-LIGNE</Text>
           </View>
        )}
        {children}
      </View>

      {/* Bottom Tab Bar */}
      <View className="bg-white border-t border-slate-100 flex-row justify-around pt-2 pb-6 px-2">
        {bottomTabs.map((tab) => {
          const isActive = route.name === tab.path;
          return (
            <TouchableOpacity
              key={tab.path}
              onPress={() => navigation.navigate(tab.path)}
              className="items-center min-w-[60px]"
            >
              <tab.icon size={22} color={isActive ? "#3b82f6" : "#94a3b8"} />
              <Text 
                className={`text-[10px] mt-1 font-medium ${isActive ? 'text-blue-600' : 'text-slate-400'}`}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Sidebar Drawer Implementation */}
      <Modal
        isVisible={drawerOpen}
        onBackdropPress={() => setDrawerOpen(false)}
        onBackButtonPress={() => setDrawerOpen(false)}
        animationIn="slideInLeft"
        animationOut="slideOutLeft"
        style={{ margin: 0 }}
      >
        <View className="bg-white h-full w-72 pt-12">
          <View className="px-6 pb-6 border-b border-slate-100 flex-row items-center">
            <View className="w-10 h-10 rounded-full bg-blue-50 items-center justify-center mr-3">
              <Droplets size={20} color="#3b82f6" />
            </View>
            <View>
              <Text className="text-lg font-bold text-slate-900">GHAITH</Text>
              <Text className="text-xs text-slate-500">Région Fès-Meknès</Text>
            </View>
          </View>

          <ScrollView className="flex-1 p-4">
            {menuItems.map((item) => {
              const isActive = route.name === item.path;
              return (
                <TouchableOpacity
                  key={item.path}
                  onPress={() => {
                    setDrawerOpen(false);
                    navigation.navigate(item.path);
                  }}
                  className={`flex-row items-center p-3 rounded-xl mb-1 ${isActive ? 'bg-blue-50' : ''}`}
                >
                  <item.icon size={18} color={isActive ? "#3b82f6" : "#64748b"} />
                  <Text className={`ml-3 font-medium ${isActive ? 'text-blue-600' : 'text-slate-600'}`}>
                    {item.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <View className="p-4 border-t border-slate-100 mb-6">
            <TouchableOpacity 
              onPress={() => {
                setDrawerOpen(false);
                navigation.navigate("Profile");
              }}
              className="flex-row items-center p-3"
            >
              <User size={18} color="#64748b" />
              <Text className="ml-3 font-medium text-slate-600">Mon Profil</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              onPress={handleLogout}
              className="flex-row items-center p-3"
            >
              <LogOut size={18} color="#ef4444" />
              <Text className="ml-3 font-medium text-red-500">Déconnexion</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default MobileLayout;