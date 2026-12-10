import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { TitleStrategy, provideRouter, withComponentInputBinding } from '@angular/router';

import { routes } from './app.routes';
import { NicsTitleStrategy } from './core/seo/seo';
import { provideJsonProductRepository } from './shared/domain/json-product.repository';

/** Títulos de pestaña «Página · NICS»; exportado para reutilizarlo en las pruebas. */
export const appTitleStrategy = { provide: TitleStrategy, useExisting: NicsTitleStrategy };

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    appTitleStrategy,
    // Hidratación: el navegador reutiliza el HTML prerenderizado en vez de volver a pintarlo,
    // y reproduce los clics que el usuario haga antes de que cargue el JavaScript.
    provideClientHydration(withEventReplay()),
    // withFetch: HttpClient usa fetch, necesario para leer los JSON durante el prerender.
    provideHttpClient(withFetch()),
    provideJsonProductRepository()
  ]
};
