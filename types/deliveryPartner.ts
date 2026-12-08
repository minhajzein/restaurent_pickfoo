export interface DeliveryPricing {
  freeDeliveryKm: number;
  perKmCharge: number;
}

export interface RestaurantDeliveryPartner {
  _id: string;
  fullName: string;
  phone: string;
  status: string;
  isOnline?: boolean;
  onDuty?: boolean;
  rejectionReason?: string;
}

export interface DeliveryPartnersPageData {
  partners: RestaurantDeliveryPartner[];
  pricing: DeliveryPricing;
}

export function isPartnerPending(status: string) {
  return status === 'PENDING' || status === 'ONBOARDING';
}

export function isPartnerVerified(status: string) {
  return status === 'VERIFIED';
}

export function partnerStatusLabel(status: string) {
  switch (status) {
    case 'VERIFIED':
      return 'Approved';
    case 'PENDING':
    case 'ONBOARDING':
      return 'Waiting for approval';
    case 'REJECTED':
      return 'Rejected';
    default:
      return status;
  }
}
