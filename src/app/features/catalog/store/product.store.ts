import { computed, inject, Injectable } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { ProductRepository } from '../../../shared/domain/product.repository';
import { Product, ProductCategory } from '../../../shared/domain/product.model';

/**
 * Datos de la página de Catálogo. Los filtros ya no viven aquí: están en la URL
 * (`?categoria=…&q=…`) y la página los aplica con `filterProducts`.
 */
@Injectable()
export class ProductStore {
  private readonly productRepository = inject(ProductRepository);

  private readonly productsResource = rxResource({
    stream: () => this.productRepository.getAll('catalog').pipe(
      map(products => products.map(product => ({ ...product, isFeatured: product.isFeatured ?? false })))
    )
  });

  readonly products = computed<Product[]>(() =>
    this.productsResource.hasValue() ? this.productsResource.value() : []);
  readonly loading = this.productsResource.isLoading;
  readonly error = computed(() => this.productsResource.error() ? 'No se pudieron cargar los productos.' : null);

  reload(): void {
    this.productsResource.reload();
  }
}

/** Productos de una categoría cuyo nombre o descripción contienen el texto, ordenados por nombre. */
export function filterProducts(products: readonly Product[], category: ProductCategory, searchTerm: string): Product[] {
  const term = searchTerm.toLowerCase().trim();
  return products
    .filter(product => product.category === category && (
      product.name.toLowerCase().includes(term) ||
      (product.description ?? '').toLowerCase().includes(term)))
    .sort((a, b) => a.name.localeCompare(b.name, 'es'));
}
