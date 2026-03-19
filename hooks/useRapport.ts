import { useMutation } from '@tanstack/react-query';
import { generateReport } from '@/services/rapport.service';
import type { ReportType, ReportingRequestDTO } from '@/services/rapport.service';
import { toast } from '@/hooks/use-toast';

export interface UseRapportDownloadParams {
  reportType: ReportType;
  payload: ReportingRequestDTO;
}

export const useRapportDownload = () => {
  return useMutation({
    mutationFn: async ({ reportType, payload }: UseRapportDownloadParams) => {
      const blob = await generateReport(reportType, payload);
      return { blob, reportType, payload };
    },
    onSuccess: ({ blob, reportType, payload }) => {
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      
      // Generate filename
      const filename = `rapport_${reportType.toLowerCase()}_${payload.moisDepart}-${payload.annee}.xlsx`;
      link.setAttribute('download', filename);
      
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      toast({
        title: 'Rapport généré',
        description: 'Le fichier Excel a été téléchargé avec succès.',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Erreur',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
};
