import { Stack } from 'expo-router';

export default function CentreLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="carte" />
      <Stack.Screen name="cloture" />
      <Stack.Screen name="debit-nuit" />
      <Stack.Screen name="installations" />
      <Stack.Screen name="rapports" />
      <Stack.Screen name="releves-energie" />
      <Stack.Screen name="releves-gep" />
      <Stack.Screen name="releves-hydrauliques" />
      <Stack.Screen name="releves-pertes" />
      <Stack.Screen name="transactions-internes" />
    </Stack>
  );
}
