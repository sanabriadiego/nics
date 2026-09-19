import { Component, OnDestroy, OnInit, signal } from '@angular/core';

@Component({
  selector: 'app-hero-carousel',
  templateUrl: './hero-carousel.html',
  styleUrl: './hero-carousel.scss',
})
export class HeroCarousel implements OnInit, OnDestroy {
  readonly slides = [
    { src: '/assets/images/hero/hero1.jpeg', alt: 'Cartera negra NICS con flecos, llevada al hombro al atardecer' },
    { src: '/assets/images/hero/hero2.jpg', alt: 'Cartera NICS de franjas multicolores con correa amarilla' },
    { src: '/assets/images/hero/hero3.jpeg', alt: 'Cartera beige NICS de tejido calado junto al mar' },
    { src: '/assets/images/hero/hero4.jpg', alt: 'Cartera pequeña NICS con asas redondas y flecos, combinada con una chaqueta beige' },
    { src: '/assets/images/hero/hero5.jpeg', alt: 'Cartera roja NICS en forma de corazón, llevada al hombro' },
  ];
  readonly activeIndex = signal(0);
  private timer?: ReturnType<typeof setInterval>;
  private touchStart: { x: number; y: number } | null = null;

  ngOnInit(): void {
    this.startTimer();
  }

  ngOnDestroy(): void {
    clearInterval(this.timer);
  }

  private startTimer(): void {
    clearInterval(this.timer);
    this.timer = setInterval(() => {
      if (!document.hidden) {
        this.activeIndex.update(index => (index + 1) % this.slides.length);
      }
    }, 3800);
  }

  select(index: number): void {
    this.activeIndex.set((index + this.slides.length) % this.slides.length);
    this.startTimer();
  }

  onKeydown(event: KeyboardEvent): void {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    this.select(this.activeIndex() + (event.key === 'ArrowRight' ? 1 : -1));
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
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) >= 50 && Math.abs(dx) > Math.abs(dy)) {
      this.select(this.activeIndex() + (dx < 0 ? 1 : -1));
    }
  }

  cancelTouch(): void {
    this.touchStart = null;
  }
}
