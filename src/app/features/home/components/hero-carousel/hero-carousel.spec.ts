import { TestBed } from '@angular/core/testing';
import { HeroCarousel } from './hero-carousel';

describe('HeroCarousel', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.spyOn(document, 'hidden', 'get').mockReturnValue(false);
  });
  afterEach(() => {
    TestBed.resetTestingModule();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });
  function render() {
    const fixture = TestBed.createComponent(HeroCarousel);
    fixture.detectChanges();
    return fixture;
  }

  it('shows the first of five photos and only exposes the active slide', () => {
    const fixture = render();
    const root: HTMLElement = fixture.nativeElement;
    expect(root.querySelectorAll('img').length).toBe(5);
    expect(root.querySelector('img')!.getAttribute('src')).toBe('/assets/images/hero/hero1.jpeg');
    expect(root.querySelectorAll('[aria-roledescription="diapositiva"][aria-hidden="false"]').length).toBe(1);
    expect(root.querySelector('.carousel__count')).toBeNull();
    expect(root.querySelector('.carousel__playback')).toBeNull();
  });

  it('wraps in both directions and selects a photo through its indicator', () => {
    const fixture = render();
    const root: HTMLElement = fixture.nativeElement;
    root.querySelector<HTMLButtonElement>('[aria-label="Imagen anterior"]')!.click();
    expect(fixture.componentInstance.activeIndex()).toBe(4);
    root.querySelector<HTMLButtonElement>('[aria-label="Imagen siguiente"]')!.click();
    expect(fixture.componentInstance.activeIndex()).toBe(0);
    root.querySelector<HTMLButtonElement>('[aria-label="Ver imagen 3"]')!.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.activeIndex()).toBe(2);
    expect(root.querySelector('[aria-current="true"]')!.getAttribute('aria-label')).toBe('Ver imagen 3');
  });
  it('advances every 3.8 seconds, loops and clears the timer on destruction', () => {
    const fixture = render();
    vi.advanceTimersByTime(3799);
    expect(fixture.componentInstance.activeIndex()).toBe(0);
    vi.advanceTimersByTime(1);
    expect(fixture.componentInstance.activeIndex()).toBe(1);
    vi.advanceTimersByTime(15200);
    expect(fixture.componentInstance.activeIndex()).toBe(0);
    fixture.destroy();
    vi.advanceTimersByTime(3800);
    expect(fixture.componentInstance.activeIndex()).toBe(0);
  });
  it('continues with hover and focus but skips ticks on hidden pages', () => {
    const fixture = render();
    const component = fixture.componentInstance;
    fixture.nativeElement.querySelector('section').dispatchEvent(new MouseEvent('mouseenter'));
    fixture.nativeElement.querySelector('button').focus();
    vi.advanceTimersByTime(3800);
    expect(component.activeIndex()).toBe(1);
    vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    vi.advanceTimersByTime(3800);
    expect(component.activeIndex()).toBe(1);
    vi.spyOn(document, 'hidden', 'get').mockReturnValue(false);
    vi.advanceTimersByTime(3800);
    expect(component.activeIndex()).toBe(2);
  });

  it('supports arrow keys without moving focus', () => {
    const fixture = render();
    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    button.focus();
    button.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(fixture.componentInstance.activeIndex()).toBe(1);
    expect(document.activeElement).toBe(button);
    button.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    expect(fixture.componentInstance.activeIndex()).toBe(0);
  });

  it('accepts horizontal swipes but ignores vertical scroll and cancelled gestures', () => {
    const component = render().componentInstance;
    const start = { touches: [{ clientX: 180, clientY: 100 }] } as unknown as TouchEvent;
    component.onTouchStart(start);
    component.onTouchEnd({ changedTouches: [{ clientX: 80, clientY: 105 }] } as unknown as TouchEvent);
    expect(component.activeIndex()).toBe(1);
    component.onTouchStart(start);
    component.onTouchEnd({ changedTouches: [{ clientX: 160, clientY: 250 }] } as unknown as TouchEvent);
    expect(component.activeIndex()).toBe(1);
    component.onTouchStart(start);
    component.cancelTouch();
    component.onTouchEnd({ changedTouches: [{ clientX: 80, clientY: 100 }] } as unknown as TouchEvent);
    expect(component.activeIndex()).toBe(1);
  });
});
