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

/** Devuelve una copia ordenada alfabéticamente por nombre, con reglas del español. */
export function sortProductsByName(products: readonly Product[]): Product[] {
  return [...products].sort((a, b) => a.name.localeCompare(b.name, 'es'));
}
