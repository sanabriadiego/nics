import { InjectionToken } from '@angular/core';

/** Datos del negocio que aparecen en varias páginas. Cambiarlos aquí los cambia en todo el sitio. */
export interface SiteConfig {
  brandName: string;
  tagline: string;
  /** Descripción por defecto para buscadores y vistas previas. */
  description: string;
  /**
   * Dirección pública del sitio, p. ej. `https://nics.bo`. Mientras sea `null` no se
   * generan `og:url`, `og:image` ni la URL canónica, que necesitan direcciones absolutas.
   */
  siteUrl: string | null;
  /** Imagen para la vista previa de las páginas que no tienen una propia. */
  defaultShareImage: string;
  whatsapp: { number: string; display: string };
  instagram: { handle: string; url: string };
  location: string;
  openingHours: string;
  /** Mensajes cortos de la barra superior del sitio. */
  announcements: string[];
  physicalStore: {
    name: string;
    directionsUrl: string;
    coordinates: { lat: number; lng: number };
  };
}

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  brandName: 'NICS',
  tagline: 'Carteras tejidas a mano',
  description: 'NICS es un atelier que diseña y elabora carteras y accesorios tejidos a mano en Santa Cruz, Bolivia.',
  siteUrl: null,
  defaultShareImage: '/assets/images/hero/hero1.jpeg',
  whatsapp: { number: '59175631801', display: '+591 75631801' },
  instagram: { handle: 'nics.bo', url: 'https://www.instagram.com/nics.bo/' },
  location: 'Santa Cruz, Bolivia',
  openingHours: 'Lunes a sábado · 09:00 a 18:00',
  announcements: [
    'Hecho a mano en Santa Cruz, Bolivia',
    'Pedidos y consultas por WhatsApp',
    'Piezas a pedido y de entrega inmediata'
  ],
  physicalStore: {
    name: 'Al Estilo Gaby',
    directionsUrl: 'https://maps.app.goo.gl/Auw7qbsYgDVBFMmVA',
    coordinates: { lat: -17.8008682, lng: -63.1693207 }
  }
};

/** Se inyecta con `inject(SITE_CONFIG)`; en pruebas se puede sustituir por otros datos. */
export const SITE_CONFIG = new InjectionToken<SiteConfig>('SITE_CONFIG', {
  providedIn: 'root',
  factory: () => DEFAULT_SITE_CONFIG
});

/** Enlace de WhatsApp, opcionalmente con un mensaje ya escrito. */
export function whatsappUrl(number: string, message?: string): string {
  return `https://wa.me/${number}` + (message ? `?text=${encodeURIComponent(message)}` : '');
}

/** URL del mapa incrustado de Google Maps para unas coordenadas. */
export function mapEmbedUrl({ lat, lng }: { lat: number; lng: number }): string {
  return `https://maps.google.com/maps?q=${lat},${lng}&z=17&output=embed`;
}
