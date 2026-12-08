'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/axios';
import { AppNotification } from '@/types/notification';

function normalizeNotification(raw: Record<string, unknown>): AppNotification {
  return {
    _id: String(raw._id ?? raw.id ?? ''),
    type: String(raw.type ?? 'general'),
    title: String(raw.title ?? ''),
    message: String(raw.message ?? ''),
    createdAt: String(raw.createdAt ?? new Date().toISOString()),
    read: Boolean(raw.read),
  };
}

export const useNotifications = () => {
  const queryClient = useQueryClient();

  const useMyNotifications = () =>
    useQuery<AppNotification[]>({
      queryKey: ['notifications'],
      queryFn: async () => {
        const { data } = await api.get('/notifications', {
          params: { page: 1, limit: 10 },
        });
        const list = data.data;
        if (!Array.isArray(list)) return [];
        return list.map((item: Record<string, unknown>) =>
          normalizeNotification(item),
        );
      },
    });

  const markRead = useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.patch(`/notifications/${id}/read`);
      return normalizeNotification(data.data ?? { _id: id, read: true });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  return {
    useMyNotifications,
    markRead,
  };
};
