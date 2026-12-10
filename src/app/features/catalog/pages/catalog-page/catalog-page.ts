import { Component, computed, inject, input, linkedSignal } from '@angular/core';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { ProductStore, filterProducts } from '../../store/product.store';
import { ProductCardComponent } from '../../../../shared/ui/product-card/product-card';
import { ProductFilters } from '../../components/product-filters/product-filters';
import {
  PRODUCT_CATEGORIES, ProductCategory, categoryFromSlug, categorySlug
} from '../../../../shared/domain/product.model';

const DEFAULT_CATEGORY: ProductCategory = 'Carteras';

@Component({
  selector: 'app-catalog-page',
  imports: [ProductCardComponent, ProductFilters],
  providers: [ProductStore],
  templateUrl: './catalog-page.html',
  styleUrl: './catalog-page.scss'
})
export class CatalogPageComponent {
  readonly productStore = inject(ProductStore);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  /** `?categoria=accesorios` (query param enlazado por `withComponentInputBinding()`). */
  readonly categoria = input<string>();
  /** `?q=texto de búsqueda`. */
  readonly q = input<string>();

  readonly categories = PRODUCT_CATEGORIES;
  readonly selectedCategory = computed(() => categoryFromSlug(this.categoria()) ?? DEFAULT_CATEGORY);
  /**
   * Texto del buscador. Sigue a la URL, pero se actualiza al instante al escribir para que
   * el filtrado no espere a que termine la navegación.
   */
  readonly searchTerm = linkedSignal(() => this.q() ?? '');
  readonly filteredProducts = computed(() =>
    filterProducts(this.productStore.products(), this.selectedCategory(), this.searchTerm()));

  setSearchTerm(searchTerm: string): void {
    this.searchTerm.set(searchTerm);
    // replaceUrl: escribir no llena el historial; «Atrás» vuelve a la página anterior.
    this.updateQueryParams({ q: searchTerm.trim() ? searchTerm : null }, true);
  }

  setCategory(category: ProductCategory): void {
    this.updateQueryParams({
      categoria: category === DEFAULT_CATEGORY ? null : categorySlug(category),
      q: null
    }, false);
  }

  clearSearch(): void {
    this.setSearchTerm('');
  }

  private updateQueryParams(queryParams: Params, replaceUrl: boolean): void {
    void this.router.navigate([], { relativeTo: this.route, queryParams, queryParamsHandling: 'merge', replaceUrl });
  }
}
