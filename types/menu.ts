import { MenuItemFormData } from '@/schemas';
import { Restaurant } from './restaurant';

export interface MenuItem extends Omit<MenuItemFormData, 'restaurantTypes' | 'categories' | 'category'> {
  _id: string;
  owner: string;
  restaurants: (string | Restaurant)[];
  createdAt: string;
  updatedAt: string;
  restaurantTypes?: string[];
  category: string;
  categories?: string[];
}
