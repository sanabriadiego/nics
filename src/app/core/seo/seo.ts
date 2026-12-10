import { DOCUMENT, Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { ActivatedRouteSnapshot, RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { SITE_CONFIG } from '../config/site-config';

export interface PageSeo {
  /** Título de la página, sin la marca: «Catálogo» → «Catálogo · NICS». */
  title?: string;
  description?: string;
  /** Ruta de la imagen para la vista previa al compartir, p. ej. `/assets/images/...`. */
  image?: string;
  /**
   * URL de la página (`/catalogo/bag-niki`). Se recibe como dato en lugar de inyectar el
   * Router: el Router depende de TitleStrategy, que depende de este servicio, y la
   * inyección crearía un ciclo.
   */
  url?: string;
}

/**
 * Título de pestaña, meta descripción y etiquetas Open Graph (las que leen WhatsApp,
 * Instagram o Facebook para la vista previa de un enlace). Gracias al prerender, quedan
 * escritas en el HTML de cada página.
 */
@Injectable({ providedIn: 'root' })
export class Seo {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly document = inject(DOCUMENT);
  private readonly site = inject(SITE_CONFIG);

  update({ title, description, image, url }: PageSeo = {}): void {
    const fullTitle = title ? `${title} · ${this.site.brandName}` : `${this.site.brandName} · ${this.site.tagline}`;
    const content = description ?? this.site.description;
    this.title.setTitle(fullTitle);
    this.meta.updateTag({ name: 'description', content });
    this.meta.updateTag({ property: 'og:site_name', content: this.site.brandName });
    this.meta.updateTag({ property: 'og:type', content: 'website' });
    this.meta.updateTag({ property: 'og:locale', content: 'es_BO' });
    this.meta.updateTag({ property: 'og:title', content: fullTitle });
    this.meta.updateTag({ property: 'og:description', content });

    // Las redes sociales y la URL canónica exigen direcciones absolutas: solo se escriben
    // cuando `siteUrl` está configurado.
    const siteUrl = this.site.siteUrl?.replace(/\/$/, '');
    if (!siteUrl) return;
    this.meta.updateTag({ property: 'og:image', content: siteUrl + (image ?? this.site.defaultShareImage) });
    if (url !== undefined) {
      const pageUrl = siteUrl + url.split(/[?#]/)[0];
      this.meta.updateTag({ property: 'og:url', content: pageUrl });
      this.canonicalLink().setAttribute('href', pageUrl);
    }
  }

  private canonicalLink(): HTMLLinkElement {
    let link = this.document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = this.document.createElement('link');
      link.setAttribute('rel', 'canonical');
      this.document.head.appendChild(link);
    }
    return link;
  }
}

/** En cada navegación aplica el `title` y `data.description` de la ruta activa. */
@Injectable({ providedIn: 'root' })
export class NicsTitleStrategy extends TitleStrategy {
  private readonly seo = inject(Seo);

  override updateTitle(snapshot: RouterStateSnapshot): void {
    let route: ActivatedRouteSnapshot = snapshot.root;
    while (route.firstChild) route = route.firstChild;
    this.seo.update({ title: this.buildTitle(snapshot), description: route.data['description'], url: snapshot.url });
  }
}
