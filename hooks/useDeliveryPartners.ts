'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/axios';
import {
  DeliveryPartnersPageData,
  DeliveryPricing,
  RestaurantDeliveryPartner,
} from '@/types/deliveryPartner';

function normalizePartner(raw: Record<string, unknown>): RestaurantDeliveryPartner {
  return {
    _id: String(raw._id ?? raw.id ?? ''),
    fullName: String(raw.fullName ?? ''),
    phone: String(raw.phone ?? ''),
    status: String(raw.status ?? 'PENDING'),
    isOnline: Boolean(raw.isOnline),
    onDuty: Boolean(raw.onDuty),
    rejectionReason: raw.rejectionReason
      ? String(raw.rejectionReason)
      : undefined,
  };
}

function normalizePricing(raw?: Record<string, unknown> | null): DeliveryPricing {
  return {
    freeDeliveryKm: Number(raw?.freeDeliveryKm ?? 0),
    perKmCharge: Number(raw?.perKmCharge ?? 0),
  };
}

export const useDeliveryPartners = () => {
  const queryClient = useQueryClient();

  const usePartners = () =>
    useQuery<DeliveryPartnersPageData>({
      queryKey: ['delivery-partners'],
      queryFn: async () => {
        const { data } = await api.get('/delivery-partners');
        const list = data.data;
        return {
          partners: Array.isArray(list)
            ? list.map((item: Record<string, unknown>) => normalizePartner(item))
            : [],
          pricing: normalizePricing(
            data.deliveryPricing && typeof data.deliveryPricing === 'object'
              ? data.deliveryPricing
              : null,
          ),
        };
      },
    });

  const useAvailablePartners = (enabled = true) =>
    useQuery<RestaurantDeliveryPartner[]>({
      queryKey: ['delivery-partners-available'],
      enabled,
      queryFn: async () => {
        const { data } = await api.get('/delivery-partners/available');
        const list = data.data;
        if (!Array.isArray(list)) return [];
        return list.map((item: Record<string, unknown>) => normalizePartner(item));
      },
    });

  const invitePartner = useMutation({
    mutationFn: async (payload: { fullName: string; phone: string }) => {
      const { data } = await api.post('/delivery-partners', payload);
      return normalizePartner(data.data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['delivery-partners'] });
      queryClient.invalidateQueries({ queryKey: ['delivery-partners-available'] });
    },
  });

  const approvePartner = useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.put(`/delivery-partners/${id}/approve`);
      return normalizePartner(data.data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['delivery-partners'] });
      queryClient.invalidateQueries({ queryKey: ['delivery-partners-available'] });
    },
  });

  const rejectPartner = useMutation({
    mutationFn: async ({ id, reason }: { id: string; reason?: string }) => {
      const { data } = await api.put(`/delivery-partners/${id}/reject`, {
        ...(reason ? { reason } : {}),
      });
      return normalizePartner(data.data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['delivery-partners'] });
      queryClient.invalidateQueries({ queryKey: ['delivery-partners-available'] });
    },
  });

  const updatePricing = useMutation({
    mutationFn: async (pricing: DeliveryPricing) => {
      const { data } = await api.put('/delivery-partners/pricing', pricing);
      return normalizePricing(
        data.data && typeof data.data === 'object' ? data.data : pricing,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['delivery-partners'] });
    },
  });

  return {
    usePartners,
    useAvailablePartners,
    invitePartner,
    approvePartner,
    rejectPartner,
    updatePricing,
  };
};
