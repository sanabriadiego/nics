import { Injectable, computed, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { Product, sortProductsByName } from '../../../shared/domain/product.model';
import { ProductRepository } from '../../../shared/domain/product.repository';

@Injectable()
export class PhysicalStoreStore {
  private readonly productRepository = inject(ProductRepository);

  private readonly productsResource = rxResource({
    stream: () => this.productRepository.getAll('physical-store').pipe(map(sortProductsByName))
  });

  readonly products = computed<Product[]>(() =>
    this.productsResource.hasValue() ? this.productsResource.value() : []);
  readonly loading = this.productsResource.isLoading;
  readonly error = computed(() =>
    this.productsResource.error() ? 'No se pudieron cargar los productos de la tienda física.' : null);

  retry(): void {
    this.productsResource.reload();
  }
}
