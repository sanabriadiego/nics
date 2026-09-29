import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductFilters } from './product-filters';

describe('ProductFilters', () => {
  let component: ProductFilters;
  let fixture: ComponentFixture<ProductFilters>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductFilters],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductFilters);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('clears through the inline button and returns focus to the search field', async () => {
    expect(fixture.nativeElement.querySelector('.product-filters__clear')).toBeNull();
    fixture.componentRef.setInput('searchTerm', 'Nerea');
    fixture.componentRef.setInput('selectedCategory', 'Accesorios');
    await fixture.whenStable();
    const clear = vi.fn();
    component.clearFilters.subscribe(clear);
    fixture.nativeElement.querySelector('.product-filters__clear').click();
    expect(clear).toHaveBeenCalledOnce();
    expect(document.activeElement).toBe(fixture.nativeElement.querySelector('input'));
    expect(component.selectedCategory()).toBe('Accesorios');
    fixture.componentRef.setInput('searchTerm', '');
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('.product-filters__clear')).toBeNull();
  });
});
