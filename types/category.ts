export interface Category {
  _id: string;
  name: string;
  /** Globally unique URL-safe identifier. */
  slug?: string;
  image?: string;
  parent?: string | null;
  owner: string;
  createdAt: string;
  updatedAt: string;
}
