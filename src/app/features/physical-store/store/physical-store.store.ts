import { HttpClient } from '@angular/common/http';
import { DestroyRef, Injectable, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Product } from '../../catalog/models/product';

@Injectable()
export class PhysicalStoreStore {
  private readonly http = inject(HttpClient);
  private readonly destroyRef = inject(DestroyRef);
  private readonly productsSignal = signal<Product[]>([]);
  private readonly loadingSignal = signal(false);
  private readonly errorSignal = signal<string | null>(null);

  readonly products = this.productsSignal.asReadonly();
  readonly loading = this.loadingSignal.asReadonly();
  readonly error = this.errorSignal.asReadonly();

  loadProducts(): void {
    if (this.loading()) return;
    this.loadingSignal.set(true);
    this.errorSignal.set(null);

    this.http.get<Product[]>('/assets/data/physical-store-products.json')
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: products => {
          this.productsSignal.set([...products].sort((a, b) => a.name.localeCompare(b.name, 'es')));
          this.loadingSignal.set(false);
        },
        error: () => {
          this.errorSignal.set('No se pudieron cargar los productos de la tienda física.');
          this.loadingSignal.set(false);
        }
      });
  }

  retry(): void {
    this.loadProducts();
  }
}
