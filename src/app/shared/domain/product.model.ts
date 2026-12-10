export type ProductCategory = 'Carteras' | 'Accesorios';

export interface Measurement {
  label: string;
  value: string;
}

/** Conjunto de medidas generales del producto; `title` es opcional (p. ej. «Correa»). */
export interface MeasurementGroup {
  title?: string;
  measurements: Measurement[];
}

/** Versión del producto con precio propio, por ejemplo un tamaño (Baby Niki, Mid Niki). */
export interface ProductVariant {
  label: string;
  price: number;
  measurements?: Measurement[];
}

/**
 * Producto del catálogo o de la tienda física.
 * Un producto tiene `price` (precio único) **o** `variants` (cada una con su precio y medidas),
 * nunca ambos; la prueba `product-data.spec.ts` lo comprueba sobre los JSON reales.
 */
export interface Product {
  id: string;
  name: string;
  description?: string;
  price?: number;
  variants?: ProductVariant[];
  measurementGroups?: MeasurementGroup[];
  imageUrl: string;
  galleryImageUrls?: string[];
  category: ProductCategory;
  material?: string;
  /** Unidades disponibles; solo se muestra en la tienda física. */
  stock?: number;
  isFeatured?: boolean;
}

export const PRODUCT_CATEGORIES: readonly ProductCategory[] = ['Carteras', 'Accesorios'];

/** Precio mínimo y máximo del producto, o `null` si no tiene precio publicado. */
export function priceRange(product: Product): { min: number; max: number } | null {
  const prices = product.variants?.length
    ? product.variants.map(variant => variant.price)
    : product.price !== undefined ? [product.price] : [];
  return prices.length ? { min: Math.min(...prices), max: Math.max(...prices) } : null;
}

/** Devuelve una copia ordenada alfabéticamente por nombre, con reglas del español. */
export function sortProductsByName(products: readonly Product[]): Product[] {
  return [...products].sort((a, b) => a.name.localeCompare(b.name, 'es'));
}

/** Categoría en minúsculas para usarla en la URL: `Accesorios` → `accesorios`. */
export function categorySlug(category: ProductCategory): string {
  return category.toLowerCase();
}

/** Inverso de `categorySlug`; devuelve `undefined` si el texto no es una categoría conocida. */
export function categoryFromSlug(slug: string | null | undefined): ProductCategory | undefined {
  const normalized = slug?.trim().toLowerCase();
  return PRODUCT_CATEGORIES.find(category => categorySlug(category) === normalized);
}
