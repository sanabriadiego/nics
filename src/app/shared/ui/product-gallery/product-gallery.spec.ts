import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { ProductGalleryComponent } from './product-gallery';
import { Product } from '../../domain/product.model';

describe('ProductGalleryComponent', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter([])] }));
  const product: Product = { id: 'bag-grecia', name: 'Grecia', category: 'Carteras',
    imageUrl: '/cover.jpeg', galleryImageUrls: ['/one.jpeg', '/two.jpeg'] };
  function render(value: Product = product) {
    const fixture = TestBed.createComponent(ProductGalleryComponent);
    fixture.componentRef.setInput('product', value);
    fixture.detectChanges();
    return fixture;
  }
  it('loads alternatives on demand and preserves the current photo until loading finishes', () => {
    const fixture = render();
    const card = fixture.componentInstance;
    expect(fixture.nativeElement.querySelectorAll('img').length).toBe(1);
    fixture.nativeElement.querySelector('.gallery__arrow--next').click();
    fixture.detectChanges();
    expect(card.state().current).toBe('/cover.jpeg');
    expect(fixture.nativeElement.querySelector('.gallery__preload').getAttribute('src')).toBe('/one.jpeg');
    fixture.nativeElement.querySelector('.gallery__preload').dispatchEvent(new Event('load'));
    fixture.detectChanges();
    expect(card.state().current).toBe('/one.jpeg');
    expect(fixture.nativeElement.querySelector('.gallery__preload')).toBeNull();
  });
  it('wraps both ways and keeps cards independent', () => {
    const a = render().componentInstance, b = render().componentInstance;
    a.move(-1); a.loaded(a.state().pending!);
    expect(a.state().current).toBe('/two.jpeg');
    a.move(1); a.loaded(a.state().pending!);
    expect(a.state().current).toBe('/cover.jpeg');
    expect(b.state().current).toBe('/cover.jpeg');
  });
  it('skips failed photos and shows a placeholder if all fail', () => {
    const fixture = render();
    const card = fixture.componentInstance;
    card.move(1); card.failed('/one.jpeg');
    expect(card.state().current).toBe('/cover.jpeg');
    expect(card.state().pending?.url).toBe('/two.jpeg');
    card.failed('/two.jpeg');
    expect(card.state().pending).toBeNull();
    expect(card.state().current).toBe('/cover.jpeg');
    card.failed('/cover.jpeg');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.gallery__placeholder').textContent).toContain('Imagen no disponible');
    expect(fixture.nativeElement.querySelector('button')).toBeNull();
  });
  it('recovers when the cover fails and resets when the product changes', () => {
    const fixture = render();
    const card = fixture.componentInstance;
    card.failed('/cover.jpeg'); card.loaded(card.state().pending!);
    expect(card.state().current).toBe('/one.jpeg');
    card.select('/two.jpeg');
    const previousRequest = card.state().pending!;
    fixture.componentRef.setInput('product', { ...product, id: 'new', imageUrl: '/new.jpeg' });
    fixture.detectChanges();
    card.loaded(previousRequest);
    expect(card.state().current).toBe('/new.jpeg');
    expect(card.state().failed).toEqual([]);
  });
  it('uses keyboard arrows without moving focus and ignores unrelated keys', () => {
    const fixture = render();
    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    button.focus();
    button.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(fixture.componentInstance.state().pending?.url).toBe('/one.jpeg');
    expect(document.activeElement).toBe(button);
    fixture.componentInstance.loaded(fixture.componentInstance.state().pending!);
    button.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(fixture.componentInstance.state().pending).toBeNull();
  });
  it('supports horizontal swipes, ignoring vertical and cancelled gestures', () => {
    const card = render().componentInstance;
    const start = { touches: [{ clientX: 100, clientY: 100 }] } as unknown as TouchEvent;
    card.onTouchStart(start);
    card.onTouchEnd({ changedTouches: [{ clientX: 40, clientY: 110 }] } as unknown as TouchEvent);
    expect(card.state().pending?.url).toBe('/one.jpeg');
    card.loaded(card.state().pending!);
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

  it('only applies the latest requested image, including when an earlier request fails', () => {
    const card = render().componentInstance;
    card.select('/one.jpeg');
    const oldRequest = card.state().pending!;
    card.select('/two.jpeg');
    const latest = card.state().pending!;
    card.loaded(oldRequest);
    card.loadFailed(oldRequest);
    expect(card.state().current).toBe('/cover.jpeg');
    expect(card.state().failed).toEqual([]);
    card.loaded(latest);
    expect(card.state().current).toBe('/two.jpeg');
    card.select('/one.jpeg');
    card.select('/two.jpeg');
    expect(card.state().pending).toBeNull();
  });
  it('shows thumbnails only in detail and synchronizes their selected state', () => {
    const fixture = render();
    expect(fixture.nativeElement.querySelector('.gallery__thumbnails')).toBeNull();
    fixture.componentRef.setInput('detail', true);
    fixture.detectChanges();
    const buttons = fixture.nativeElement.querySelectorAll('.gallery__thumbnails button');
    expect(buttons.length).toBe(3);
    expect(buttons[0].getAttribute('aria-current')).toBe('true');
    buttons[2].click();
    fixture.componentInstance.loaded(fixture.componentInstance.state().pending!);
    fixture.detectChanges();
    expect(buttons[2].getAttribute('aria-current')).toBe('true');
    expect(buttons[0].hasAttribute('aria-current')).toBe(false);
  });
  it('guards the real image link after a gesture and supports normal and modified clicks', () => {
    const fixture = render();
    fixture.componentRef.setInput('detailLink', ['/catalog', product.id]);
    fixture.detectChanges();
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    const link = fixture.nativeElement.querySelector('.gallery__image-link') as HTMLAnchorElement;
    link.click();
    expect(navigate).toHaveBeenCalledWith('/catalog/bag-grecia');
    navigate.mockClear();
    const modified = new MouseEvent('click', { ctrlKey: true, cancelable: true });
    fixture.componentInstance.onImageClick(modified);
    expect(modified.defaultPrevented).toBe(false);
    fixture.componentInstance.cancelTouch();
    link.click();
    expect(navigate).not.toHaveBeenCalled();
  });
  it('suppresses link activation after swiping but allows a normal click', () => {
    const card = render().componentInstance;
    const normal = new MouseEvent('click', {cancelable:true});
    card.onImageClick(normal);
    expect(normal.defaultPrevented).toBe(false);
    card.onTouchStart({ touches: [{clientX:100,clientY:100}] } as unknown as TouchEvent);
    card.onTouchEnd({ changedTouches: [{clientX:20,clientY:100}] } as unknown as TouchEvent);
    const click = new MouseEvent('click', {cancelable:true});
    card.onImageClick(click);
    expect(click.defaultPrevented).toBe(true);
  });
});
