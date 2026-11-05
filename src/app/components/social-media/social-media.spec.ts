import '@angular/compiler';
import { describe, it, expect, beforeEach } from 'vitest';
import { SocialMedia } from './social-media';

describe('SocialMedia', () => {
  let component: SocialMedia;

  beforeEach(() => {
    component = new SocialMedia();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should have 4 gallery preview feeds', () => {
    expect(component.feeds.length).toBe(4);
    expect(component.feeds[0].image).toBe('assets/images/1.jpeg');
  });

  it('should open, navigate, and close lightbox', () => {
    expect(component.activeImageIndex()).toBeNull();
    component.openLightbox(0);
    expect(component.activeImageIndex()).toBe(0);

    component.nextImage();
    expect(component.activeImageIndex()).toBe(1);

    component.prevImage();
    expect(component.activeImageIndex()).toBe(0);

    component.prevImage();
    expect(component.activeImageIndex()).toBe(3);

    component.closeLightbox();
    expect(component.activeImageIndex()).toBeNull();
  });
});
