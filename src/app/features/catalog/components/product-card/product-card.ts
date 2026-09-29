import { Component, computed, input, linkedSignal } from '@angular/core';
import { Product } from '../../models/product';

@Component({
  selector: 'app-product-card',
  standalone: true,
  templateUrl: './product-card.html',
  styleUrl: './product-card.scss'
})
export class ProductCardComponent {
  product = input.required<Product>();
  showStock = input(false);
  readonly images = computed(() => [...new Set([this.product().imageUrl, ...(this.product().galleryImageUrls ?? [])])]);
  readonly state = linkedSignal(() => ({
    product: this.product(), current: this.product().imageUrl as string | null,
    pending: null as string | null, failed: [] as string[], direction: 1
  }));
  readonly available = computed(() => this.images().filter(url => !this.state().failed.includes(url)));
  readonly priceText = computed(() => {
    const prices = this.product().priceOptions?.map(option => option.price);
    if (prices?.length) {
      const min = Math.min(...prices), max = Math.max(...prices);
      return min === max ? min + ' Bs' : min + ' Bs - ' + max + ' Bs';
    }
    return this.product().price !== undefined ? this.product().price + ' Bs' : null;
  });
  private touchStart: { x: number; y: number } | null = null;

  move(direction: number): void {
    const state = this.state();
    if (state.pending || this.available().length < 2) return;
    this.requestNext(state.current, direction);
  }
  private requestNext(from: string | null, direction: number): void {
    const images = this.images();
    const index = from ? images.indexOf(from) : -1;
    for (let step = 1; step <= images.length; step++) {
      const url = images[(index + direction * step + images.length * 2) % images.length];
      if (!this.state().failed.includes(url)) {
        this.state.update(state => ({ ...state, pending: url === state.current ? null : url, direction }));
        return;
      }
    }
    this.state.update(state => ({ ...state, current: null, pending: null }));
  }
  loaded(url: string): void {
    if (this.state().pending === url) this.state.update(state => ({ ...state, current: url, pending: null }));
  }
  failed(url: string): void {
    if (url !== this.state().current && url !== this.state().pending) return;
    const direction = this.state().direction;
    this.state.update(state => ({ ...state, failed: [...state.failed, url],
      current: state.current === url ? null : state.current, pending: null }));
    this.requestNext(url, direction);
  }
  onKeydown(event: KeyboardEvent): void {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    this.move(event.key === 'ArrowRight' ? 1 : -1);
  }
  onTouchStart(event: TouchEvent): void {
    const touch = event.touches[0];
    this.touchStart = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
  }
  onTouchEnd(event: TouchEvent): void {
    const start = this.touchStart;
    this.touchStart = null;
    const touch = event.changedTouches[0];
    if (!start || !touch) return;
    const dx = touch.clientX - start.x, dy = touch.clientY - start.y;
    if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy)) this.move(dx < 0 ? 1 : -1);
  }
  cancelTouch(): void { this.touchStart = null; }
}
