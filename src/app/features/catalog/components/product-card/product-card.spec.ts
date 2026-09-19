import { TestBed } from '@angular/core/testing';
import { ProductCardComponent } from './product-card';
import { Product } from '../../models/product';

describe('ProductCardComponent', () => {
  const product: Product = {
    id: 'bag-grecia', name: 'Grecia', category: 'Carteras',
    imageUrl: '/cover.jpeg', hoverImageUrl: '/alternate.jpeg'
  };
  function render(value: Product = product) {
    const fixture = TestBed.createComponent(ProductCardComponent);
    fixture.componentRef.setInput('product', value);
    fixture.detectChanges();
    return fixture;
  }
  it('hides missing details but displays explicit zeros', () => {
    const fixture = render();
    expect(fixture.nativeElement.querySelector('.product-card__footer')).toBeNull();
    expect(fixture.nativeElement.querySelector('.product-card__description')).toBeNull();
    fixture.componentRef.setInput('product', { ...product, price: 0, stock: 0 });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.product-card__price').textContent).toContain('0 Bs');
    expect(fixture.nativeElement.querySelector('.product-card__stock')).toBeNull();
    fixture.componentRef.setInput('showStock', true);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.product-card__stock').textContent).toContain('Stock: 0');
  });
  it('shows description without category and omits undefined stock even in store mode', () => {
    const fixture = render({ ...product, description: 'Tejido calado', price: 180 });
    fixture.componentRef.setInput('showStock', true);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.product-card__description').textContent).toContain('Tejido calado');
    expect(fixture.nativeElement.textContent).not.toContain('Carteras');
    expect(fixture.nativeElement.querySelector('.product-card__stock')).toBeNull();
  });
  it('shows both size prices instead of a single price and falls back for empty options', () => {
    const fixture = render({ ...product, price: 999, priceOptions: [
      { label: 'Baby Niki', price: 130 }, { label: 'Mid Niki', price: 170 }
    ] });
    expect(fixture.nativeElement.textContent).toContain('Baby Niki: 130 Bs');
    expect(fixture.nativeElement.textContent).toContain('Mid Niki: 170 Bs');
    expect(fixture.nativeElement.textContent).not.toContain('999');
    fixture.componentRef.setInput('product', { ...product, price: 180, priceOptions: [] });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.product-card__price').textContent).toContain('180 Bs');
    expect(fixture.nativeElement.querySelector('.product-card__price-options')).toBeNull();
  });
  it('does not leave an empty footer for stock-only catalog products', () => {
    const fixture = render({ ...product, stock: 5 });
    expect(fixture.nativeElement.querySelector('.product-card__footer')).toBeNull();
  });
  it('enables the alternate only after loading and falls back on error', () => {
    const fixture = render();
    const wrapper: HTMLElement = fixture.nativeElement.querySelector('.product-card__image-wrapper');
    const alternate = wrapper.querySelector('img[aria-hidden]')!;
    expect(wrapper.classList.contains('product-card__image-wrapper--ready')).toBe(false);
    alternate.dispatchEvent(new Event('load'));
    fixture.detectChanges();
    expect(wrapper.classList.contains('product-card__image-wrapper--ready')).toBe(true);
    alternate.dispatchEvent(new Event('error'));
    fixture.detectChanges();
    expect(wrapper.classList.contains('product-card__image-wrapper--ready')).toBe(false);
  });
  it('keeps a single image without an alternate out of the tab order', () => {
    const fixture = render({ ...product, hoverImageUrl: undefined });
    expect(fixture.nativeElement.querySelectorAll('img').length).toBe(1);
    expect(fixture.nativeElement.querySelector('.product-card__image-wrapper').hasAttribute('tabindex')).toBe(false);
    expect(fixture.nativeElement.querySelector('button')).toBeNull();
  });
  it('makes alternative previews focusable and labels them', () => {
    const fixture = render();
    const wrapper: HTMLElement = fixture.nativeElement.querySelector('.product-card__image-wrapper');
    expect(wrapper.tabIndex).toBe(0);
    expect(wrapper.getAttribute('aria-label')).toContain('Grecia');
    expect(fixture.nativeElement.querySelector('button')).toBeNull();
  });

  it.each([
    [0, null], [1, '¡Última unidad!'], [2, 'Últimas unidades'], [3, null], [undefined, null]
  ])('displays the appropriate low-stock label for stock %s in store mode', (stock, label) => {
    const fixture = render({ ...product, stock: stock as number | undefined });
    fixture.componentRef.setInput('showStock', true);
    fixture.detectChanges();
    const badge = fixture.nativeElement.querySelector('.product-card__low-stock');
    expect(badge?.textContent.trim() ?? null).toBe(label);
    if (stock !== undefined) {
      expect(fixture.nativeElement.querySelector('.product-card__stock').textContent).toContain(`Stock: ${stock}`);
    }
  });

  it.each([1, 2])('hides both stock and its label in catalog mode for stock %s', (stock) => {
    const fixture = render({ ...product, stock });
    expect(fixture.nativeElement.querySelector('.product-card__low-stock')).toBeNull();
    expect(fixture.nativeElement.querySelector('.product-card__stock')).toBeNull();
  });
});
