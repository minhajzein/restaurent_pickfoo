'use client';

import { useEffect, useState } from 'react';
import {
  ClipboardList,
  Clock,
  MapPin,
  User,
  Store,
  CheckCircle2,
  Package,
  ExternalLink,
  Bike,
  ShoppingBag,
  Wifi,
  Loader2,
  X,
} from 'lucide-react';
import {
  useOrders,
  Order,
  OrderItem,
  partnerPickupLiveLine,
} from '@/hooks/useOrders';
import { useDeliveryPartners } from '@/hooks/useDeliveryPartners';
import { toast } from 'sonner';
import { AxiosError } from 'axios';

/** Owners can mark ready only this long after Start Preparing (restaurant-api enforces it too). */
const MIN_PREP_BEFORE_READY_MS = 5 * 60_000;

function MarkReadyButton({
  preparingStartedAt,
  onClick,
}: {
  preparingStartedAt?: string;
  onClick: () => void;
}) {
  const startedMs = preparingStartedAt ? Date.parse(preparingStartedAt) : NaN;
  const allowedAtMs = Number.isFinite(startedMs) ? startedMs + MIN_PREP_BEFORE_READY_MS : 0;
  const [now, setNow] = useState(() => Date.now());
  const leftMs = Math.max(0, allowedAtMs - now);

  useEffect(() => {
    if (leftMs <= 0) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [leftMs > 0]); // eslint-disable-line react-hooks/exhaustive-deps

  if (leftMs > 0) {
    const totalSec = Math.ceil(leftMs / 1000);
    const label = `${Math.floor(totalSec / 60)}:${String(totalSec % 60).padStart(2, '0')}`;
    return (
      <button
        onClick={() => toast.warning(`Cook the food first. You can mark this order ready in ${label}.`)}
        className="bg-white/10 text-white/60 px-4 py-2 rounded-xl text-[9px] sm:text-[10px] font-black uppercase tracking-widest whitespace-nowrap border border-white/10 cursor-not-allowed"
      >
        Mark Ready in {label}
      </button>
    );
  }
  return (
    <button
      onClick={onClick}
      className="bg-[#98E32F] text-[#013644] px-4 py-2 rounded-xl text-[9px] sm:text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all whitespace-nowrap"
    >
      Mark Ready
    </button>
  );
}

/** Owners may cancel + refund a paid order this long after payment, before preparing. */
const OWNER_CANCEL_WINDOW_MS = 2 * 60_000;

function OutOfStockCancelButton({
  confirmedAt,
  onClick,
}: {
  confirmedAt?: string;
  onClick: () => void;
}) {
  const confirmedMs = confirmedAt ? Date.parse(confirmedAt) : NaN;
  const untilMs = Number.isFinite(confirmedMs) ? confirmedMs + OWNER_CANCEL_WINDOW_MS : 0;
  const [now, setNow] = useState(() => Date.now());
  const leftMs = Math.max(0, untilMs - now);

  useEffect(() => {
    if (leftMs <= 0) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [leftMs > 0]); // eslint-disable-line react-hooks/exhaustive-deps

  if (leftMs <= 0) return null;
  const totalSec = Math.ceil(leftMs / 1000);
  const label = `${Math.floor(totalSec / 60)}:${String(totalSec % 60).padStart(2, '0')}`;
  return (
    <button
      onClick={onClick}
      className="bg-red-500/20 text-red-400 px-4 py-2 rounded-xl text-[9px] sm:text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all whitespace-nowrap border border-red-500/30"
    >
      Out of stock? Cancel &amp; refund ({label})
    </button>
  );
}

function shortDate(iso?: string | null): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? null
    : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

export default function OwnerOrdersPage() {
  const {
    useMyOrders,
    updateOrderStatus,
    decideOrder,
    assignRestaurantPartner,
    getCancelRefundQuote,
    cancelAndRefund,
  } = useOrders();
  const [cancelOrder, setCancelOrder] = useState<Order | null>(null);
  const [cancelQuote, setCancelQuote] = useState<{
    refundAmount: number;
    instantRefundFee: number | null;
    instantRefund?: boolean;
    expectedBy?: string | null;
  } | null>(null);
  const [cancelItems, setCancelItems] = useState<string[]>([]);

  const openCancelRefund = async (order: Order) => {
    try {
      const quote = await getCancelRefundQuote(order._id);
      if (!quote.allowed) {
        toast.warning(quote.reason || 'This order can no longer be cancelled here.');
        return;
      }
      setCancelQuote(quote);
      setCancelItems(order.items.length === 1 ? [order.items[0].name] : []);
      setCancelOrder(order);
    } catch (error) {
      const err = error as AxiosError<{ message: string }>;
      toast.error(err.response?.data?.message || 'Could not check this order');
    }
  };

  const submitCancelRefund = async () => {
    if (!cancelOrder) return;
    if (cancelOrder.items.length > 1 && cancelItems.length === 0) {
      toast.warning('Select the item(s) that are out of stock.');
      return;
    }
    try {
      const res = await cancelAndRefund.mutateAsync({
        id: cancelOrder._id,
        itemNames: cancelItems,
      });
      const r = res.refund;
      const fee = r.feeCharged > 0 ? ` ₹${r.feeCharged} fee deducted from your wallet.` : '';
      toast.success(
        `Order cancelled. ₹${r.amount} refunded to the customer ${
          r.instant
            ? 'instantly'
            : shortDate(r.expectedBy)
              ? `— their bank credits it by ${shortDate(r.expectedBy)}`
              : 'in 5–7 working days'
        }.${fee}`,
      );
      setCancelOrder(null);
    } catch (error) {
      const err = error as AxiosError<{ message: string }>;
      toast.error(err.response?.data?.message || 'Refund failed. Nothing was refunded.');
    }
  };
  const { useAvailablePartners } = useDeliveryPartners();
  // Poll every 30 s as a safety net — the layout socket drives live invalidation.
  const { data: orders, isLoading } = useMyOrders({ refetchInterval: 30_000 });
  const [assignOrderId, setAssignOrderId] = useState<string | null>(null);
  const { data: availablePartners, isLoading: isPartnersLoading } =
    useAvailablePartners(Boolean(assignOrderId));

  const handleStatusUpdate = async (
    id: string,
    newStatus: string,
    orderType?: 'pickup' | 'delivery',
  ) => {
    try {
      await updateOrderStatus.mutateAsync({ id, status: newStatus, orderType });
      toast.success(`Order status updated to ${newStatus}`);
    } catch (error) {
      const err = error as AxiosError<{ message: string }>;
      toast.error(err.response?.data?.message || 'Failed to update status');
    }
  };

  const handleDecision = async (
    id: string,
    decision: 'accepted' | 'rejected',
    orderType?: 'pickup' | 'delivery',
  ) => {
    try {
      await decideOrder.mutateAsync({
        id,
        decision,
        orderType,
        reason:
          decision === 'rejected'
            ? 'Restaurant is unable to fulfill this order right now.'
            : undefined,
      });
      toast.success(
        decision === 'accepted'
          ? '✅ Order accepted! Customer is being notified.'
          : 'Order rejected.',
      );
    } catch (error) {
      const err = error as AxiosError<{ message: string }>;
      toast.error(err.response?.data?.message || 'Failed to process decision');
    }
  };

  const handleAssignPartner = async (partnerId: string, partnerName: string) => {
    if (!assignOrderId) return;
    try {
      await assignRestaurantPartner.mutateAsync({
        id: assignOrderId,
        partnerId,
      });
      toast.success(`Assigned ${partnerName}`);
      setAssignOrderId(null);
    } catch (error) {
      const err = error as AxiosError<{ message: string }>;
      toast.error(err.response?.data?.message || 'Failed to assign partner');
    }
  };

  const canAssignPartner = (order: Order) =>
    order.orderType === 'delivery' &&
    ['confirmed', 'preparing', 'ready'].includes(order.status) &&
    !order.restaurantDeliveryPartner;

  const statusColors: Record<Order['status'], string> = {
    'awaiting-owner': 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
    'accepted-awaiting-payment': 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    pending: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
    confirmed: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    preparing: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
    ready: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
    'out-for-delivery': 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
    delivered: 'bg-[#98E32F]/10 text-[#98E32F] border-[#98E32F]/20',
    cancelled: 'bg-red-500/10 text-red-500 border-red-500/20',
    rejected: 'bg-red-500/10 text-red-500 border-red-500/20',
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock size={14} />;
      case 'preparing':
        return <Package size={14} />;
      case 'ready':
        return <CheckCircle2 size={14} />;
      case 'out-for-delivery':
        return <CheckCircle2 size={14} />;
      case 'delivered':
        return <CheckCircle2 size={14} />;
      default:
        return <Clock size={14} />;
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-3">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Orders Management
          </h2>
          <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-[#98E32F]/10 border border-[#98E32F]/20">
            <Wifi size={11} className="text-[#98E32F] animate-pulse" />
            <span className="text-[9px] font-black uppercase tracking-widest text-[#98E32F]">
              Live
            </span>
          </div>
        </div>
        <p className="text-white/60 text-sm sm:text-base">
          Real-time order tracking and management. New orders appear automatically.
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-32 bg-white/5 rounded-[2rem] border border-white/10 animate-pulse"
            ></div>
          ))}
        </div>
      ) : orders?.length === 0 ? (
        <div className="bg-white/5 border border-white/10 rounded-3xl sm:rounded-[2.5rem] p-10 sm:p-20 flex flex-col items-center justify-center text-center">
          <div className="w-16 h-16 sm:w-20 sm:h-20 bg-white/5 rounded-full flex items-center justify-center mb-6 text-white/10">
            <ClipboardList size={32} className="sm:w-10 sm:h-10" />
          </div>
          <h3 className="text-xl sm:text-2xl font-bold mb-2">No orders found</h3>
          <p className="text-white/40 max-w-md text-sm sm:text-base">
            When customers place orders at your restaurants, they will appear here
            in real-time.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders?.map((order: Order) => (
            <div
              key={order._id}
              className="bg-white/5 border border-white/10 rounded-[2rem] p-6 hover:border-[#98E32F]/30 transition-all group"
            >
              <div className="flex flex-col lg:flex-row gap-6 lg:items-center">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-4 flex-wrap">
                    <span className="text-[10px] font-black uppercase tracking-widest text-white/20">
                      Order #{order._id.slice(-6)}
                    </span>
                    {order.status === 'delivered' && order.paymentStatus === 'refunded' ? (
                      // Delivered, then refunded in full: show it as refunded.
                      <div className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border flex items-center gap-1.5 bg-sky-500/10 text-sky-300 border-sky-500/20">
                        refunded
                      </div>
                    ) : (
                      <div
                        className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border flex items-center gap-1.5 ${statusColors[order.status]}`}
                      >
                        {getStatusIcon(order.status)}
                        {order.status.replace(/-/g, ' ')}
                      </div>
                    )}
                    {order.orderType && (
                      <div className="px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-widest border border-white/10 bg-white/5 text-white/70 flex items-center gap-1">
                        {order.orderType === 'pickup' ? (
                          <Bike size={12} />
                        ) : (
                          <ShoppingBag size={12} />
                        )}
                        {order.orderType === 'pickup'
                          ? 'Pickup (Pickfoo partner)'
                          : 'Delivery (Restaurant)'}
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/5 flex items-center justify-center text-[#98E32F]">
                        <User size={16} className="sm:w-4 sm:h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] text-white/30 font-bold uppercase tracking-tighter leading-none mb-1">
                          Customer
                        </p>
                        <p className="font-bold text-sm truncate">
                          {order.user?.externalUserId || 'Pickfoo customer'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/5 flex items-center justify-center text-[#98E32F]">
                        <Store size={16} className="sm:w-4 sm:h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] text-white/30 font-bold uppercase tracking-tighter leading-none mb-1">
                          Restaurant
                        </p>
                        <p className="font-bold text-sm truncate">
                          {order.restaurant?.name || 'Unknown'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/5 flex items-center justify-center text-[#98E32F]">
                        <MapPin size={16} className="sm:w-4 sm:h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] text-white/30 font-bold uppercase tracking-tighter leading-none mb-1">
                          Delivery Address
                        </p>
                        <p className="font-bold text-sm truncate">
                          {order.deliveryAddress}
                        </p>
                      </div>
                    </div>
                  </div>

                  {(order.orderType === 'pickup' ||
                    order.orderType === 'delivery' ||
                    order.deliveryPartnerName ||
                    order.partnerDeliveryProgress) && (
                    <p className="mt-4 text-xs text-white/50 flex items-center gap-2">
                      <Bike size={14} className="text-[#98E32F] shrink-0" />
                      {partnerPickupLiveLine(order)}
                    </p>
                  )}
                  {order.partnerReportedNotReadyAt &&
                    order.status === 'preparing' && (
                      <p className="mt-3 text-xs font-semibold text-orange-300 bg-orange-500/10 border border-orange-400/40 rounded-lg px-3 py-2">
                        Partner is at the restaurant and the order is not ready. Finish it and mark ready.
                      </p>
                    )}
                </div>

                <div className="h-px lg:h-12 lg:w-px bg-white/10"></div>

                <div className="w-full lg:w-52 flex flex-row lg:flex-col items-center lg:items-end justify-between gap-4">
                  <div className="text-left lg:text-right">
                    <p className="text-[10px] text-white/30 font-bold uppercase leading-none mb-1">
                      Total Amount
                    </p>
                    <p className="text-xl sm:text-2xl font-black text-[#98E32F]">
                      ₹{order.totalAmount}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap justify-end">
                    {order.status === 'awaiting-owner' && (
                      <>
                        <button
                          onClick={() =>
                            handleDecision(order._id, 'accepted', 'pickup')
                          }
                          className="bg-[#98E32F] text-[#013644] px-4 py-2 rounded-xl text-[9px] sm:text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all whitespace-nowrap"
                        >
                          Accept
                        </button>
                        <button
                          onClick={() => handleDecision(order._id, 'rejected')}
                          className="bg-red-500/20 text-red-400 px-4 py-2 rounded-xl text-[9px] sm:text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all whitespace-nowrap border border-red-500/30"
                        >
                          Reject
                        </button>
                      </>
                    )}
                    {order.status === 'confirmed' && (
                      <>
                        <button
                          onClick={() =>
                            handleStatusUpdate(order._id, 'preparing', 'pickup')
                          }
                          className="bg-[#98E32F] text-[#013644] px-4 py-2 rounded-xl text-[9px] sm:text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all whitespace-nowrap"
                        >
                          Prepare • Pickup
                        </button>
                        <button
                          onClick={() =>
                            handleStatusUpdate(order._id, 'preparing', 'delivery')
                          }
                          className="bg-white/10 text-white px-4 py-2 rounded-xl text-[9px] sm:text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all whitespace-nowrap border border-white/20"
                        >
                          Prepare • Delivery
                        </button>
                        {order.paymentStatus === 'paid' && !order.preparingStartedAt && (
                          <OutOfStockCancelButton
                            confirmedAt={order.confirmedAt}
                            onClick={() => openCancelRefund(order)}
                          />
                        )}
                      </>
                    )}
                    {order.status === 'preparing' && (
                      <MarkReadyButton
                        preparingStartedAt={order.preparingStartedAt}
                        onClick={() => handleStatusUpdate(order._id, 'ready')}
                      />
                    )}
                    {canAssignPartner(order) && (
                      <button
                        onClick={() => setAssignOrderId(order._id)}
                        className="bg-white/10 text-white px-4 py-2 rounded-xl text-[9px] sm:text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all whitespace-nowrap border border-white/20"
                      >
                        Assign Partner
                      </button>
                    )}
                    <button className="p-2 sm:p-2.5 rounded-xl bg-white/5 border border-white/5 hover:border-white/10 text-white/30 hover:text-white transition-all">
                      <ExternalLink size={14} className="sm:w-4 sm:h-4" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-white/5 flex flex-wrap gap-4">
                {order.items?.map((item: OrderItem, idx: number) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2 bg-white/5 px-3 py-1.5 rounded-lg border border-white/5"
                  >
                    <span className="text-[10px] font-black text-[#98E32F]">
                      {item.quantity}x
                    </span>
                    <span className="text-[11px] font-bold text-white/50">
                      {item.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {cancelOrder && cancelQuote && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[#002833] border border-white/10 rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">Out of stock — cancel order?</h3>
              <button
                onClick={() => setCancelOrder(null)}
                className="text-white/40 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>
            <p className="text-sm text-white/70">
              {cancelQuote.instantRefund === false
                ? `This payment method can't be refunded instantly. The customer gets ₹${cancelQuote.refundAmount} back in 5–7 working days${
                    shortDate(cancelQuote.expectedBy) ? `, by ${shortDate(cancelQuote.expectedBy)}` : ''
                  }. No refund fee.`
                : `The customer gets ₹${cancelQuote.refundAmount} back instantly. ${
                    cancelQuote.instantRefundFee != null && cancelQuote.instantRefundFee > 0
                      ? `An instant refund fee of ₹${cancelQuote.instantRefundFee} will be deducted from your wallet.`
                      : 'Any instant refund fee is deducted from your wallet.'
                  }`}{' '}
              The item(s) you pick are turned off for today.
            </p>
            {cancelOrder.items.length > 1 && (
              <div className="space-y-2">
                <p className="text-xs font-bold text-white/60">
                  Which item(s) are out of stock?
                </p>
                {cancelOrder.items.map((item) => (
                  <label
                    key={item.name}
                    className="flex items-center gap-3 p-3 rounded-2xl bg-white/5 border border-white/10 text-sm"
                  >
                    <input
                      type="checkbox"
                      checked={cancelItems.includes(item.name)}
                      onChange={(e) =>
                        setCancelItems((prev) =>
                          e.target.checked
                            ? [...prev, item.name]
                            : prev.filter((n) => n !== item.name),
                        )
                      }
                    />
                    {item.name}
                  </label>
                ))}
              </div>
            )}
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setCancelOrder(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-white/10"
              >
                Keep order
              </button>
              <button
                onClick={submitCancelRefund}
                disabled={cancelAndRefund.isPending}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-red-500 text-white disabled:opacity-50"
              >
                {cancelAndRefund.isPending ? 'Refunding…' : 'Cancel & refund'}
              </button>
            </div>
          </div>
        </div>
      )}

      {assignOrderId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[#002833] border border-white/10 rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold">Assign delivery partner</h3>
                <p className="text-xs text-white/50 mt-1">
                  Only approved partners who are not on duty are listed.
                </p>
              </div>
              <button
                onClick={() => setAssignOrderId(null)}
                className="text-white/40 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            {isPartnersLoading ? (
              <div className="py-10 flex justify-center">
                <Loader2 className="animate-spin text-[#98E32F]" size={24} />
              </div>
            ) : !availablePartners?.length ? (
              <p className="text-sm text-white/50 py-6">
                No available partners. Approve partners under Delivery Partners and
                ensure they are not on duty.
              </p>
            ) : (
              <div className="space-y-2 max-h-80 overflow-y-auto">
                {availablePartners.map((partner) => (
                  <button
                    key={partner._id}
                    onClick={() =>
                      handleAssignPartner(partner._id, partner.fullName)
                    }
                    disabled={assignRestaurantPartner.isPending}
                    className="w-full text-left p-4 rounded-2xl bg-white/5 border border-white/10 hover:border-[#98E32F]/40 transition-all disabled:opacity-50"
                  >
                    <p className="font-bold text-sm">{partner.fullName}</p>
                    <p className="text-xs text-white/50 mt-1">{partner.phone}</p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
