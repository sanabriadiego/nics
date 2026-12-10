import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Product, priceRange } from '../../domain/product.model';
import { formatBs } from '../../pipes/bs-price.pipe';
import { ProductGalleryComponent } from '../product-gallery/product-gallery';

@Component({
  selector: 'app-product-card',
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
    const range = priceRange(this.product());
    if (!range) return null;
    return range.min === range.max ? formatBs(range.min) : `${formatBs(range.min)} - ${formatBs(range.max)}`;
  });
}
