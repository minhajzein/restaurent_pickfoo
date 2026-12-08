import { RestaurantFormData } from '@/schemas';

export interface Restaurant
  extends Omit<RestaurantFormData, 'agreementAccepted' | 'restaurantTypes'> {
  _id: string;
  owner: string;
  /** Globally unique URL-safe identifier. */
  slug?: string;
  status: 'active' | 'pending' | 'suspended' | 'rejected' | 'inactive';
  isVerified: boolean;
  createdAt: string;
  updatedAt: string;
  // Metadata
  isOpen: boolean;
  resetOverride?: boolean;
  rating?: number;
  numReviews?: number;
  restaurantTypes?: string[];
  /** Pure Veg tag — restaurant serves only vegetarian food. */
  isPureVegetarian?: boolean;
  brandLogo?: string;
}
