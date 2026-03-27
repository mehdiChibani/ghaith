import { useMutation } from '@tanstack/react-query';
import { generateReport } from '@/services/rapport.service';
import type { ReportType, ReportingRequestDTO } from '@/services/rapport.service';
import { Alert } from 'react-native';
import * as WebBrowser from 'expo-web-browser';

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
    onSuccess: ({ reportType, payload }) => {
      Alert.alert('Rapport généré', `Le rapport ${reportType} pour ${payload.moisDepart}/${payload.annee} a été généré.`);
    },
    onError: (error: Error) => {
      Alert.alert('Erreur', error.message);
    },
  });
};
