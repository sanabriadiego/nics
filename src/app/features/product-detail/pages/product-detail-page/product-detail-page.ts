import { Component, computed, inject, input } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { ProductRepository, ProductSource } from '../../../../shared/domain/product.repository';
import { ProductGalleryComponent } from '../../../../shared/ui/product-gallery/product-gallery';
import { BsPricePipe } from '../../../../shared/pipes/bs-price.pipe';

@Component({
  selector: 'app-product-detail-page',
  imports: [RouterLink, ProductGalleryComponent, BsPricePipe],
  templateUrl: './product-detail-page.html',
  styleUrl: './product-detail-page.scss'
})
export class ProductDetailPageComponent {
  private readonly productRepository = inject(ProductRepository);

  /** `:id` de la URL, enlazado por `withComponentInputBinding()`. */
  readonly id = input.required<string>();
  /** `data.source` de la ruta: indica de qué listado viene la ficha. */
  readonly source = input<ProductSource>('catalog');

  readonly productResource = rxResource({
    params: () => ({ source: this.source(), id: this.id() }),
    stream: ({ params }) => this.productRepository.getById(params.source, params.id)
  });

  readonly product = computed(() => this.productResource.hasValue() ? this.productResource.value() : null);
  readonly isPhysicalStore = computed(() => this.source() === 'physical-store');
  readonly backLink = computed(() => this.isPhysicalStore() ? '/tienda-fisica' : '/catalog');
  readonly backLabel = computed(() => this.isPhysicalStore() ? 'Volver a Tienda física' : 'Volver al catálogo');

  retry(): void {
    this.productResource.reload();
  }
}
