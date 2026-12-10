import { Component, inject } from '@angular/core';
import { ProductStore } from '../../store/product.store';
import { ProductCardComponent } from '../../../../shared/ui/product-card/product-card';
import { ProductFilters } from '../../components/product-filters/product-filters';


@Component({
  selector: 'app-catalog-page',
  imports: [ProductCardComponent, ProductFilters],
  providers: [ProductStore],
  templateUrl: './catalog-page.html',
  styleUrl: './catalog-page.scss'
})
export class CatalogPageComponent {
  readonly productStore = inject(ProductStore);
}
