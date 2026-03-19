import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";

interface EstimationWarningProps {
  blocked: boolean;
  consecutiveCount: number;
}

export const EstimationWarning = ({ blocked, consecutiveCount }: EstimationWarningProps) => {
  if (consecutiveCount === 0) return null;

  if (blocked) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          <strong>Estimation non autorisée :</strong> Ce compteur a été estimé pendant {consecutiveCount} périodes consécutives. 
          Vous devez fournir une valeur réelle pour cette période.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <Alert>
      <AlertCircle className="h-4 w-4" />
      <AlertDescription>
        Ce compteur a été estimé pendant {consecutiveCount} période{consecutiveCount > 1 ? 's' : ''} consécutive{consecutiveCount > 1 ? 's' : ''}. 
        Maximum autorisé : 3 périodes consécutives.
      </AlertDescription>
    </Alert>
  );
};
