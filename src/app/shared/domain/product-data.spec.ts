import catalogData from '../../../../public/assets/data/products.json';
import physicalStoreData from '../../../../public/assets/data/physical-store-products.json';
import { PRODUCT_CATEGORIES, Product } from './product.model';

/**
 * Valida los JSON reales que edita a mano el equipo. Si alguien añade un producto con un
 * error (id repetido, categoría mal escrita, precio y variantes a la vez…), falla `npm test`
 * antes de publicar.
 */
describe.each([
  ['products.json', catalogData as unknown as Product[]],
  ['physical-store-products.json', physicalStoreData as unknown as Product[]]
])('%s', (_file, products) => {
  it('has unique ids', () => {
    const ids = products.map(product => product.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it.each(products.map(product => [product.id, product] as const))('%s is well formed', (_id, product) => {
    expect(product.name.trim()).not.toBe('');
    expect(PRODUCT_CATEGORIES).toContain(product.category);
    expect(product.imageUrl).toMatch(/^\/assets\/images\//);
    for (const url of product.galleryImageUrls ?? []) expect(url).toMatch(/^\/assets\/images\//);
    expect(product.price !== undefined && (product.variants?.length ?? 0) > 0).toBe(false);
    for (const variant of product.variants ?? []) {
      expect(variant.label.trim()).not.toBe('');
      expect(variant.price).toBeGreaterThanOrEqual(0);
    }
    if (product.price !== undefined) expect(product.price).toBeGreaterThanOrEqual(0);
    if (product.stock !== undefined) expect(Number.isInteger(product.stock) && product.stock >= 0).toBe(true);
    expect(product).not.toHaveProperty('priceOptions');
  });
});
