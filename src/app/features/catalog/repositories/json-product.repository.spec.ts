import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { Product } from '../models/product';
import { provideJsonProductRepository } from './json-product.repository';
import { ProductRepository } from './product.repository';

describe('JsonProductRepository', () => {
  const catalogUrl = '/assets/data/products.json';
  const storeUrl = '/assets/data/physical-store-products.json';
  const products: Product[] = [
    { id: 'bag-grecia', name: 'Grecia', category: 'Carteras', imageUrl: '/grecia.jpeg' },
    { id: 'bag-nerea', name: 'Nerea', category: 'Carteras', imageUrl: '/nerea.jpeg' }
  ];
  let repository: ProductRepository;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideJsonProductRepository()]
    });
    repository = TestBed.inject(ProductRepository);
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());

  it('reads each source from its own JSON file', async () => {
    const catalog = firstValueFrom(repository.getAll('catalog'));
    const store = firstValueFrom(repository.getAll('physical-store'));
    http.expectOne(catalogUrl).flush(products);
    http.expectOne(storeUrl).flush([]);
    expect(await catalog).toEqual(products);
    expect(await store).toEqual([]);
  });

  it('downloads a source only once for lists and details', async () => {
    const list = firstValueFrom(repository.getAll('catalog'));
    const detail = firstValueFrom(repository.getById('catalog', 'bag-nerea'));
    http.expectOne(catalogUrl).flush(products);
    expect(await list).toHaveLength(2);
    expect((await detail)?.name).toBe('Nerea');
    expect(await firstValueFrom(repository.getById('catalog', 'bag-grecia'))).toEqual(products[0]);
    http.expectNone(catalogUrl);
  });

  it('returns null for an unknown id', async () => {
    const detail = firstValueFrom(repository.getById('catalog', 'missing'));
    http.expectOne(catalogUrl).flush(products);
    expect(await detail).toBeNull();
  });

  it('forgets a failed download so the next call retries', async () => {
    const failed = firstValueFrom(repository.getAll('physical-store'));
    http.expectOne(storeUrl).flush('offline', { status: 503, statusText: 'Unavailable' });
    await expect(failed).rejects.toBeTruthy();
    const retried = firstValueFrom(repository.getAll('physical-store'));
    http.expectOne(storeUrl).flush(products);
    expect(await retried).toEqual(products);
  });
});
