import { Component, OnInit, inject } from '@angular/core';
import { ProductCardComponent } from '../../../catalog/components/product-card/product-card';
import { PhysicalStoreStore } from '../../store/physical-store.store';

@Component({
  selector: 'app-physical-store-page',
  imports: [ProductCardComponent],
  providers: [PhysicalStoreStore],
  templateUrl: './physical-store-page.html',
  styleUrl: './physical-store-page.scss'
})
export class PhysicalStorePageComponent implements OnInit {
  readonly store = inject(PhysicalStoreStore);

  ngOnInit(): void {
    this.store.loadProducts();
  }
}
