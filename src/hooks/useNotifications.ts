import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { notificationService } from '@/services/notification.service';
import { useAuthToken } from './useAuthToken';

export const useNotifications = () => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['notifications'],
    queryFn: notificationService.getAll,
    enabled: !!token,
    refetchInterval: 30000,
  });
};

export const useUnreadNotifications = () => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['notifications', 'unread'],
    queryFn: notificationService.getUnread,
    enabled: !!token,
    refetchInterval: 30000,
  });
};

export const useMarkNotificationRead = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => notificationService.markAsRead(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['notifications'] });
    },
  });
};

export const useMarkAllNotificationsRead = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => notificationService.markAllAsRead(),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['notifications'] });
    },
  });
};
