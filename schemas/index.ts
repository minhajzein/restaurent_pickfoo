import { z } from 'zod';
import { RESTAURANT_TYPES } from '@/lib/restaurantTypes';

export const restaurantSchema = z.object({
  name: z.string().min(3, 'Restaurant name must be at least 3 characters'),
  description: z.string().default(''),
  email: z.string().email('Invalid support email'),
  contactNumber: z.string().min(10, 'Invalid contact number'),
  restaurantTypes: z
    .array(z.enum(RESTAURANT_TYPES))
    .min(1, 'Select at least one restaurant type'),
  isPureVegetarian: z.boolean().default(false),
  brandLogo: z.string().optional(),
  address: z.object({
    street: z.string().min(5, 'Street address is required'),
    city: z.string().min(2, 'City is required'),
    state: z.string().min(2, 'State is required'),
    zipCode: z.string().min(5, 'Invalid zip code'),
    coordinates: z.object({
      lat: z.number(),
      lng: z.number(),
    }).optional(),
  }),
  legalDocs: z.object({
    fssaiLicenseNumber: z.string().min(14, '14-digit FSSAI number is required').max(14),
    fssaiCertificateUrl: z.string().optional(),
    panNumber: z.string().optional(),
    gstNumber: z.string().optional(),
    gstCertificateUrl: z.string().optional(),
    tradeLicenseNumber: z.string().optional(),
    tradeLicenseUrl: z.string().optional(),
    healthCertificateUrl: z.string().optional(),
  }),
  image: z.string().optional(),
  isManualOverride: z.boolean(),
  openingHours: z.array(z.object({
    day: z.number().min(0).max(6),
    openTime: z.string(),
    closeTime: z.string(),
    isClosed: z.boolean(),
  })),
  agreementAccepted: z.literal(true, {
    message: 'You must accept the partner agreement',
  }),
});

export type RestaurantFormData = z.infer<typeof restaurantSchema>;

export const menuItemSchema = z.object({
  name: z.string().min(2, 'Item name must be at least 2 characters'),
  description: z.string().min(10, 'Description is required'),
  price: z.number().min(0, 'Price cannot be negative'),
  variants: z
    .array(
      z.object({
        name: z.string().min(1, 'Variant name is required'),
        price: z.number().min(0, 'Variant price cannot be negative'),
      }),
    )
    .optional(),
  category: z.string().min(1).optional(),
  categories: z
    .array(z.string().min(1, 'Category name is required'))
    .min(1, 'Select at least one category'),
  type: z.enum(['breakfast', 'lunch', 'dinner']).default('lunch'),
  preparationTime: z
    .number()
    .min(0, 'Time to make cannot be negative')
    .default(0),
  packingCharge: z
    .number()
    .min(0, 'Packing charge cannot be negative')
    .default(0),
  isVeg: z.boolean(),
  isActive: z.boolean(),
  availableFrom: z.string().optional().default(''),
  availableTo: z.string().optional().default(''),
  image: z.string().optional(),
  ingredients: z
    .array(z.string().min(1, 'Ingredient name is required'))
    .optional(),
  restaurantTypes: z
    .array(z.enum(RESTAURANT_TYPES))
    .min(1, 'Select at least one type')
    .default(['restaurant']),
  /** Set on submit for menu create (one restaurant per owner). */
  restaurantId: z.string().optional(),
});

export type MenuItemFormData = z.infer<typeof menuItemSchema>;
