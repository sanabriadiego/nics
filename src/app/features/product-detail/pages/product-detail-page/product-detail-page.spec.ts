import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter, withComponentInputBinding } from '@angular/router';
import { Meta, Title } from '@angular/platform-browser';
import { appTitleStrategy } from '../../../../app.config';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../../../app.routes';
import { ProductDetailPageComponent } from './product-detail-page';
import { provideJsonProductRepository } from '../../../../shared/domain/json-product.repository';

describe('ProductDetailPageComponent', () => {
  let http: HttpTestingController;
  const product = { id: 'bag-niki', name: 'Niki', category: 'Carteras', imageUrl: '/cover.jpeg',
    description: 'Cartera tejida', stock: 1,
    variants: [
      { label: 'Baby Niki', price: 130, measurements: [{ label: 'Tamaño', value: '14 × 14 cm' }] },
      { label: 'Mid Niki', price: 170, measurements: [{ label: 'Tamaño', value: '17 × 17 cm' }] }
    ],
    measurementGroups: [{ title: 'Correa', measurements: [{ label: 'Largo', value: '110 cm' }] }] };
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter(routes, withComponentInputBinding()), provideHttpClient(), provideHttpClientTesting(),
      provideJsonProductRepository(), appTitleStrategy] });
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());
  it('loads a direct URL and shows each variant with its own price and measurements, hiding catalog stock', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/catalogo/bag-niki', ProductDetailPageComponent);
    expect(harness.routeNativeElement!.textContent).toContain('Cargando producto');
    http.expectOne('/assets/data/products.json').flush([product]);
    await harness.fixture.whenStable();
    harness.detectChanges();
    const variants = harness.routeNativeElement!.querySelectorAll('.variant');
    expect(variants[0].textContent).toContain('Baby Niki: 130 Bs');
    expect(variants[0].textContent).toContain('14 × 14 cm');
    expect(variants[1].textContent).toContain('Mid Niki: 170 Bs');
    expect(variants[1].textContent).toContain('17 × 17 cm');
    expect(harness.routeNativeElement!.querySelector('.measurements')!.textContent).toContain('Correa');
    expect(harness.routeNativeElement!.querySelector('.measurements')!.textContent).toContain('110 cm');
    expect(harness.routeNativeElement!.textContent).toContain('Cartera tejida');
    expect(harness.routeNativeElement!.querySelector('.stock')).toBeNull();
    expect(harness.routeNativeElement!.querySelector('.back-link')!.getAttribute('href')).toBe('/catalogo');
    expect(TestBed.inject(Title).getTitle()).toBe('Niki · NICS');
    expect(TestBed.inject(Meta).getTag('name="description"')!.content).toBe('Cartera tejida');
    const whatsapp = harness.routeNativeElement!.querySelector<HTMLAnchorElement>('.whatsapp-cta')!;
    expect(whatsapp.href).toContain('https://wa.me/59175631801?text=');
    expect(decodeURIComponent(whatsapp.href)).toContain('me interesa «Niki» que vi en el catálogo de NICS');
    expect(whatsapp.target).toBe('_blank');
  });
  it('reuses one download across product changes and handles an unknown product', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/catalogo/old', ProductDetailPageComponent);
    const request = http.expectOne('/assets/data/products.json');
    await harness.navigateByUrl('/catalogo/new', ProductDetailPageComponent);
    http.expectNone('/assets/data/products.json');
    request.flush([]);
    await harness.fixture.whenStable();
    harness.detectChanges();
    expect(harness.routeNativeElement!.textContent).toContain('Producto no encontrado');
    expect(harness.routeNativeElement!.querySelector('.whatsapp-cta')).toBeNull();
    expect(TestBed.inject(Title).getTitle()).toBe('Producto · NICS');
  });
  it('redirects old product links to the Spanish URL', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/catalog/bag-niki', ProductDetailPageComponent);
    expect(TestBed.inject(Router).url).toBe('/catalogo/bag-niki');
    http.expectOne('/assets/data/products.json').flush([product]);
  });
  it('retries store failures and shows stock while omitting absent fields', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/tienda-fisica/store-bag', ProductDetailPageComponent);
    http.expectOne('/assets/data/physical-store-products.json').flush('', {status:503,statusText:'Unavailable'});
    await harness.fixture.whenStable();
    harness.detectChanges();
    expect(harness.routeNativeElement!.querySelector('[role="alert"]')).not.toBeNull();
    harness.routeNativeElement!.querySelector<HTMLButtonElement>('button')!.click();
    harness.detectChanges();
    http.expectOne('/assets/data/physical-store-products.json').flush([
      {id:'store-bag',name:'Paula Multicolor',imageUrl:'/cover.jpeg',category:'Carteras',stock:1,price:200}
    ]);
    await harness.fixture.whenStable();
    harness.detectChanges();
    expect(harness.routeNativeElement!.querySelector('.stock')!.textContent).toContain('Stock: 1');
    expect(harness.routeNativeElement!.querySelector('.low-stock')!.textContent).toContain('¡Última unidad!');
    expect(harness.routeNativeElement!.querySelector('.price')!.textContent).toContain('200 Bs');
    expect(harness.routeNativeElement!.querySelector('.measurements')).toBeNull();
    expect(harness.routeNativeElement!.querySelector('.description')).toBeNull();
    expect(harness.routeNativeElement!.querySelector('.back-link')!.getAttribute('href')).toBe('/tienda-fisica');
    expect(decodeURIComponent(harness.routeNativeElement!.querySelector<HTMLAnchorElement>('.whatsapp-cta')!.href))
      .toContain('que vi en Al Estilo Gaby');
  });
});
