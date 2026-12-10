import { Component, inject } from '@angular/core';
import { SITE_CONFIG } from '../../../config/site-config';

@Component({
  selector: 'app-footer',
  templateUrl: './footer.html',
  styleUrl: './footer.scss',
})
export class Footer {
  readonly brandName = inject(SITE_CONFIG).brandName;
  readonly year = new Date().getFullYear();
}
