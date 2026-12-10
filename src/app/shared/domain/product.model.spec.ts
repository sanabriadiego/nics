import { Product, priceRange, sortProductsByName } from './product.model';

describe('product model helpers', () => {
  const base: Product = { id: 'x', name: 'X', category: 'Carteras', imageUrl: '/x.jpeg' };
  it('derives the price range from variants first, then from the single price', () => {
    expect(priceRange({ ...base, price: 999, variants: [{ label: 'B', price: 170 }, { label: 'A', price: 130 }] }))
      .toEqual({ min: 130, max: 170 });
    expect(priceRange({ ...base, price: 0 })).toEqual({ min: 0, max: 0 });
    expect(priceRange(base)).toBeNull();
  });
  it('sorts by name with Spanish rules without mutating the input', () => {
    const input = [{ ...base, name: 'Ñandú' }, { ...base, name: 'Nina' }, { ...base, name: 'Ágata' }];
    expect(sortProductsByName(input).map(p => p.name)).toEqual(['Ágata', 'Nina', 'Ñandú']);
    expect(input[0].name).toBe('Ñandú');
  });
});
