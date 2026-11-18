import { provideRouter } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { ProductCardComponent } from './product-card';
import { Product } from '../../models/product';

describe('ProductCardComponent', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter([])] }));
  const product: Product = {
    id: 'bag-grecia', name: 'Grecia', category: 'Carteras',
    imageUrl: '/cover.jpeg', galleryImageUrls: ['/one.jpeg', '/two.jpeg']
  };
  function render(value: Product = product) {
    const fixture = TestBed.createComponent(ProductCardComponent);
    fixture.componentRef.setInput('product', value);
    fixture.detectChanges();
    return fixture;
  }
  it('hides descriptions, categories and missing details but displays explicit zeros', () => {
    const fixture = render({ ...product, description: 'Tejido calado' });
    expect(fixture.nativeElement.querySelector('.product-card__description')).toBeNull();
    expect(fixture.nativeElement.textContent).not.toContain('Tejido calado');
    expect(fixture.nativeElement.textContent).not.toContain('Carteras');
    expect(fixture.nativeElement.querySelector('.product-card__footer')).toBeNull();
    fixture.componentRef.setInput('product', { ...product, price: 0, stock: 0 });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.product-card__price').textContent).toBe('0 Bs');
    expect(fixture.nativeElement.querySelector('.product-card__stock')).toBeNull();
    fixture.componentRef.setInput('showStock', true);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.product-card__stock').textContent).toContain('Stock: 0');
  });
  it('shows a plain price range without size labels and supports empty or equal options', () => {
    const fixture = render({ ...product, price: 999, priceOptions: [
      { label: 'Mid Niki', price: 170 }, { label: 'Baby Niki', price: 130 }
    ] });
    expect(fixture.nativeElement.querySelector('.product-card__price').textContent).toBe('130 Bs - 170 Bs');
    expect(fixture.nativeElement.querySelector('strong')).toBeNull();
    expect(fixture.nativeElement.textContent).not.toContain('Baby');
    fixture.componentRef.setInput('product', { ...product, price: 180, priceOptions: [] });
    fixture.detectChanges();
    expect(fixture.componentInstance.priceText()).toBe('180 Bs');
    fixture.componentRef.setInput('product', { ...product, priceOptions: [{ label: 'One', price: 130 }] });
    fixture.detectChanges();
    expect(fixture.componentInstance.priceText()).toBe('130 Bs');
  });
  it.each([
    [0, null], [1, '¡Última unidad!'], [2, 'Últimas unidades'], [3, null], [undefined, null]
  ])('keeps stock and low-stock labels for store quantity %s', (stock, label) => {
    const fixture = render({ ...product, stock: stock as number | undefined });
    fixture.componentRef.setInput('showStock', true);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.product-card__low-stock')?.textContent.trim() ?? null).toBe(label);
    if (stock === undefined) expect(fixture.nativeElement.querySelector('.product-card__stock')).toBeNull();
    else expect(fixture.nativeElement.querySelector('.product-card__stock').textContent).toContain('Stock: ' + stock);
  });
  it.each([1, 2])('hides stock and badges in catalog for stock %s', stock => {
    const fixture = render({ ...product, stock });
    expect(fixture.nativeElement.querySelector('.product-card__low-stock')).toBeNull();
    expect(fixture.nativeElement.querySelector('.product-card__stock')).toBeNull();
  });
  it('links the image and content to the correct section without nesting controls', () => {
    const fixture = render();
    expect(fixture.nativeElement.querySelector('.product-card__content').getAttribute('href')).toBe('/catalog/bag-grecia');
    fixture.componentRef.setInput('detailBase', '/tienda-fisica');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.gallery__image-link').getAttribute('href')).toBe('/tienda-fisica/bag-grecia');
    expect(fixture.nativeElement.querySelector('a button')).toBeNull();
  });
});
