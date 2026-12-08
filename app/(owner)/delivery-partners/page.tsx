'use client';

import { useEffect, useState } from 'react';
import {
  Bike,
  CheckCircle2,
  Loader2,
  Plus,
  UserPlus,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { useDeliveryPartners } from '@/hooks/useDeliveryPartners';
import {
  isPartnerPending,
  isPartnerVerified,
  partnerStatusLabel,
} from '@/types/deliveryPartner';

export default function DeliveryPartnersPage() {
  const {
    usePartners,
    invitePartner,
    approvePartner,
    rejectPartner,
    updatePricing,
  } = useDeliveryPartners();
  const { data, isLoading } = usePartners();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [freeDeliveryKm, setFreeDeliveryKm] = useState('0');
  const [perKmCharge, setPerKmCharge] = useState('0');

  useEffect(() => {
    if (!data?.pricing) return;
    setFreeDeliveryKm(String(data.pricing.freeDeliveryKm ?? 0));
    setPerKmCharge(String(data.pricing.perKmCharge ?? 0));
  }, [data?.pricing]);

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || phone.trim().length < 10) {
      toast.error('Enter partner name and a valid phone number');
      return;
    }
    try {
      await invitePartner.mutateAsync({
        fullName: fullName.trim(),
        phone: phone.trim(),
      });
      toast.success('Partner invited');
      setFullName('');
      setPhone('');
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Failed to invite partner';
      toast.error(message);
    }
  };

  const handleSavePricing = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updatePricing.mutateAsync({
        freeDeliveryKm: Number(freeDeliveryKm) || 0,
        perKmCharge: Number(perKmCharge) || 0,
      });
      toast.success('Delivery pricing updated');
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Failed to update pricing';
      toast.error(message);
    }
  };

  const handleApprove = async (id: string) => {
    try {
      await approvePartner.mutateAsync(id);
      toast.success('Partner approved');
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Failed to approve partner';
      toast.error(message);
    }
  };

  const handleReject = async (id: string) => {
    const reason = window.prompt('Rejection reason (optional)') ?? undefined;
    try {
      await rejectPartner.mutateAsync({ id, reason: reason || undefined });
      toast.success('Partner rejected');
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Failed to reject partner';
      toast.error(message);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div>
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Delivery Partners</h2>
        <p className="text-white/60 text-sm sm:text-base">
          Invite, approve, and price restaurant-owned delivery partners.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form
          onSubmit={handleInvite}
          className="bg-white/5 border border-white/10 p-6 sm:p-8 rounded-3xl space-y-4"
        >
          <h3 className="font-bold flex items-center gap-2">
            <UserPlus size={18} className="text-[#98E32F]" />
            Invite partner
          </h3>
          <input
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Full name"
            className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 outline-none focus:border-[#98E32F]/50 text-sm"
            required
          />
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Phone number"
            className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 outline-none focus:border-[#98E32F]/50 text-sm"
            required
          />
          <button
            type="submit"
            disabled={invitePartner.isPending}
            className="bg-[#98E32F] text-[#013644] px-6 py-3 rounded-2xl text-sm font-black flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {invitePartner.isPending ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <Plus size={18} />
            )}
            Send invite
          </button>
        </form>

        <form
          onSubmit={handleSavePricing}
          className="bg-white/5 border border-white/10 p-6 sm:p-8 rounded-3xl space-y-4"
        >
          <h3 className="font-bold flex items-center gap-2">
            <Bike size={18} className="text-[#98E32F]" />
            Delivery pricing
          </h3>
          <div>
            <label className="text-[10px] font-black uppercase tracking-widest text-white/40 mb-2 block">
              Free delivery km
            </label>
            <input
              type="number"
              min="0"
              step="0.1"
              value={freeDeliveryKm}
              onChange={(e) => setFreeDeliveryKm(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 outline-none focus:border-[#98E32F]/50 text-sm"
            />
          </div>
          <div>
            <label className="text-[10px] font-black uppercase tracking-widest text-white/40 mb-2 block">
              Per km charge (₹)
            </label>
            <input
              type="number"
              min="0"
              step="0.1"
              value={perKmCharge}
              onChange={(e) => setPerKmCharge(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 outline-none focus:border-[#98E32F]/50 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={updatePricing.isPending}
            className="bg-white/5 border border-white/10 px-6 py-3 rounded-2xl text-sm font-bold hover:bg-white/10 disabled:opacity-50"
          >
            {updatePricing.isPending ? 'Saving…' : 'Save pricing'}
          </button>
        </form>
      </div>

      <div className="bg-white/5 border border-white/10 rounded-[2.5rem] overflow-hidden">
        {isLoading ? (
          <div className="p-16 flex justify-center">
            <Loader2 className="animate-spin text-[#98E32F]" size={28} />
          </div>
        ) : !data?.partners.length ? (
          <div className="p-16 text-center text-white/40 text-sm">
            No delivery partners yet. Invite your first rider above.
          </div>
        ) : (
          <div className="divide-y divide-white/[0.03]">
            {data.partners.map((partner) => (
              <div
                key={partner._id}
                className="p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-bold text-lg">{partner.fullName}</h3>
                    <span className="text-[10px] font-black uppercase tracking-widest bg-white/5 border border-white/10 px-2.5 py-1 rounded-full text-white/60">
                      {partnerStatusLabel(partner.status)}
                    </span>
                    {partner.onDuty && (
                      <span className="text-[10px] font-black uppercase tracking-widest bg-orange-500/10 text-orange-400 px-2.5 py-1 rounded-full">
                        On duty
                      </span>
                    )}
                    {partner.isOnline && (
                      <span className="text-[10px] font-black uppercase tracking-widest bg-[#98E32F]/10 text-[#98E32F] px-2.5 py-1 rounded-full">
                        Online
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-white/60 mt-1">{partner.phone}</p>
                  {partner.rejectionReason && (
                    <p className="text-xs text-red-400 mt-1">{partner.rejectionReason}</p>
                  )}
                </div>
                {isPartnerPending(partner.status) && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleApprove(partner._id)}
                      disabled={approvePartner.isPending}
                      className="px-4 py-2.5 rounded-xl bg-[#98E32F] text-[#013644] text-sm font-black flex items-center gap-2 disabled:opacity-50"
                    >
                      <CheckCircle2 size={14} />
                      Approve
                    </button>
                    <button
                      onClick={() => handleReject(partner._id)}
                      disabled={rejectPartner.isPending}
                      className="px-4 py-2.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-bold flex items-center gap-2 disabled:opacity-50"
                    >
                      <XCircle size={14} />
                      Reject
                    </button>
                  </div>
                )}
                {isPartnerVerified(partner.status) && (
                  <span className="text-xs font-bold text-[#98E32F]">Ready to assign</span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
