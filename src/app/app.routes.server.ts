import { inject } from '@angular/core';
import { RenderMode, ServerRoute } from '@angular/ssr';
import { firstValueFrom } from 'rxjs';
import { ProductRepository, ProductSource } from './shared/domain/product.repository';

/** Devuelve un `{ id }` por producto para generar una página HTML por ficha. */
function productIds(source: ProductSource) {
  return async () => {
    const products = await firstValueFrom(inject(ProductRepository).getAll(source));
    return products.map(product => ({ id: product.id }));
  };
}

/**
 * Qué páginas se convierten en HTML durante `ng build` (prerender) y cuáles se dejan
 * al navegador. No hay servidor: el resultado son archivos estáticos.
 */
export const serverRoutes: ServerRoute[] = [
  { path: 'catalogo/:id', renderMode: RenderMode.Prerender, getPrerenderParams: productIds('catalog') },
  { path: 'tienda-fisica/:id', renderMode: RenderMode.Prerender, getPrerenderParams: productIds('physical-store') },
  // Enlaces antiguos con parámetro: se resuelven en el navegador con la redirección del router.
  { path: 'catalog/:id', renderMode: RenderMode.Client },
  // Inicio, Catálogo, Tienda física, Contacto y las redirecciones sin parámetros.
  { path: '**', renderMode: RenderMode.Prerender }
];
