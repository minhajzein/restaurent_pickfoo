'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/axios';
import { RestaurantFormData } from '@/schemas';
import { Restaurant } from '@/types/restaurant';

export const useRestaurants = () => {
  const queryClient = useQueryClient();

  const useMyRestaurants = () => useQuery<Restaurant[]>({
    queryKey: ['my-restaurants'],
    queryFn: async () => {
      const { data } = await api.get('/restaurants/my-restaurants');
      return data.data;
    },
  });

  const createRestaurant = useMutation({
    mutationFn: async (restaurantData: RestaurantFormData) => {
      const { agreementAccepted: _agreement, ...payload } = restaurantData;
      const { data } = await api.post('/restaurants', payload);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-restaurants'] });
    },
  });

  const updateRestaurant = useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string;
      data: Partial<Omit<Restaurant, 'agreementAccepted'>> & Record<string, unknown>;
    }) => {
      const response = await api.put(`/restaurants/${id}`, data);
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-restaurants'] });
    },
  });

  const submitForVerification = useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.put(`/restaurants/${id}/submit-verification`);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-restaurants'] });
    },
  });

  const deleteRestaurant = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/restaurants/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-restaurants'] });
    },
  });

  const verifyGstin = useMutation({
    mutationFn: async (gstin: string) => {
      const { data } = await api.post('/restaurants/verify-gstin', { gstin });
      return data.data ?? data;
    },
  });

  const sendPhoneOtp = useMutation({
    mutationFn: async (phone: string) => {
      const { data } = await api.post('/auth/phone/contact/send-otp', { phone });
      return (data.message as string) || 'OTP sent';
    },
  });

  const resendPhoneOtp = useMutation({
    mutationFn: async (phone: string) => {
      const { data } = await api.post('/auth/phone/contact/resend-otp', { phone });
      return (data.message as string) || 'OTP resent';
    },
  });

  const verifyPhoneOtp = useMutation({
    mutationFn: async ({ phone, otp }: { phone: string; otp: string }) => {
      const { data } = await api.post('/auth/phone/contact/verify', { phone, otp });
      return (data.phone as string) || phone;
    },
  });

  return {
    useMyRestaurants,
    createRestaurant,
    updateRestaurant,
    submitForVerification,
    deleteRestaurant,
    verifyGstin,
    sendPhoneOtp,
    resendPhoneOtp,
    verifyPhoneOtp,
  };
};
