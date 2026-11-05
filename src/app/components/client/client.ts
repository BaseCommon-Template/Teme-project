import { Component, ElementRef, ViewChild, OnDestroy, OnInit, signal } from '@angular/core';

export interface ClientItem {
  id: number;
  name: string;
  image: string;
  url: string;
  alt: string;
  imgClass?: string;
}

@Component({
  selector: 'app-client',
  imports: [],
  templateUrl: './client.html',
  styleUrl: './client.css',
})
export class Client implements OnInit, OnDestroy {
  @ViewChild('carouselTrack', { static: false })
  private carouselTrack?: ElementRef<HTMLDivElement>;

  readonly clients: ClientItem[] = [
    {
      id: 1,
      name: 'Open Government Data (OGD) Platform India',
      image: 'images/footer/data-gov.png',
      url: 'https://data.gov.in',
      alt: 'data-gov',
      imgClass: 'logo-data-gov',
    },
    {
      id: 2,
      name: 'Government of India Web Directory',
      image: 'images/footer/GoI-directory.png',
      url: 'http://goidirectory.nic.in/index.php',
      alt: 'GoI-directory',
      imgClass: 'logo-goi-directory',
    },
    {
      id: 3,
      name: 'Incredible !ndia',
      image: 'images/footer/incredible-india.png',
      url: 'https://www.incredibleindia.org',
      alt: 'incredible-india',
      imgClass: 'logo-incredible-india',
    },
    {
      id: 4,
      name: 'National Portal of India',
      image: 'images/footer/india-gov.png',
      url: 'https://www.india.gov.in/',
      alt: 'india-gov',
      imgClass: 'logo-india-gov',
    },
    {
      id: 5,
      name: 'Make in India',
      image: 'images/footer/makeinindia.png',
      url: 'http://www.makeinindia.com',
      alt: 'makeinindia',
      imgClass: 'logo-makeinindia',
    },
    {
      id: 6,
      name: 'MyGov: Meri Sarkar',
      image: 'images/footer/mygov.png',
      url: 'https://www.mygov.in/',
      alt: 'mygov',
      imgClass: 'logo-mygov',
    },
    {
      id: 7,
      name: "Prime Minister's National Relief Fund",
      image: 'images/footer/pmnrf.png',
      url: 'https://pmnrf.gov.in/',
      alt: 'pmnrf',
      imgClass: 'logo-pmnrf',
    },
    {
      id: 8,
      name: 'Digital India',
      image: 'images/footer/pvmewoke.png',
      url: 'http://www.digitalindia.gov.in/',
      alt: 'pvmewoke',
      imgClass: 'logo-digital-india',
    },
  ];

  private autoScrollTimer: ReturnType<typeof setInterval> | null = null;
  protected readonly isPaused = signal(false);

  ngOnInit(): void {
    this.startAutoScroll();
  }

  ngOnDestroy(): void {
    this.stopAutoScroll();
  }

  scrollPrev(): void {
    if (!this.carouselTrack) return;
    const track = this.carouselTrack.nativeElement;
    const step = this.getScrollStep();

    if (track.scrollLeft <= 5) {
      track.scrollTo({ left: track.scrollWidth, behavior: 'smooth' });
    } else {
      track.scrollBy({ left: -step, behavior: 'smooth' });
    }
  }

  scrollNext(): void {
    if (!this.carouselTrack) return;
    const track = this.carouselTrack.nativeElement;
    const step = this.getScrollStep();

    const isAtEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 15;
    if (isAtEnd) {
      track.scrollTo({ left: 0, behavior: 'smooth' });
    } else {
      track.scrollBy({ left: step, behavior: 'smooth' });
    }
  }

  private getScrollStep(): number {
    if (!this.carouselTrack) return 240;
    const firstCard = this.carouselTrack.nativeElement.querySelector<HTMLElement>('.client-card');
    if (firstCard) {
      const gap = 16;
      return firstCard.offsetWidth + gap;
    }
    return 240;
  }

  pauseAutoScroll(): void {
    this.isPaused.set(true);
  }

  resumeAutoScroll(): void {
    this.isPaused.set(false);
  }

  private startAutoScroll(): void {
    this.autoScrollTimer = setInterval(() => {
      if (!this.isPaused()) {
        this.scrollNext();
      }
    }, 5500);
  }

  private stopAutoScroll(): void {
    if (this.autoScrollTimer) {
      clearInterval(this.autoScrollTimer);
      this.autoScrollTimer = null;
    }
  }
}
