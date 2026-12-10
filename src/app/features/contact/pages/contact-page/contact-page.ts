import { Component, inject } from '@angular/core';
import { SITE_CONFIG, whatsappUrl } from '../../../../core/config/site-config';

@Component({
  selector: 'app-contact-page',
  templateUrl: './contact-page.html',
  styleUrl: './contact-page.scss',
})
export class ContactPage {
  readonly site = inject(SITE_CONFIG);
  readonly whatsappLink = whatsappUrl(this.site.whatsapp.number);
}
