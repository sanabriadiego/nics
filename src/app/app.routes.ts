import { Routes } from '@angular/router';

export const routes: Routes = [
    {
        path: 'catalog/:id',
        data: { source: 'catalog' },
        loadComponent: () => import('./features/product-detail/pages/product-detail-page/product-detail-page')
            .then(m => m.ProductDetailPageComponent)
    },
    {
        path: 'tienda-fisica/:id',
        data: { source: 'physical-store' },
        loadComponent: () => import('./features/product-detail/pages/product-detail-page/product-detail-page')
            .then(m => m.ProductDetailPageComponent)
    },
    {
        path: '',
        loadComponent: () => 
        import('./features/home/pages/home-page/home-page')
            .then(m => m.HomePage)
    },
    {
        path: 'products',
        redirectTo: 'catalog',
        pathMatch: 'full'
    },
    {
        path: 'catalog',
        loadComponent: () =>
        import('./features/catalog/pages/catalog-page/catalog-page')
            .then(m => m.CatalogPageComponent)
    },
    {
        path: 'favorites',
        redirectTo: 'catalog',
        pathMatch: 'full'
    },
    {
        path: 'tienda-fisica',
        loadComponent: () =>
        import('./features/physical-store/pages/physical-store-page/physical-store-page')
            .then(m => m.PhysicalStorePageComponent)
    },
    {
        path: 'contact',
        loadComponent: () =>
        import('./features/contact/pages/contact-page/contact-page')
            .then(m => m.ContactPage)
    }
];
