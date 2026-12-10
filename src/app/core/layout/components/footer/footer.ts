import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SITE_CONFIG, whatsappUrl } from '../../../config/site-config';
import { APP_PATHS } from '../../../routing/app-paths';

@Component({
  selector: 'app-footer',
  imports: [RouterLink],
  templateUrl: './footer.html',
  styleUrl: './footer.scss',
})
export class Footer {
  readonly site = inject(SITE_CONFIG);
  readonly paths = APP_PATHS;
  readonly whatsappLink = whatsappUrl(this.site.whatsapp.number);
  readonly year = new Date().getFullYear();
}
