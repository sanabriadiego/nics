import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { HomePage, pickFeatured } from './home-page';
import { ProductRepository } from '../../../../shared/domain/product.repository';
import { Product } from '../../../../shared/domain/product.model';

const bag = (id: string, isFeatured = false): Product =>
  ({ id, name: id, category: 'Carteras', imageUrl: `/${id}.jpeg`, isFeatured });

describe('HomePage', () => {
  let fixture: ComponentFixture<HomePage>;
  const products: Product[] = [
    bag('a'), bag('b', true), bag('c'),
    { id: 'x', name: 'x', category: 'Accesorios', imageUrl: '/x.jpeg', isFeatured: true },
    bag('d'), bag('e')
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomePage],
      providers: [provideRouter([]), { provide: ProductRepository, useValue: { getAll: () => of(products) } }],
    }).compileComponents();

    fixture = TestBed.createComponent(HomePage);
    await fixture.whenStable();
    fixture.detectChanges();
  });

  it('shows four bags in the featured section, featured ones first', () => {
    const titles = [...fixture.nativeElement.querySelectorAll('.featured app-product-card h3')]
      .map((title: HTMLElement) => title.textContent!.trim());
    expect(titles).toEqual(['B', 'A', 'C', 'D']);
  });

  it('pickFeatured ignores accessories and respects the count', () => {
    expect(pickFeatured(products, 2).map(product => product.id)).toEqual(['b', 'a']);
  });
});
