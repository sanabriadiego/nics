import { computed, inject, Injectable, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { ProductRepository } from '../../../shared/domain/product.repository';
import { PRODUCT_CATEGORIES, Product, ProductCategory } from '../../../shared/domain/product.model';

/**
 * Estado de la página de Catálogo. Se provee en el propio componente, así cada visita
 * empieza con los filtros por defecto; los datos vienen de la caché del repositorio.
 */
@Injectable()
export class ProductStore {
  private readonly productRepository = inject(ProductRepository);

  private readonly productsResource = rxResource({
    stream: () => this.productRepository.getAll('catalog').pipe(
      map(products => products.map(product => ({ ...product, isFeatured: product.isFeatured ?? false })))
    )
  });

  private readonly searchTermSignal = signal('');
  private readonly selectedCategorySignal = signal<ProductCategory>('Carteras');

  readonly products = computed<Product[]>(() =>
    this.productsResource.hasValue() ? this.productsResource.value() : []);
  readonly loading = this.productsResource.isLoading;
  readonly error = computed(() => this.productsResource.error() ? 'No se pudieron cargar los productos.' : null);

  readonly searchTerm = this.searchTermSignal.asReadonly();
  readonly selectedCategory = this.selectedCategorySignal.asReadonly();

  readonly categories = PRODUCT_CATEGORIES;

  readonly filteredProducts = computed(() => {
    const searchTerm = this.searchTerm().toLowerCase().trim();
    const selectedCategory = this.selectedCategory();

    return this.products().filter(product => {
      const matchesSearch =
        product.name.toLowerCase().includes(searchTerm) ||
        (product.description ?? '').toLowerCase().includes(searchTerm);

      const matchesCategory =
        product.category === selectedCategory;

      return matchesSearch && matchesCategory;
    }).sort((a, b) => a.name.localeCompare(b.name, 'es'));
  });

  reload(): void {
    this.productsResource.reload();
  }

  setSearchTerm(searchTerm: string): void {
    this.searchTermSignal.set(searchTerm);
  }

  setSelectedCategory(category: ProductCategory): void {
    this.selectedCategorySignal.set(category);
    this.clearFilters();
  }

  clearFilters(): void {
    this.searchTermSignal.set('');
  }
}
