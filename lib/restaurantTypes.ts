export const RESTAURANT_TYPES = [
  'restaurant',
  'cafe',
  'bakery',
  'coolbar',
  'hotbar',
  'home_made',
] as const;

export type RestaurantType = (typeof RESTAURANT_TYPES)[number];

export const RESTAURANT_TYPE_LABELS: Record<RestaurantType, string> = {
  restaurant: 'Restaurant',
  cafe: 'Cafe',
  bakery: 'Bakery',
  coolbar: 'Cool Bar',
  hotbar: 'Hot Bar',
  home_made: 'Home Made',
};

export function restaurantTypeLabel(type: string) {
  return RESTAURANT_TYPE_LABELS[type as RestaurantType] ?? type;
}
