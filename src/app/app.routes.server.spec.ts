import { EnvironmentInjector, runInInjectionContext } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { ProductRepository } from './shared/domain/product.repository';
import { serverRoutes } from './app.routes.server';

describe('serverRoutes', () => {
  it('prerenders one page per product of each source', async () => {
    const getAll = vi.fn((source: string) => of(source === 'catalog'
      ? [{ id: 'bag-niki' }, { id: 'bag-grecia' }] : [{ id: 'store-paula-multicolor' }]));
    TestBed.configureTestingModule({ providers: [{ provide: ProductRepository, useValue: { getAll } }] });
    const injector = TestBed.inject(EnvironmentInjector);
    const params = (path: string) => {
      const route = serverRoutes.find(r => r.path === path) as { getPrerenderParams: () => Promise<unknown> };
      return runInInjectionContext(injector, () => route.getPrerenderParams());
    };
    expect(await params('catalogo/:id')).toEqual([{ id: 'bag-niki' }, { id: 'bag-grecia' }]);
    expect(await params('tienda-fisica/:id')).toEqual([{ id: 'store-paula-multicolor' }]);
  });
});
