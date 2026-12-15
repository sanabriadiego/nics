import { Component, OnDestroy, afterNextRender, signal } from '@angular/core';
import { imageSrcset } from '../../../../shared/ui/image-variants';

@Component({
  selector: 'app-hero-carousel',
  templateUrl: './hero-carousel.html',
  styleUrl: './hero-carousel.scss',
})
export class HeroCarousel implements OnDestroy {
  readonly slides = [
    { src: '/assets/images/hero/hero1.jpg', alt: 'Cartera Sara celeste con perlas, llevada en el brazo con una blusa café de lazos' },
    { src: '/assets/images/hero/hero2.jpg', alt: 'Bolso Luisa dorado con asa anudada, llevado en la muñeca sobre un vestido verde' },
    { src: '/assets/images/hero/hero3.jpg', alt: 'Cartera Grecia café de tejido calado, llevada al hombro con un abrigo claro' },
    { src: '/assets/images/hero/hero4.jpg', alt: 'Cartera Paula naranja con asas redondas, sostenida en la mano junto a una escalera' },
    { src: '/assets/images/hero/hero5.jpg', alt: 'Cartera NICS de franjas multicolores con flecos y asa amarilla, llevada al hombro' },
    { src: '/assets/images/hero/hero6.jpg', alt: 'Bolso Luisa color vino con asa anudada, sostenido sobre un vestido verde' },
    { src: '/assets/images/hero/hero7.jpg', alt: 'Cartera Petunia roja con flecos, llevada al hombro' },
    { src: '/assets/images/hero/hero8.jpg', alt: 'Cartera Nerea verde pistacho con conchitas, sostenida con las dos manos' },
    { src: '/assets/images/hero/hero9.jpg', alt: 'Cartera Nerea verde con conchitas, sostenida con las dos manos' },
  ];
  readonly imageSrcset = imageSrcset;
  readonly activeIndex = signal(0);
  private timer?: ReturnType<typeof setInterval>;
  private touchStart: { x: number; y: number } | null = null;

  constructor() {
    // afterNextRender solo se ejecuta en el navegador: durante el prerender no hay
    // pestaña visible ni tiempo que pasar, así que el carrusel no debe arrancar allí.
    afterNextRender(() => this.startTimer());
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
