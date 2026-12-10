import { DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Meta, Title } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { DEFAULT_SITE_CONFIG, SITE_CONFIG } from '../config/site-config';
import { Seo } from './seo';

describe('Seo', () => {
  function setup(siteUrl: string | null) {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: SITE_CONFIG, useValue: { ...DEFAULT_SITE_CONFIG, siteUrl } }]
    });
    return {
      seo: TestBed.inject(Seo),
      meta: (selector: string) => TestBed.inject(Meta).getTag(selector)?.content ?? null,
      document: TestBed.inject(DOCUMENT)
    };
  }

  it('writes title, description and Open Graph text with brand defaults', () => {
    const { seo, meta } = setup(null);
    seo.update();
    expect(TestBed.inject(Title).getTitle()).toBe('NICS · Carteras tejidas a mano');
    expect(meta('name="description"')).toBe(DEFAULT_SITE_CONFIG.description);
    seo.update({ title: 'Niki', description: 'Cartera tejida' });
    expect(TestBed.inject(Title).getTitle()).toBe('Niki · NICS');
    expect(meta('property="og:title"')).toBe('Niki · NICS');
    expect(meta('property="og:description"')).toBe('Cartera tejida');
  });

  it('omits absolute URLs until siteUrl is configured', () => {
    const { seo, meta, document } = setup(null);
    seo.update({ title: 'Niki', image: '/niki.jpeg', url: '/catalogo/bag-niki' });
    expect(meta('property="og:image"')).toBeNull();
    expect(meta('property="og:url"')).toBeNull();
    expect(document.head.querySelector('link[rel="canonical"]')).toBeNull();
  });

  it('builds absolute share URLs from siteUrl', () => {
    const { seo, meta, document } = setup('https://nics.example/');
    seo.update({ title: 'Niki', image: '/assets/niki.jpeg', url: '/catalogo/bag-niki?x=1' });
    expect(meta('property="og:image"')).toBe('https://nics.example/assets/niki.jpeg');
    expect(meta('property="og:url"')).toBe('https://nics.example/catalogo/bag-niki');
    expect(document.head.querySelector('link[rel="canonical"]')!.getAttribute('href'))
      .toBe('https://nics.example/catalogo/bag-niki');
    seo.update({ url: '/catalogo' });
    expect(meta('property="og:image"')).toBe('https://nics.example' + DEFAULT_SITE_CONFIG.defaultShareImage);
    expect(document.head.querySelectorAll('link[rel="canonical"]').length).toBe(1);
  });
});
