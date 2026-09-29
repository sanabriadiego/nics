import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ContactPage } from './contact-page';

describe('ContactPage', () => {
  let component: ContactPage;
  let fixture: ComponentFixture<ContactPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ContactPage],
    }).compileComponents();

    fixture = TestBed.createComponent(ContactPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('links each social row to the correct destination with an accessible label and icon', () => {
    const links = fixture.nativeElement.querySelectorAll('.contact-social') as NodeListOf<HTMLAnchorElement>;
    expect(links.length).toBe(2);
    expect(links[0].href).toBe('https://wa.me/59175631801');
    expect(links[0].textContent).toContain('+591 75631801');
    expect(links[1].href).toBe('https://www.instagram.com/nics.bo/');
    expect(links[1].textContent).toContain('@nics.bo');
    for (const link of links) {
      expect(link.target).toBe('_blank');
      expect(link.rel).toBe('noopener noreferrer');
      expect(link.getAttribute('aria-label')).toContain('abre en otra pestaña');
      expect(link.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
    }
  });

  it('removes email and the form while preserving location, hours and custom orders', () => {
    const root: HTMLElement = fixture.nativeElement;
    expect(root.querySelector('form, input, textarea, button, a[href^="mailto:"]')).toBeNull();
    expect(root.textContent).not.toContain('contacto@handmadebags.com');
    expect(root.textContent).not.toContain('Envíanos un mensaje');
    expect(root.textContent).toContain('Santa Cruz, Bolivia');
    expect(root.textContent).toContain('09:00 a 18:00');
    expect(root.textContent).toContain('Pedidos personalizados');
    expect(root.querySelectorAll('.contact-content > .contact-card').length).toBe(2);
  });
});
