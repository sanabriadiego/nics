import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../../../app.routes';
import { PhysicalStorePageComponent } from './physical-store-page';
import { Product } from '../../../catalog/models/product';

describe('PhysicalStorePageComponent', () => {
  const url = '/assets/data/physical-store-products.json';
  const products: Product[] = [
    { id: 'store-siena-rainbow', name: 'Siena Rainbow', category: 'Carteras', imageUrl: '/siena.jpeg' },
    { id: 'store-paula-multicolor', name: 'Paula Multicolor', category: 'Carteras', imageUrl: '/paula.jpeg', galleryImageUrls: ['/paula1.jpeg'] }
  ];
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter(routes)]
    });
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());

  function render() {
    const fixture = TestBed.createComponent(PhysicalStorePageComponent);
    fixture.detectChanges();
    return fixture;
  }

  it('shows loading then sorted products without inventing details', () => {
    const fixture = render();
    expect(fixture.nativeElement.textContent).toContain('Cargando productos');
    expect(fixture.nativeElement.querySelector('iframe')).not.toBeNull();
    http.expectOne(url).flush(products);
    fixture.detectChanges();
    const cards = fixture.nativeElement.querySelectorAll('app-product-card');
    expect(cards.length).toBe(2);
    expect(cards[0].textContent).toContain('PAULA MULTICOLOR');
    expect(cards[1].textContent).toContain('SIENA RAINBOW');
    expect(fixture.nativeElement.querySelector('.product-card__footer')).toBeNull();
    expect(fixture.nativeElement.querySelector('.product-card__description')).toBeNull();
    expect(fixture.nativeElement.querySelector('[aria-busy]').getAttribute('aria-busy')).toBe('false');
  });

  it('keeps the map and directions available on failure and retries successfully', () => {
    const fixture = render();
    http.expectOne(url).flush('offline', { status: 503, statusText: 'Unavailable' });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="alert"]').textContent).toContain('No se pudieron cargar');
    expect(fixture.nativeElement.textContent).not.toContain('No hay productos');
    const map: HTMLIFrameElement = fixture.nativeElement.querySelector('iframe');
    expect(map.getAttribute('src')).toContain('-17.8008682,-63.1693207');
    expect(map.title).toContain('Al Estilo Gaby');
    const directions: HTMLAnchorElement = fixture.nativeElement.querySelector('.directions');
    expect(directions.href).toBe('https://maps.app.goo.gl/Auw7qbsYgDVBFMmVA');
    expect(directions.target).toBe('_blank');
    fixture.nativeElement.querySelector('button').click();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Cargando productos');
    http.expectOne(url).flush(products);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('app-product-card').length).toBe(2);
    expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeNull();
  });

  it('shows an empty state without an error', () => {
    const fixture = render();
    http.expectOne(url).flush([]);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('No hay productos disponibles');
    expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeNull();
    expect(fixture.nativeElement.querySelector('.store-location')).not.toBeNull();
  });

  it('enables stock display only for defined physical-store quantities', () => {
    const fixture = render();
    http.expectOne(url).flush([
      { ...products[0], stock: 0, price: 150 },
      { ...products[1], price: 200 }
    ]);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.product-card__stock').length).toBe(1);
    expect(fixture.nativeElement.querySelector('.product-card__stock').textContent).toContain('Stock: 0');
    expect(fixture.nativeElement.textContent).toContain('200 Bs');
    expect(fixture.nativeElement.textContent).toContain('150 Bs');
  });

  it('loads the direct route with a page-scoped store and only its own JSON', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/tienda-fisica', PhysicalStorePageComponent);
    expect(TestBed.inject(Router).url).toBe('/tienda-fisica');
    http.expectOne(url).flush(products);
    http.expectNone('/assets/data/products.json');
    harness.detectChanges();
    expect(harness.routeNativeElement!.querySelector('h1')!.textContent).toBe('Tienda física');
    await harness.navigateByUrl('/contact');
    await harness.navigateByUrl('/tienda-fisica', PhysicalStorePageComponent);
    http.expectOne(url).flush([]);
    harness.detectChanges();
    expect(harness.routeNativeElement!.querySelector('app-product-card')).toBeNull();
  });
});
