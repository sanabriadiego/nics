import { Injectable, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { SITE_CONFIG } from '../config/site-config';

/** Pone el título de la pestaña con el formato «Página · NICS». */
@Injectable({ providedIn: 'root' })
export class PageTitle {
  private readonly title = inject(Title);
  private readonly site = inject(SITE_CONFIG);

  set(pageTitle?: string): void {
    this.title.setTitle(pageTitle
      ? `${pageTitle} · ${this.site.brandName}`
      : `${this.site.brandName} · ${this.site.tagline}`);
  }
}

/** Aplica `PageTitle` al `title` de cada ruta en cada navegación. */
@Injectable({ providedIn: 'root' })
export class NicsTitleStrategy extends TitleStrategy {
  private readonly pageTitle = inject(PageTitle);

  override updateTitle(snapshot: RouterStateSnapshot): void {
    this.pageTitle.set(this.buildTitle(snapshot));
  }
}
