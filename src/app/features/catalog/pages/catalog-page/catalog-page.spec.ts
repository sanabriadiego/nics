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
    { id: 'accessory-portagafas', name: 'Portagafas', category: 'Accesorios', imageUrl: '/portagafas.jpeg' }
  ]));
  beforeEach(() => {
    getAll.mockClear();
    TestBed.configureTestingModule({
      providers: [provideRouter(routes, withComponentInputBinding()), { provide: ProductRepository, useValue: { getAll } }]
    });
  });
  it('redirects the legacy URL and lets users select accessories', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/products', CatalogPageComponent);
    expect(TestBed.inject(Router).url).toBe('/catalog');
    expect(getAll).toHaveBeenCalledWith('catalog');
    const buttons = harness.routeNativeElement!.querySelectorAll<HTMLButtonElement>('[aria-pressed]');
    expect(buttons[0].getAttribute('aria-pressed')).toBe('true');
    buttons[1].click();
    harness.detectChanges();
    expect(buttons[1].getAttribute('aria-pressed')).toBe('true');
    expect(harness.routeNativeElement!.querySelector('app-product-card')!.textContent).toContain('PORTAGAFAS');
  });
  it('starts each visit with fresh filters because the store is page-scoped', async () => {
    const harness = await RouterTestingHarness.create();
    const page = await harness.navigateByUrl('/catalog', CatalogPageComponent);
    page.productStore.setSelectedCategory('Accesorios');
    page.productStore.setSearchTerm('old search');
    await harness.navigateByUrl('/contact');
    const again = await harness.navigateByUrl('/catalog', CatalogPageComponent);
    expect(again.productStore).not.toBe(page.productStore);
    expect(again.productStore.selectedCategory()).toBe('Carteras');
    expect(again.productStore.searchTerm()).toBe('');
  });
  it('shows an error without an empty-result message and retries', async () => {
    getAll.mockImplementationOnce(() => throwError(() => new Error('offline')));
    const fixture = TestBed.createComponent(CatalogPageComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('No se pudieron cargar');
    expect(fixture.nativeElement.textContent).not.toContain('No se encontraron');
    fixture.nativeElement.querySelector('.page-state--error button').click();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(getAll).toHaveBeenCalledTimes(2);
    expect(fixture.nativeElement.textContent).not.toContain('No se pudieron cargar');
    expect(fixture.nativeElement.querySelector('app-product-card')!.textContent).toContain('GRECIA');
  });
  it('redirects the removed favorites page to catalog', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/favorites', CatalogPageComponent);
    expect(TestBed.inject(Router).url).toBe('/catalog');
    expect(harness.routeNativeElement!.querySelector('app-product-card button')).toBeNull();
  });
});
