import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Product } from '../../models/product';
import { ProductGalleryComponent } from '../product-gallery/product-gallery';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [RouterLink, ProductGalleryComponent],
  templateUrl: './product-card.html',
  styleUrl: './product-card.scss'
})
export class ProductCardComponent {
  product = input.required<Product>();
  showStock = input(false);
  detailBase = input('/catalog');
  readonly detailLink = computed(() => [this.detailBase(), this.product().id]);
  readonly priceText = computed(() => {
    const prices = this.product().priceOptions?.map(option => option.price);
    if (prices?.length) {
      const min = Math.min(...prices), max = Math.max(...prices);
      return min === max ? min + ' Bs' : min + ' Bs - ' + max + ' Bs';
    }
    return this.product().price !== undefined ? this.product().price + ' Bs' : null;
  });
}
