# Nics

## Producto pendiente de imágenes

- Ophelia: 280 Bs. Incorporar al catálogo cuando estén disponibles sus imágenes de portada y vista alternativa.

## Fotos

Las fotos originales (tal como salen de la cámara o del editor) van en `images-src/`, con la misma
carpeta que tendrán en el sitio, por ejemplo `images-src/catalogo/grecia/grecia2.png`. El script
`npm run images` genera en `public/assets/images/` dos versiones livianas de cada una:
`grecia2.jpg` (hasta 1200 px de ancho) y `grecia2-sm.jpg` (hasta 480 px de ancho). Corre solo antes de
`npm start` y `npm run build`, y únicamente procesa las fotos nuevas o modificadas.

En `products.json` y `physical-store-products.json` se escribe siempre la versión `.jpg`
grande (`/assets/images/catalogo/grecia/grecia2.jpg`); la pequeña la usa el sitio por su cuenta.
Sube a git tanto los originales como las versiones generadas.

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 21.2.12.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
