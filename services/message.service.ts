import { apiService } from './api.service';
import type { MessageInterne } from '@/types/backend.types';

export interface CreateMessageDTO {
  destinataireId: number;
  sujet: string;
  contenu: string;
}

export const messageService = {
  getInbox: () => apiService.get<MessageInterne[]>('/messages/inbox'),
  getSent: () => apiService.get<MessageInterne[]>('/messages/sent'),
  getById: (id: number) => apiService.get<MessageInterne>(`/messages/${id}`),
  send: (data: CreateMessageDTO) => apiService.post<MessageInterne>('/messages', data),
  markAsRead: (id: number) => apiService.patch<MessageInterne>(`/messages/${id}/read`),
  delete: (id: number) => apiService.delete<void>(`/messages/${id}`),
  getUnreadCount: () => apiService.get<{ count: number }>('/messages/unread-count'),
};
