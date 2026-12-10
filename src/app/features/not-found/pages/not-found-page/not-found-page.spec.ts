import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Title } from '@angular/platform-browser';
import { routes } from '../../../../app.routes';
import { appTitleStrategy } from '../../../../app.config';
import { NotFoundPage } from './not-found-page';

describe('NotFoundPage', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter(routes), appTitleStrategy] }));

  it('catches unknown URLs, sets the tab title and offers a way back', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/no-existe/de-verdad', NotFoundPage);
    expect(TestBed.inject(Router).url).toBe('/no-existe/de-verdad');
    expect(TestBed.inject(Title).getTitle()).toBe('Página no encontrada · NICS');
    const links = harness.routeNativeElement!.querySelectorAll('a');
    expect(links[0].getAttribute('href')).toBe('/catalogo');
    expect(links[1].getAttribute('href')).toBe('/');
  });
});
