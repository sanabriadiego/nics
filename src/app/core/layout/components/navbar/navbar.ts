import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { APP_PATHS } from '../../../routing/app-paths';
import { SITE_CONFIG, whatsappUrl } from '../../../config/site-config';

@Component({
  selector: 'app-navbar',
  imports: [
    RouterLink,
    RouterLinkActive
  ],
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss',
})
export class Navbar {
  private readonly site = inject(SITE_CONFIG);
  readonly paths = APP_PATHS;
  readonly brandName = this.site.brandName;
  readonly instagramUrl = this.site.instagram.url;
  readonly whatsappLink = whatsappUrl(this.site.whatsapp.number);
  /** Menú desplegable en pantallas pequeñas. */
  readonly menuOpen = signal(false);

  toggleMenu(): void {
    this.menuOpen.update(open => !open);
  }

  closeMenu(): void {
    this.menuOpen.set(false);
  }
}
