import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { messageService, type CreateMessageDTO } from '@/services/message.service';
import { useAuthToken } from './useAuthToken';
import type { MessageInterne } from "@/types/backend.types";

export const useInboxMessages = () => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['messages', 'inbox'],
    queryFn: messageService.getInbox,
    enabled: !!token,
    refetchInterval: 30000,
  });
};

export const useSentMessages = () => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['messages', 'sent'],
    queryFn: messageService.getSent,
    enabled: !!token,
  });
};

export const useUnreadMessageCount = () => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['messages', 'unread-count'],
    queryFn: messageService.getUnreadCount,
    enabled: !!token,
    refetchInterval: 30000,
  });
};

export const useSendMessage = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateMessageDTO) => messageService.send(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['messages'] });
    },
  });
};

export const useMarkMessageRead = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => messageService.markAsRead(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['messages'] });
    },
  });
};

