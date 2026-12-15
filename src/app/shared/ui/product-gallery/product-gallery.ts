import { Component, afterRenderEffect, computed, ElementRef, inject, input, linkedSignal, signal, viewChildren } from '@angular/core';
import { Router } from '@angular/router';
import { Product } from '../../domain/product.model';
import { imageSrcset, smallImage } from '../image-variants';

@Component({
  selector: 'app-product-gallery',
  templateUrl: './product-gallery.html',
  styleUrl: './product-gallery.scss'
})
export class ProductGalleryComponent {
  product = input.required<Product>();
  detail = input(false);
  detailLink = input<string[] | null>(null);
  private readonly router = inject(Router);
  readonly imageHref = computed(() => {
    const link = this.detailLink();
    return link ? this.router.serializeUrl(this.router.createUrlTree(link)) : null;
  });
  private readonly thumbnails = viewChildren<ElementRef<HTMLButtonElement>>('thumbnail');
  private serial = 0;
  private suppressClickUntil = 0;
  readonly images = computed(() => [...new Set([this.product().imageUrl, ...(this.product().galleryImageUrls ?? [])])]);
  readonly state = linkedSignal(() => ({
    product: this.product(), current: this.product().imageUrl as string | null,
    pending: null as { url: string; token: number } | null, failed: [] as string[], direction: 1
  }));
  readonly available = computed(() => this.images().filter(url => !this.state().failed.includes(url)));
  private touchStart: { x: number; y: number } | null = null;
  readonly smallImage = smallImage;
  readonly imageSrcset = imageSrcset;
  /** Ancho con el que se muestra la foto, para que el navegador elija entre la versión pequeña y la grande. */
  readonly sizes = computed(() => this.detail()
    ? '(max-width: 820px) 100vw, 600px'
    : '(min-width: 60rem) 300px, (min-width: 44rem) 33vw, 50vw');
  /**
   * Si ya conviene descargar la foto anterior y la siguiente. En la ficha, desde el inicio; en las
   * tarjetas, cuando alguien se acerca a la galería, para no descargar fotos que nadie va a ver.
   */
  private readonly warm = signal(false);
  private readonly preloaded = new Map<string, HTMLImageElement>();


  constructor() {
    // afterRenderEffect solo corre en el navegador, así que el prerender no descarga nada.
    afterRenderEffect(() => {
      if (!this.detail() && !this.warm()) return;
      const images = this.available(), current = this.state().pending?.url ?? this.state().current;
      const index = current ? images.indexOf(current) : -1;
      if (index < 0 || images.length < 2) return;
      for (const step of [1, -1]) this.preload(images[(index + step + images.length) % images.length]);
    });
    afterRenderEffect(() => {
      const current = this.state().current;
      const button = this.thumbnails().find(ref => ref.nativeElement.dataset['url'] === current)?.nativeElement;
      const strip = button?.parentElement;
      if (!button || !strip) return;
      const rect = button.getBoundingClientRect(), parent = strip.getBoundingClientRect();
      if (rect.left < parent.left) strip.scrollLeft -= parent.left - rect.left;
      else if (rect.right > parent.right) strip.scrollLeft += rect.right - parent.right;
      if (rect.top < parent.top) strip.scrollTop -= parent.top - rect.top;
      else if (rect.bottom > parent.bottom) strip.scrollTop += rect.bottom - parent.bottom;
    });
  }
  /** Marca la galería como «a punto de usarse» (puntero encima, foco o toque). */
  warmUp(): void {
    this.warm.set(true);
  }
  private preload(url: string): void {
    if (this.preloaded.has(url)) return;
    const image = new Image();
    image.sizes = this.sizes();
    image.srcset = this.imageSrcset(url) ?? '';
    image.src = url;
    this.preloaded.set(url, image);
  }
  select(url: string): void {
    if (!this.available().includes(url)) return;
    this.state.update(state => ({ ...state,
      pending: url === state.current ? null : { url, token: ++this.serial } }));
  }
  move(direction: number): void {
    if (this.available().length < 2) return;
    this.requestNext(this.state().pending?.url ?? this.state().current, direction);
  }
  private requestNext(from: string | null, direction: number): void {
    const images = this.images();
    const index = from ? images.indexOf(from) : -1;
    for (let step = 1; step <= images.length; step++) {
      const url = images[(index + direction * step + images.length * 2) % images.length];
      if (!this.state().failed.includes(url)) {
        this.state.update(state => ({ ...state, direction }));
        this.select(url);
        return;
      }
    }
    this.state.update(state => ({ ...state, current: null, pending: null }));
  }
  loaded(request: { url: string; token: number }): void {
    if (this.state().pending === request) {
      this.state.update(state => ({ ...state, current: request.url, pending: null }));
    }
  }
  loadFailed(request: { url: string; token: number }): void {
    if (this.state().pending === request) this.failed(request.url);
  }
  failed(url: string): void {
    if (!this.images().includes(url) || this.state().failed.includes(url)) return;
    const state = this.state();
    this.state.update(value => ({ ...value, failed: [...value.failed, url],
      current: value.current === url ? null : value.current,
      pending: value.pending?.url === url ? null : value.pending }));
    if (state.pending?.url === url || (state.current === url && !state.pending)) {
      this.requestNext(url, state.direction);
    }
  }
  onImageClick(event: MouseEvent): void {
    if (Date.now() < this.suppressClickUntil) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    const href = this.imageHref();
    if (href && event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
      event.preventDefault();
      void this.router.navigateByUrl(href);
    }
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
    if (Math.abs(dx) > 10 || Math.abs(dy) > 10) this.suppressClickUntil = Date.now() + 600;
    if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy)) this.move(dx < 0 ? 1 : -1);
  }
  cancelTouch(): void { this.touchStart = null; this.suppressClickUntil = Date.now() + 600; }
}
