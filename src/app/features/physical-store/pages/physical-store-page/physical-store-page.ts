import { Component, inject } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { ProductCardComponent } from '../../../../shared/ui/product-card/product-card';
import { PhysicalStoreStore } from '../../store/physical-store.store';
import { SITE_CONFIG, mapEmbedUrl } from '../../../../core/config/site-config';
import { APP_PATHS } from '../../../../core/routing/app-paths';

@Component({
  selector: 'app-physical-store-page',
  imports: [ProductCardComponent],
  providers: [PhysicalStoreStore],
  templateUrl: './physical-store-page.html',
  styleUrl: './physical-store-page.scss'
})
export class PhysicalStorePageComponent {
  readonly store = inject(PhysicalStoreStore);
  readonly site = inject(SITE_CONFIG);
  readonly paths = APP_PATHS;
  /**
   * Angular bloquea las URL dinámicas en `<iframe [src]>` por seguridad; esta sale de nuestra
   * propia configuración, así que la marcamos como confiable.
   */
  readonly mapUrl = inject(DomSanitizer).bypassSecurityTrustResourceUrl(
    mapEmbedUrl(this.site.physicalStore.coordinates));
}
