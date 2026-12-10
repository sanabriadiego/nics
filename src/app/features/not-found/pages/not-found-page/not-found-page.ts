import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { APP_PATHS } from '../../../../core/routing/app-paths';

@Component({
  selector: 'app-not-found-page',
  imports: [RouterLink],
  templateUrl: './not-found-page.html',
  styleUrl: './not-found-page.scss'
})
export class NotFoundPage {
  readonly paths = APP_PATHS;
}
