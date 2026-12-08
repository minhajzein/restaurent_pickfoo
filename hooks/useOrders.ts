'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/axios';

export interface OrderItem {
  name: string;
  quantity: number;
}

export interface Order {
  _id: string;
  pickfooId?: string;
  status:
    | 'awaiting-owner'
    | 'accepted-awaiting-payment'
    | 'pending'
    | 'confirmed'
    | 'preparing'
    | 'ready'
    | 'out-for-delivery'
    | 'delivered'
    | 'cancelled'
    | 'rejected';
  orderType?: 'pickup' | 'delivery';
  /** `externalUserId` is the customer's public Pickfoo ID (PFU-…), shown instead of the name. */
  user?: { name: string; externalUserId?: string };
  restaurant?: { name: string };
  deliveryAddress: string;
  totalAmount: number;
  items: OrderItem[];
  deliveryPartnerName?: string;
  deliveryPartnerPhone?: string;
  assignedPartner?: string;
  partnerAssigned?: boolean;
  partnerDeliveryProgress?: string;
  partnerReportedNotReadyAt?: string;
  /** Set when the owner taps Start Preparing; Mark Ready unlocks 5 min later. */
  preparingStartedAt?: string;
  /** Customer payment confirmed; owner may cancel + refund for 2 min after (before preparing). */
  confirmedAt?: string;
  paymentStatus?: string;
  restaurantDeliveryPartner?: string | { _id?: string; fullName?: string };
}

export function partnerPickupLiveLine(order: Order): string {
  const progress = (order.partnerDeliveryProgress ?? '').trim().toLowerCase();
  const name = order.deliveryPartnerName?.trim();
  const phone = order.deliveryPartnerPhone?.trim();

  const progressLabel = (p: string) => {
    switch (p) {
      case 'pending_accept':
        return 'Waiting for partner to accept';
      case 'accepted':
        return 'Partner accepted — on the way to you';
      case 'arrived_at_restaurant':
        return 'Partner at your restaurant';
      case 'picked_up':
        return 'Picked up — heading to customer';
      case 'arrived':
        return 'Partner arrived at customer';
      case 'delivered':
        return 'Partner completed drop-off';
      default:
        if (!p) return '';
        return p.replaceAll('-', ' ');
    }
  };

  const pLabel = progressLabel(progress);

  if (name) {
    const parts = [`Partner: ${name}`];
    if (phone) parts.push(phone);
    if (pLabel) parts.push(pLabel);
    return parts.join(' · ');
  }

  if (pLabel) return pLabel;

  const hasSlot =
    order.partnerAssigned === true ||
    Boolean(order.assignedPartner?.trim()) ||
    Boolean(order.restaurantDeliveryPartner);

  if (hasSlot) return 'Partner linked — status updating…';
  return 'No partner assigned yet';
}

export const useOrders = () => {
  const queryClient = useQueryClient();

  const useMyOrders = (options?: { refetchInterval?: number }) =>
    useQuery<Order[]>({
      queryKey: ['my-orders'],
      queryFn: async () => {
        const { data } = await api.get('/orders/my-orders', {
          params: { page: 1, limit: 10 },
        });
        return data.data;
      },
      refetchInterval: options?.refetchInterval ?? 30_000,
    });

  /** Owner updates status: preparing | ready */
  const updateOrderStatus = useMutation({
    mutationFn: async ({
      id,
      status,
      orderType,
    }: {
      id: string;
      status: string;
      orderType?: 'pickup' | 'delivery';
    }) => {
      const body: Record<string, unknown> = { status };
      if (orderType) body.orderType = orderType;
      const { data } = await api.put(`/orders/${id}/status`, body);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-orders'] });
    },
  });

  /** Accept or reject a new order request (awaiting-owner) */
  const decideOrder = useMutation({
    mutationFn: async ({
      id,
      decision,
      reason,
      orderType,
    }: {
      id: string;
      decision: 'accepted' | 'rejected';
      reason?: string;
      orderType?: 'pickup' | 'delivery';
    }) => {
      const body: Record<string, unknown> = { decision, source: 'web' };
      if (reason) body.reason = reason;
      if (orderType) body.orderType = orderType;
      const { data } = await api.put(`/orders/${id}/decision`, body);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-orders'] });
    },
  });

  /** Out of stock after payment: cancel + full refund (2 min window, before preparing). */
  const getCancelRefundQuote = async (id: string) => {
    const { data } = await api.get(`/orders/${id}/cancel-refund`);
    return data.data as {
      allowed: boolean;
      reason: string | null;
      refundAmount: number;
      cancelUntil: string | null;
      instantRefundFee: number | null;
      instantRefundFeeConfigured: boolean;
      /** False for card etc.: normal refund in 5–7 working days, no fee. */
      instantRefund?: boolean;
      /** Normal refunds: latest date the customer's bank credits it. */
      expectedBy?: string | null;
    };
  };

  const cancelAndRefund = useMutation({
    mutationFn: async ({ id, itemNames }: { id: string; itemNames: string[] }) => {
      const { data } = await api.post(`/orders/${id}/cancel-refund`, {
        reason: itemNames.length > 0 ? `Out of stock: ${itemNames.join(', ')}` : 'Out of stock',
      });
      return data as {
        refund: {
          amount: number;
          instant: boolean | null;
          feeCharged: number;
          expectedBy?: string | null;
        };
      };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-orders'] });
    },
  });

  const assignRestaurantPartner = useMutation({
    mutationFn: async ({
      id,
      partnerId,
    }: {
      id: string;
      partnerId: string;
    }) => {
      const { data } = await api.put(`/orders/${id}/assign-restaurant-partner`, {
        partnerId,
      });
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-orders'] });
      queryClient.invalidateQueries({ queryKey: ['delivery-partners-available'] });
    },
  });

  return {
    useMyOrders,
    updateOrderStatus,
    decideOrder,
    assignRestaurantPartner,
    getCancelRefundQuote,
    cancelAndRefund,
  };
};
