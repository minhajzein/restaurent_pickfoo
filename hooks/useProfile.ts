'use client';

import { useMutation } from '@tanstack/react-query';
import api from '@/lib/axios';
import { useAuthStore } from '@/store/useAuthStore';

export interface ProfileChangeInput {
  name?: string;
  email?: string;
  password?: string;
  profilePicture?: string;
}

export const useProfile = () => {
  const setAuth = useAuthStore((s) => s.setAuth);

  const requestProfileChangeOtp = useMutation({
    mutationFn: async (payload: ProfileChangeInput) => {
      const { data } = await api.post('/auth/profile-change/request-otp', payload);
      return data;
    },
  });

  const verifyProfileChangeOtp = useMutation({
    mutationFn: async (otp: string) => {
      const { data } = await api.post('/auth/profile-change/verify-otp', { otp });
      if (data.user) {
        setAuth({
          id: data.user.id || data.user._id,
          name: data.user.name,
          email: data.user.email,
          role: data.user.role,
          profilePicture: data.user.profilePicture || '',
        });
      }
      return data;
    },
  });

  return {
    requestProfileChangeOtp,
    verifyProfileChangeOtp,
  };
};
