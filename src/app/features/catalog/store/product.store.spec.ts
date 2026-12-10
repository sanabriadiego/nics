import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { ProductStore, filterProducts } from './product.store';
import { ProductRepository } from '../../../shared/domain/product.repository';
import { Product } from '../../../shared/domain/product.model';

describe('ProductStore', () => {
  const products: Product[] = [
    { id: 'v', name: 'Vicky', category: 'Carteras', imageUrl: '/v.jpeg' },
    { id: 'g', name: 'Grecia', category: 'Carteras', imageUrl: '/g.jpeg', description: 'Artesanal' },
    { id: 'p', name: 'Portagafas', category: 'Accesorios', imageUrl: '/p.jpeg' }
  ];

  it('loads catalog products and defaults featured to false', async () => {
    const getAll = vi.fn(() => of(products));
    TestBed.configureTestingModule({ providers: [ProductStore, { provide: ProductRepository, useValue: { getAll } }] });
    const store = TestBed.inject(ProductStore);
    await TestBed.inject(ApplicationRef).whenStable();
    expect(getAll).toHaveBeenCalledWith('catalog');
    expect(store.loading()).toBe(false);
    expect(store.products().length).toBe(3);
    expect(store.products().every(p => p.isFeatured === false)).toBe(true);
  });

  describe('filterProducts', () => {
    it('keeps the category and sorts alphabetically', () => {
      expect(filterProducts(products, 'Carteras', '').map(p => p.name)).toEqual(['Grecia', 'Vicky']);
      expect(filterProducts(products, 'Accesorios', '').map(p => p.name)).toEqual(['Portagafas']);
    });
    it('searches names and optional descriptions, ignoring case and spaces', () => {
      expect(filterProducts(products, 'Carteras', ' VIC ').map(p => p.id)).toEqual(['v']);
      expect(filterProducts(products, 'Carteras', 'artesanal').map(p => p.id)).toEqual(['g']);
      expect(filterProducts(products, 'Carteras', 'missing')).toEqual([]);
    });
  });
});
