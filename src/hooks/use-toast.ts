import { Alert } from "react-native";

interface ToastOptions {
  title?: string;
  description?: string;
  variant?: "default" | "destructive";
}

function toast(options: ToastOptions) {
  Alert.alert(options.title || "", options.description || "");
}

toast.success = (message: string) => Alert.alert("Succès", message);
toast.error = (message: string) => Alert.alert("Erreur", message);
toast.warning = (message: string) => Alert.alert("Attention", message);
toast.info = (message: string) => Alert.alert("Info", message);

function useToast() {
  return { toast };
}

export { useToast, toast };
