import { Component, computed, effect, inject, input } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { ProductRepository, ProductSource } from '../../../../shared/domain/product.repository';
import { ProductGalleryComponent } from '../../../../shared/ui/product-gallery/product-gallery';
import { BsPricePipe } from '../../../../shared/pipes/bs-price.pipe';
import { SITE_CONFIG, whatsappUrl } from '../../../../core/config/site-config';
import { APP_PATHS } from '../../../../core/routing/app-paths';
import { Seo } from '../../../../core/seo/seo';

@Component({
  selector: 'app-product-detail-page',
  imports: [RouterLink, ProductGalleryComponent, BsPricePipe],
  templateUrl: './product-detail-page.html',
  styleUrl: './product-detail-page.scss'
})
export class ProductDetailPageComponent {
  private readonly productRepository = inject(ProductRepository);
  private readonly site = inject(SITE_CONFIG);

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
  readonly backLink = computed(() => this.isPhysicalStore() ? APP_PATHS.physicalStore : APP_PATHS.catalog);
  readonly backLabel = computed(() => this.isPhysicalStore() ? 'Volver a Tienda física' : 'Volver al catálogo');
  /** Abre WhatsApp con un mensaje que ya nombra el producto. */
  readonly whatsappLink = computed(() => {
    const product = this.product();
    if (!product) return null;
    const where = this.isPhysicalStore() ? `en ${this.site.physicalStore.name}` : 'en el catálogo';
    return whatsappUrl(this.site.whatsapp.number,
      `Hola, me interesa «${product.name}» que vi ${where} de ${this.site.brandName}.`);
  });

  constructor() {
    // La ruta pone «Producto · NICS»; cuando llega el producto usamos su nombre, su
    // descripción y su foto de portada (también en el HTML prerenderizado).
    const seo = inject(Seo);
    const router = inject(Router);
    effect(() => {
      const product = this.product();
      if (product) seo.update({
        title: product.name, description: product.description, image: product.imageUrl, url: router.url
      });
    });
  }

  retry(): void {
    this.productResource.reload();
  }
}
