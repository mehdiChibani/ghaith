import { apiService } from './api.service';
import type { Notification } from '@/types/backend.types';

export const notificationService = {
  getAll: () => apiService.get<Notification[]>('/notifications'),
  getUnread: () => apiService.get<Notification[]>('/notifications/unread'),
  markAsRead: (id: number) => apiService.patch<Notification>(`/notifications/${id}/read`),
  markAllAsRead: () => apiService.patch<void>('/notifications/read-all'),
  delete: (id: number) => apiService.delete<void>(`/notifications/${id}`),
};
