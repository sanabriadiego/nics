import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { of, throwError } from 'rxjs';
import { CatalogPageComponent } from './catalog-page';
import { ProductRepository } from '../../../../shared/domain/product.repository';
import { routes } from '../../../../app.routes';

describe('CatalogPageComponent', () => {
  const getAll = vi.fn(() => of([
    { id: 'bag-grecia', name: 'Grecia', category: 'Carteras', imageUrl: '/grecia.jpeg' },
    { id: 'bag-vicky', name: 'Vicky', category: 'Carteras', imageUrl: '/vicky.jpeg' },
    { id: 'accessory-portagafas', name: 'Portagafas', category: 'Accesorios', imageUrl: '/portagafas.jpeg' }
  ]));
  beforeEach(() => {
    getAll.mockClear();
    TestBed.configureTestingModule({
      providers: [provideRouter(routes, withComponentInputBinding()), { provide: ProductRepository, useValue: { getAll } }]
    });
  });

  /** Deja terminar la navegación y la carga de rxResource, y vuelve a pintar. */
  async function settle(harness: RouterTestingHarness): Promise<void> {
    await new Promise(resolve => setTimeout(resolve));
    await harness.fixture.whenStable();
    harness.detectChanges();
  }

  async function open(url: string) {
    const harness = await RouterTestingHarness.create();
    const page = await harness.navigateByUrl(url, CatalogPageComponent);
    await settle(harness);
    return { harness, page };
  }

  function cards(harness: RouterTestingHarness): string[] {
    return [...harness.routeNativeElement!.querySelectorAll('app-product-card h3')].map(card => card.textContent!.trim());
  }

  it('shows bags by default with a clean URL', async () => {
    const { harness } = await open('/catalogo');
    expect(getAll).toHaveBeenCalledWith('catalog');
    expect(cards(harness)).toEqual(['GRECIA', 'VICKY']);
    const buttons = harness.routeNativeElement!.querySelectorAll<HTMLButtonElement>('[aria-pressed]');
    expect(buttons[0].getAttribute('aria-pressed')).toBe('true');
  });

  it('restores category and search from a shared link', async () => {
    const { harness } = await open('/catalogo?categoria=accesorios&q=gafas');
    expect(cards(harness)).toEqual(['PORTAGAFAS']);
    expect(harness.routeNativeElement!.querySelector<HTMLInputElement>('#search')!.value).toBe('gafas');
  });

  it('falls back to bags for an unknown category', async () => {
    const { harness } = await open('/catalogo?categoria=zapatos');
    expect(cards(harness)).toEqual(['GRECIA', 'VICKY']);
  });

  it('writes the selected category to the URL as a new history entry and clears the search', async () => {
    const { harness, page } = await open('/catalogo?q=vic');
    const router = TestBed.inject(Router);
    const navigate = vi.spyOn(router, 'navigate');
    harness.routeNativeElement!.querySelectorAll<HTMLButtonElement>('[aria-pressed]')[1].click();
    await settle(harness);
    expect(router.url).toBe('/catalogo?categoria=accesorios');
    expect(cards(harness)).toEqual(['PORTAGAFAS']);
    // replaceUrl: false → el botón «Atrás» del navegador vuelve a la categoría anterior.
    expect(navigate.mock.calls[0][1]).toEqual(expect.objectContaining({ replaceUrl: false }));
    page.setCategory('Carteras');
    await settle(harness);
    expect(router.url).toBe('/catalogo');
  });

  it('filters while typing and keeps the term in the URL without adding history entries', async () => {
    const { harness, page } = await open('/catalogo');
    const router = TestBed.inject(Router);
    const navigate = vi.spyOn(router, 'navigate');
    page.setSearchTerm('vic');
    harness.detectChanges();
    expect(cards(harness)).toEqual(['VICKY']);
    await settle(harness);
    expect(router.url).toBe('/catalogo?q=vic');
    expect(navigate.mock.calls[0][1]).toEqual(expect.objectContaining({ replaceUrl: true }));
    page.clearSearch();
    await settle(harness);
    expect(router.url).toBe('/catalogo');
  });

  it('shows an error without an empty-result message and retries', async () => {
    getAll.mockImplementationOnce(() => throwError(() => new Error('offline')));
    const { harness } = await open('/catalogo');
    await settle(harness);
    expect(harness.routeNativeElement!.textContent).toContain('No se pudieron cargar');
    expect(harness.routeNativeElement!.textContent).not.toContain('No se encontraron');
    harness.routeNativeElement!.querySelector<HTMLButtonElement>('.page-state--error button')!.click();
    await settle(harness);
    expect(getAll).toHaveBeenCalledTimes(2);
    expect(cards(harness)).toEqual(['GRECIA', 'VICKY']);
  });

  it.each(['/products', '/favorites', '/catalog'])('redirects the old URL %s to /catalogo', async url => {
    const { harness } = await open(url);
    expect(TestBed.inject(Router).url).toBe('/catalogo');
  });

  it('keeps the filters when redirecting an old shared link', async () => {
    const { harness } = await open('/catalog?categoria=accesorios');
    expect(TestBed.inject(Router).url).toBe('/catalogo?categoria=accesorios');
    expect(cards(harness)).toEqual(['PORTAGAFAS']);
  });
});
