'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Loader2, Mail, UserRound, Shield } from 'lucide-react';
import { toast } from 'sonner';
import { useAuthStore } from '@/store/useAuthStore';
import { useProfile } from '@/hooks/useProfile';

export default function ProfilePage() {
  const { user } = useAuthStore();
  const { requestProfileChangeOtp, verifyProfileChangeOtp } = useProfile();

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await requestProfileChangeOtp.mutateAsync({
        name: name.trim() || undefined,
        email: email.trim() || undefined,
        password: password.trim() || undefined,
      });
      setOtpSent(true);
      toast.success('OTP sent to your email');
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Failed to start profile update';
      toast.error(message);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp.trim()) {
      toast.error('Enter the OTP');
      return;
    }
    try {
      await verifyProfileChangeOtp.mutateAsync(otp.trim());
      toast.success('Profile updated');
      setPassword('');
      setOtp('');
      setOtpSent(false);
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Invalid OTP';
      toast.error(message);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div>
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Profile</h2>
        <p className="text-white/60 text-sm sm:text-base">
          View and update your account details.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white/5 border border-white/10 rounded-3xl p-6 sm:p-8 space-y-4">
          <div className="w-20 h-20 rounded-full overflow-hidden bg-white/10 relative">
            {user?.profilePicture ? (
              <Image
                src={user.profilePicture}
                alt={user.name}
                fill
                className="object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-[#98E32F]">
                <UserRound size={32} />
              </div>
            )}
          </div>
          <div>
            <h3 className="text-xl font-bold">{user?.name}</h3>
            <p className="text-sm text-white/50 flex items-center gap-2 mt-1">
              <Mail size={14} />
              {user?.email}
            </p>
            <p className="text-xs text-white/40 flex items-center gap-2 mt-2 uppercase tracking-widest font-bold">
              <Shield size={12} />
              {user?.role}
            </p>
          </div>
        </div>

        <form
          onSubmit={otpSent ? handleVerify : handleRequestOtp}
          className="lg:col-span-2 bg-white/5 border border-white/10 rounded-3xl p-6 sm:p-8 space-y-4"
        >
          <h3 className="font-bold">Edit personal info</h3>
          <p className="text-xs text-white/40">
            Changes require an email OTP for security.
          </p>

          <div>
            <label className="text-[10px] font-black uppercase tracking-widest text-white/40 mb-2 block">
              Full name
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 outline-none focus:border-[#98E32F]/50 text-sm"
            />
          </div>

          <div>
            <label className="text-[10px] font-black uppercase tracking-widest text-white/40 mb-2 block">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 outline-none focus:border-[#98E32F]/50 text-sm"
            />
          </div>

          <div>
            <label className="text-[10px] font-black uppercase tracking-widest text-white/40 mb-2 block">
              New password (optional)
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 outline-none focus:border-[#98E32F]/50 text-sm"
              placeholder="Leave blank to keep current"
            />
          </div>

          {otpSent && (
            <div>
              <label className="text-[10px] font-black uppercase tracking-widest text-white/40 mb-2 block">
                OTP
              </label>
              <input
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 outline-none focus:border-[#98E32F]/50 text-sm"
                placeholder="Enter OTP from email"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={
              requestProfileChangeOtp.isPending ||
              verifyProfileChangeOtp.isPending
            }
            className="bg-[#98E32F] text-[#013644] px-6 py-3 rounded-2xl text-sm font-black flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {(requestProfileChangeOtp.isPending ||
              verifyProfileChangeOtp.isPending) && (
              <Loader2 size={16} className="animate-spin" />
            )}
            {otpSent ? 'Verify & save' : 'Send OTP'}
          </button>
        </form>
      </div>
    </div>
  );
}
