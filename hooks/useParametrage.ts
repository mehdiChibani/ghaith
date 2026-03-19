import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { parametrageService, generateAudit } from '@/services/parametrage.service';
import { useAuthToken } from './useAuthToken';
import type { CreateLicenseDTO, CreatePasswordResetRequestDTO } from '@/types/parametrage.types';
import { toast } from 'sonner';

// License hooks
export const useCurrentLicense = () => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['license', 'current'],
    queryFn: () => parametrageService.getCurrentLicense(),
    enabled: !!token,
  });
};

export const useLicenses = () => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['licenses'],
    queryFn: () => parametrageService.getAllLicenses(),
    enabled: !!token,
  });
};

export const useCreateLicense = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateLicenseDTO) => parametrageService.createLicense(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['license'] });
      queryClient.invalidateQueries({ queryKey: ['licenses'] });
      toast.success('Licence ajoutée avec succès');
    },
    onError: () => {
      toast.error('Erreur lors de l\'ajout de la licence');
    },
  });
};

export const useDeleteLicense = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => parametrageService.deleteLicense(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['license'] });
      queryClient.invalidateQueries({ queryKey: ['licenses'] });
      toast.success('Licence supprimée');
    },
    onError: () => {
      toast.error('Erreur lors de la suppression');
    },
  });
};

// Submit password reset request (user-facing)
export const useCreatePasswordResetRequest = () => {
  return useMutation({
    mutationFn: (data: CreatePasswordResetRequestDTO) =>
      parametrageService.createPasswordResetRequest(data),
    onSuccess: () => {
      toast.success('Demande de réinitialisation envoyée avec succès');
    },
    onError: () => {
      toast.error('Erreur lors de l\'envoi de la demande');
    },
  });
};

// Password Reset hooks (admin)
export const usePasswordResetRequests = () => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['password-reset-requests'],
    queryFn: () => parametrageService.getPasswordResetRequests(),
    enabled: !!token,
  });
};

export const usePendingPasswordResetRequests = () => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['password-reset-requests', 'pending'],
    queryFn: () => parametrageService.getPendingPasswordResetRequests(),
    enabled: !!token,
  });
};

export const useApprovePasswordReset = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ requestId, newPassword }: { requestId: number; newPassword: string }) =>
      parametrageService.approvePasswordReset(requestId, newPassword),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['password-reset-requests'] });
      toast.success('Mot de passe envoyé avec succès');
    },
    onError: () => {
      toast.error('Erreur lors de l\'envoi du mot de passe');
    },
  });
};

export const useRejectPasswordReset = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (requestId: number) => parametrageService.rejectPasswordReset(requestId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['password-reset-requests'] });
      toast.info('Demande rejetée');
    },
    onError: () => {
      toast.error('Erreur lors du rejet');
    },
  });
};

// Audit hooks
export const useAuditDownload = () => {
  return useMutation({
    mutationFn: async (payload: string) => {
      const blob = await generateAudit(payload);
      return { blob, payload };
    },

    onSuccess: ({ blob, payload }) => {
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;

      const filename = `audit_${payload}.txt`;

      link.setAttribute("download", filename);

      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      toast.success('Audit généré avec succès');
    },

    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
};
