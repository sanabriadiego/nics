export type ProductCategory = 'Carteras' | 'Accesorios';

export interface Product {
  id: string;
  name: string;
  description?: string;
  price?: number;
  priceOptions?: { label: string; price: number }[];
  measurementGroups?: { title?: string; measurements: { label: string; value: string }[] }[];
  imageUrl: string;
  galleryImageUrls?: string[];
  category: ProductCategory;
  material?: string;
  stock?: number;
  isFeatured?: boolean;
}
