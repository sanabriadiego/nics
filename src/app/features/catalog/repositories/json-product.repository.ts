import { HttpClient } from '@angular/common/http';
import { inject, Injectable, Provider } from '@angular/core';
import { Observable, catchError, map, shareReplay, throwError } from 'rxjs';

import { Product } from '../models/product';
import { ProductRepository, ProductSource } from './product.repository';

const PRODUCT_DATA_URLS: Record<ProductSource, string> = {
  'catalog': '/assets/data/products.json',
  'physical-store': '/assets/data/physical-store-products.json'
};

/**
 * Lee los productos de los JSON de `public/assets/data` y guarda en memoria la respuesta
 * de cada fuente: el archivo se descarga una sola vez por sesión, aunque se visite
 * varias veces el listado o las fichas. Si la descarga falla, se olvida la caché para que
 * «Reintentar» vuelva a pedirlo.
 */
@Injectable()
export class JsonProductRepository implements ProductRepository {
  private readonly http = inject(HttpClient);
  private readonly cache = new Map<ProductSource, Observable<Product[]>>();

  getAll(source: ProductSource): Observable<Product[]> {
    let products$ = this.cache.get(source);
    if (!products$) {
      products$ = this.http.get<Product[]>(PRODUCT_DATA_URLS[source]).pipe(
        catchError(error => {
          this.cache.delete(source);
          return throwError(() => error);
        }),
        shareReplay({ bufferSize: 1, refCount: false })
      );
      this.cache.set(source, products$);
    }
    return products$;
  }

  getById(source: ProductSource, id: string): Observable<Product | null> {
    return this.getAll(source).pipe(map(products => products.find(product => product.id === id) ?? null));
  }
}

/** Registra la implementación basada en JSON como `ProductRepository` de la aplicación. */
export function provideJsonProductRepository(): Provider {
  return { provide: ProductRepository, useClass: JsonProductRepository };
}
