import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

export interface UsefulLink {
  title: string;
  url: string;
}

@Component({
  selector: 'app-footer',
  imports: [RouterLink],
  templateUrl: './footer.html',
  styleUrl: './footer.css',
})
export class Footer {
  readonly usefulLinksCol1: UsefulLink[] = [
    { title: 'Terms & Conditions', url: '/terms-conditions' },
    { title: 'Contact Us', url: '/contact-us' },
  ];

  readonly usefulLinksCol2: UsefulLink[] = [
    { title: 'Accessibility Statement', url: '/accessibility-statement' },
    { title: 'Web Information Manager', url: '/web-information-manager' },
  ];

  readonly usefulLinksCol3: UsefulLink[] = [
    { title: 'Feedback', url: '/feedback' },
    { title: 'Website Policy', url: '/website-policies' },
  ];

  readonly copyrightText =
    '© 2026 All rights reserved to Government of India';
  readonly lastUpdated = '19.10.2026';
  readonly visitorCount = '0000010645';

  isExternalUrl(url: string): boolean {
    return url.startsWith('http://') || url.startsWith('https://');
  }

  scrollToTop(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

