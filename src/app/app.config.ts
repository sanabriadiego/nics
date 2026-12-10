import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { TitleStrategy, provideRouter, withComponentInputBinding } from '@angular/router';

import { routes } from './app.routes';
import { NicsTitleStrategy } from './core/routing/page-title';
import { provideJsonProductRepository } from './shared/domain/json-product.repository';

/** Títulos de pestaña «Página · NICS»; exportado para reutilizarlo en las pruebas. */
export const appTitleStrategy = { provide: TitleStrategy, useExisting: NicsTitleStrategy };

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    appTitleStrategy,
    provideHttpClient(),
    provideJsonProductRepository()
  ]
};
