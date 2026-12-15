import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { rxResource } from '@angular/core/rxjs-interop';
import { HeroCarousel } from '../../components/hero-carousel/hero-carousel';
import { APP_PATHS } from '../../../../core/routing/app-paths';
import { SITE_CONFIG, whatsappUrl } from '../../../../core/config/site-config';
import { ProductRepository } from '../../../../shared/domain/product.repository';
import { Product } from '../../../../shared/domain/product.model';
import { ProductCardComponent } from '../../../../shared/ui/product-card/product-card';
import { HOME_CONTENT } from './home-content';
import { imageSrcset } from '../../../../shared/ui/image-variants';

/** Cantidad de carteras que se muestran en «Favoritas». */
const FEATURED_COUNT = 4;

/** Carteras destacadas primero y, si faltan, el resto del catálogo en su orden. */
export function pickFeatured(products: readonly Product[], count = FEATURED_COUNT): Product[] {
  const bags = products.filter(product => product.category === 'Carteras');
  return [...bags.filter(product => product.isFeatured), ...bags.filter(product => !product.isFeatured)].slice(0, count);
}

@Component({
  selector: 'app-home-page',
  imports: [RouterLink, HeroCarousel, ProductCardComponent],
  templateUrl: './home-page.html',
  styleUrl: './home-page.scss',
})
export class HomePage {
  private readonly site = inject(SITE_CONFIG);
  private readonly productRepository = inject(ProductRepository);
  readonly paths = APP_PATHS;
  readonly content = HOME_CONTENT;
  readonly imageSrcset = imageSrcset;
  readonly instagramUrl = this.site.instagram.url;
  readonly whatsappLink = whatsappUrl(this.site.whatsapp.number, HOME_CONTENT.cta.whatsappMessage);

  private readonly productsResource = rxResource({
    stream: () => this.productRepository.getAll('catalog')
  });
  readonly featured = computed(() =>
    this.productsResource.hasValue() ? pickFeatured(this.productsResource.value()) : []);
}
