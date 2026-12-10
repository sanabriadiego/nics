import { Component, inject } from '@angular/core';
import { SITE_CONFIG } from '../../../config/site-config';

/** Franja superior con los mensajes de `SiteConfig.announcements`. */
@Component({
  selector: 'app-announcement-bar',
  templateUrl: './announcement-bar.html',
  styleUrl: './announcement-bar.scss',
})
export class AnnouncementBar {
  readonly messages = inject(SITE_CONFIG).announcements;
}
