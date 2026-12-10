import { Observable } from 'rxjs';
import { Product } from '../models/product';

/** Origen de los productos: el catálogo por encargo o lo disponible en la tienda física. */
export type ProductSource = 'catalog' | 'physical-store';

/**
 * Contrato único para obtener productos. Los componentes y stores dependen solo de esta
 * abstracción; la implementación concreta (JSON estático hoy, una API mañana) se elige en
 * `app.config.ts`.
 */
export abstract class ProductRepository {
  abstract getAll(source: ProductSource): Observable<Product[]>;
  abstract getById(source: ProductSource, id: string): Observable<Product | null>;
}
