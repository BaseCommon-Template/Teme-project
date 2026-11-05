import { Component, HostListener, signal, computed } from '@angular/core';
import { RouterLink } from '@angular/router';

export interface GalleryImageItem {
  id: number;
  image: string;
}

@Component({
  selector: 'app-social-media',
  imports: [RouterLink],
  templateUrl: './social-media.html',
  styleUrl: './social-media.css',
})
export class SocialMedia {
  readonly sectionTitle = 'In Social Media';

  readonly feeds: GalleryImageItem[] = [
    { id: 1, image: 'assets/images/1.jpeg' },
    { id: 2, image: 'assets/images/2.jpeg' },
    { id: 3, image: 'assets/images/3.jpeg' },
    { id: 4, image: 'assets/images/4.jpeg' },
  ];

  readonly activeImageIndex = signal<number | null>(null);

  readonly activeFeed = computed(() => {
    const idx = this.activeImageIndex();
    if (idx === null || idx < 0 || idx >= this.feeds.length) {
      return null;
    }
    return this.feeds[idx];
  });

  openLightbox(index: number): void {
    this.activeImageIndex.set(index);
    if (typeof document !== 'undefined') {
      document.body.style.overflow = 'hidden';
    }
  }

  closeLightbox(): void {
    this.activeImageIndex.set(null);
    if (typeof document !== 'undefined') {
      document.body.style.overflow = '';
    }
  }

  prevImage(): void {
    const current = this.activeImageIndex();
    if (current === null) return;
    const total = this.feeds.length;
    this.activeImageIndex.set((current - 1 + total) % total);
  }

  nextImage(): void {
    const current = this.activeImageIndex();
    if (current === null) return;
    const total = this.feeds.length;
    this.activeImageIndex.set((current + 1) % total);
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent): void {
    if (this.activeImageIndex() === null) return;

    if (event.key === 'Escape') {
      this.closeLightbox();
    } else if (event.key === 'ArrowLeft') {
      this.prevImage();
    } else if (event.key === 'ArrowRight') {
      this.nextImage();
    }
  }
}
