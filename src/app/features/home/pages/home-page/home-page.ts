import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HeroCarousel } from '../../components/hero-carousel/hero-carousel';
import { APP_PATHS } from '../../../../core/routing/app-paths';

@Component({
  selector: 'app-home-page',
  imports: [RouterLink, HeroCarousel],
  templateUrl: './home-page.html',
  styleUrl: './home-page.scss',
})
export class HomePage {
  readonly paths = APP_PATHS;
}
