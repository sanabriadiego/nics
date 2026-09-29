import { TestBed } from '@angular/core/testing';
import { ProductCardComponent } from './product-card';
import { Product } from '../../models/product';

describe('ProductCardComponent', () => {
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
  it('loads alternatives on demand and preserves the current photo until loading finishes', () => {
    const fixture = render();
    const card = fixture.componentInstance;
    expect(fixture.nativeElement.querySelectorAll('img').length).toBe(1);
    fixture.nativeElement.querySelector('.product-card__arrow--next').click();
    fixture.detectChanges();
    expect(card.state().current).toBe('/cover.jpeg');
    expect(fixture.nativeElement.querySelector('.product-card__preload').getAttribute('src')).toBe('/one.jpeg');
    fixture.nativeElement.querySelector('.product-card__preload').dispatchEvent(new Event('load'));
    fixture.detectChanges();
    expect(card.state().current).toBe('/one.jpeg');
    expect(fixture.nativeElement.querySelector('.product-card__preload')).toBeNull();
  });
  it('wraps both ways and keeps cards independent', () => {
    const a = render().componentInstance, b = render().componentInstance;
    a.move(-1); a.loaded('/two.jpeg');
    expect(a.state().current).toBe('/two.jpeg');
    a.move(1); a.loaded('/cover.jpeg');
    expect(a.state().current).toBe('/cover.jpeg');
    expect(b.state().current).toBe('/cover.jpeg');
  });
  it('skips failed photos and shows a placeholder if all fail', () => {
    const fixture = render();
    const card = fixture.componentInstance;
    card.move(1); card.failed('/one.jpeg');
    expect(card.state().current).toBe('/cover.jpeg');
    expect(card.state().pending).toBe('/two.jpeg');
    card.failed('/two.jpeg');
    expect(card.state().pending).toBeNull();
    expect(card.state().current).toBe('/cover.jpeg');
    card.failed('/cover.jpeg');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.product-card__placeholder').textContent).toContain('Imagen no disponible');
    expect(fixture.nativeElement.querySelector('button')).toBeNull();
  });
  it('recovers when the cover fails and resets when the product changes', () => {
    const fixture = render();
    const card = fixture.componentInstance;
    card.failed('/cover.jpeg'); card.loaded('/one.jpeg');
    expect(card.state().current).toBe('/one.jpeg');
    fixture.componentRef.setInput('product', { ...product, id: 'new', imageUrl: '/new.jpeg' });
    fixture.detectChanges();
    card.loaded('/two.jpeg');
    expect(card.state().current).toBe('/new.jpeg');
    expect(card.state().failed).toEqual([]);
  });
  it('uses keyboard arrows without moving focus and ignores unrelated keys', () => {
    const fixture = render();
    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    button.focus();
    button.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(fixture.componentInstance.state().pending).toBe('/one.jpeg');
    expect(document.activeElement).toBe(button);
    fixture.componentInstance.loaded('/one.jpeg');
    button.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(fixture.componentInstance.state().pending).toBeNull();
  });
  it('supports horizontal swipes, ignoring vertical and cancelled gestures', () => {
    const card = render().componentInstance;
    const start = { touches: [{ clientX: 100, clientY: 100 }] } as unknown as TouchEvent;
    card.onTouchStart(start);
    card.onTouchEnd({ changedTouches: [{ clientX: 40, clientY: 110 }] } as unknown as TouchEvent);
    expect(card.state().pending).toBe('/one.jpeg');
    card.loaded('/one.jpeg');
    card.onTouchStart(start);
    card.onTouchEnd({ changedTouches: [{ clientX: 80, clientY: 220 }] } as unknown as TouchEvent);
    expect(card.state().pending).toBeNull();
    card.onTouchStart(start); card.cancelTouch();
    card.onTouchEnd({ changedTouches: [{ clientX: 40, clientY: 100 }] } as unknown as TouchEvent);
    expect(card.state().pending).toBeNull();
  });
  it('hides controls for a single image and removes duplicate gallery URLs', () => {
    const fixture = render({ ...product, galleryImageUrls: [product.imageUrl] });
    expect(fixture.nativeElement.querySelector('button')).toBeNull();
    expect(fixture.nativeElement.querySelectorAll('img').length).toBe(1);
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
});
