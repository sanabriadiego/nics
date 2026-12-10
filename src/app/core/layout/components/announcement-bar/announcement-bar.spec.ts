import { TestBed } from '@angular/core/testing';
import { AnnouncementBar } from './announcement-bar';
import { DEFAULT_SITE_CONFIG, SITE_CONFIG } from '../../../config/site-config';

describe('AnnouncementBar', () => {
  it('lists the configured messages', () => {
    TestBed.configureTestingModule({
      providers: [{ provide: SITE_CONFIG, useValue: { ...DEFAULT_SITE_CONFIG, announcements: ['Uno', 'Dos'] } }]
    });
    const fixture = TestBed.createComponent(AnnouncementBar);
    fixture.detectChanges();
    const items = [...fixture.nativeElement.querySelectorAll('li')].map((li: HTMLElement) => li.textContent!.trim());
    expect(items).toEqual(['Uno', 'Dos']);
  });

  it('renders nothing without messages', () => {
    TestBed.configureTestingModule({
      providers: [{ provide: SITE_CONFIG, useValue: { ...DEFAULT_SITE_CONFIG, announcements: [] } }]
    });
    const fixture = TestBed.createComponent(AnnouncementBar);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.announcement')).toBeNull();
  });
});
