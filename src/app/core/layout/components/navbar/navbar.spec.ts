import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { Navbar } from './navbar';

describe('Navbar', () => {
  let component: Navbar;
  let fixture: ComponentFixture<Navbar>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Navbar],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(Navbar);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('links to the Spanish section URLs', () => {
    const hrefs = [...fixture.nativeElement.querySelectorAll('nav a')].map((a: HTMLAnchorElement) => a.getAttribute('href'));
    expect(hrefs).toEqual(['/', '/catalogo', '/tienda-fisica', '/contacto']);
  });
});
