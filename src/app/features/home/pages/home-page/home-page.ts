import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HeroCarousel } from '../../components/hero-carousel/hero-carousel';

@Component({
  selector: 'app-home-page',
  imports: [RouterLink, HeroCarousel],
  templateUrl: './home-page.html',
  styleUrl: './home-page.scss',
})
export class HomePage {}
