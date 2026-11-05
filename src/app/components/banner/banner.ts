import { Component, OnDestroy, OnInit, signal } from '@angular/core';

export interface BannerSlide {
  id: number;
  image: string;
  alt?: string;
}

@Component({
  selector: 'app-banner',
  imports: [],
  templateUrl: './banner.html',
  styleUrl: './banner.css',
})
export class Banner implements OnInit, OnDestroy {
  readonly currentSlideIndex = signal<number>(0);
  readonly isAutoPlay = signal<boolean>(true);

  private autoPlayTimer: any = null;
  private readonly slideDurationMs = 5000;

  readonly slides: BannerSlide[] = [
    // {
    //   id: 1,
    //   image: 'assets/images/PM_Banner_hindi.jpg',
    //   alt: 'Sabka Saath Sabka Vikas Sabka Vishwas Sabka Prayas - Azadi Ka Amrit Mahotsav',
    // },
    {
      id: 2,
      image: 'assets/images/banner121.jpg',
      alt: 'Inauguration of National Cyber Forensic Laboratory (E) by Hon’ble Union Home Minister Shri Amit Shah',
    },
    {
      id: 3,
      image: 'assets/images/dfss_banner_pune1.jpg',
      alt: 'Visit of Hon’ble Home Minister Shri Amit Shah to CFSL Pune',
    },
    {
      id: 4,
      image: 'assets/images/dfss_banner_pune3.jpg',
      alt: 'Group photograph with Staff of DFSS and CFSLs',
    },
  ];

  ngOnInit(): void {
    this.startAutoPlay();
  }

  ngOnDestroy(): void {
    this.stopAutoPlay();
  }

  nextSlide(): void {
    this.currentSlideIndex.update((curr) => (curr + 1) % this.slides.length);
    this.restartAutoPlay();
  }

  prevSlide(): void {
    this.currentSlideIndex.update((curr) => (curr - 1 + this.slides.length) % this.slides.length);
    this.restartAutoPlay();
  }

  goToSlide(index: number): void {
    this.currentSlideIndex.set(index);
    this.restartAutoPlay();
  }

  toggleAutoPlay(): void {
    if (this.isAutoPlay()) {
      this.stopAutoPlay();
      this.isAutoPlay.set(false);
    } else {
      this.isAutoPlay.set(true);
      this.startAutoPlay();
    }
  }

  onMouseEnter(): void {
    if (this.isAutoPlay()) {
      this.stopAutoPlay();
    }
  }

  onMouseLeave(): void {
    if (this.isAutoPlay()) {
      this.startAutoPlay();
    }
  }

  private startAutoPlay(): void {
    this.stopAutoPlay();
    this.autoPlayTimer = setInterval(() => {
      this.currentSlideIndex.update((curr) => (curr + 1) % this.slides.length);
    }, this.slideDurationMs);
  }

  private stopAutoPlay(): void {
    if (this.autoPlayTimer) {
      clearInterval(this.autoPlayTimer);
      this.autoPlayTimer = null;
    }
  }

  private restartAutoPlay(): void {
    if (this.isAutoPlay()) {
      this.startAutoPlay();
    }
  }
}
