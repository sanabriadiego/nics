import { Routes } from '@angular/router';

const productDetailPage = () =>
  import('./features/product-detail/pages/product-detail-page/product-detail-page')
    .then(m => m.ProductDetailPageComponent);

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./features/home/pages/home-page/home-page').then(m => m.HomePage)
  },
  {
    path: 'catalogo',
    title: 'Catálogo',
    loadComponent: () =>
      import('./features/catalog/pages/catalog-page/catalog-page').then(m => m.CatalogPageComponent)
  },
  {
    path: 'catalogo/:id',
    title: 'Producto',
    data: { source: 'catalog' },
    loadComponent: productDetailPage
  },
  {
    path: 'tienda-fisica',
    title: 'Tienda física',
    loadComponent: () =>
      import('./features/physical-store/pages/physical-store-page/physical-store-page')
        .then(m => m.PhysicalStorePageComponent)
  },
  {
    path: 'tienda-fisica/:id',
    title: 'Producto',
    data: { source: 'physical-store' },
    loadComponent: productDetailPage
  },
  {
    path: 'contacto',
    title: 'Contacto',
    loadComponent: () => import('./features/contact/pages/contact-page/contact-page').then(m => m.ContactPage)
  },

  // Direcciones antiguas: se redirigen para no romper enlaces ya compartidos.
  { path: 'catalog', redirectTo: 'catalogo', pathMatch: 'full' },
  { path: 'catalog/:id', redirectTo: 'catalogo/:id' },
  { path: 'contact', redirectTo: 'contacto', pathMatch: 'full' },
  { path: 'products', redirectTo: 'catalogo', pathMatch: 'full' },
  { path: 'favorites', redirectTo: 'catalogo', pathMatch: 'full' },

  {
    path: '**',
    title: 'Página no encontrada',
    loadComponent: () =>
      import('./features/not-found/pages/not-found-page/not-found-page').then(m => m.NotFoundPage)
  }
];
