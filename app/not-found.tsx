import { Link, Stack } from "expo-router";
import React from "react";
import { Text, View } from "react-native";

export default function NotFound() {
  return (
    <>
      <Stack.Screen options={{ title: "Page introuvable" }} />
      <View className="flex-1 items-center justify-center bg-white px-6">
        <View className="items-center">
          <Text className="mb-2 text-6xl font-extrabold text-slate-900">404</Text>

          <Text className="mb-6 text-xl font-medium text-slate-500 text-center">
            Oups! Page introuvable
          </Text>

          <Link href="/(main)/dashboard">
            <Text className="text-blue-600 text-lg font-semibold underline">
              Retour au tableau de bord
            </Text>
          </Link>
        </View>
      </View>
    </>
  );
}
