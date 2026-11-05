import { Component, Input, OnInit, OnChanges, SimpleChanges, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, NavigationEnd, RouterLink } from '@angular/router';
import { filter } from 'rxjs/operators';

export interface SubNavItem {
  label: string;
  link: string;
  target?: string;
}

const OFFERINGS_SUB_ITEMS: SubNavItem[] = [
  { label: 'Vacancies', link: '/vacancies' },
  { label: 'Tenders', link: '/tenders' },
];

const ORGANIZATION_SUB_ITEMS: SubNavItem[] = [
  { label: 'About the Directorate', link: '/about' },
  { label: 'Organisation Structure', link: '/organizational-structure' },
  { label: 'Jurisdiction', link: '/jurisdiction' },
  { label: 'Our CFSLs', link: '/about-cfsls' },
];

export const CATEGORY_SUB_MENUS: Record<string, SubNavItem[]> = {
  Offerings: OFFERINGS_SUB_ITEMS,
  Organization: ORGANIZATION_SUB_ITEMS,
  Organisation: ORGANIZATION_SUB_ITEMS,
};

@Component({
  selector: 'app-page-banner',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './page-banner.html',
  styleUrl: './page-banner.css',
})
export class PageBanner implements OnInit, OnChanges {
  private readonly router = inject(Router);

  @Input() title?: string;
  @Input() parentCategory?: string;

  readonly resolvedTitle = signal<string>('Overview');
  readonly resolvedCategory = signal<string>('Offerings');
  readonly currentUrl = signal<string>('');
  readonly subNavItems = signal<SubNavItem[]>(OFFERINGS_SUB_ITEMS);

  ngOnInit(): void {
    this.updateBannerState();

    this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe(() => {
        this.updateBannerState();
      });
  }

  ngOnChanges(_changes: SimpleChanges): void {
    this.updateBannerState();
  }

  private updateBannerState(): void {
    const rawUrl = (this.router.url || '').split('?')[0].split('#')[0];
    this.currentUrl.set(rawUrl);

    // Title resolution
    if (this.title) {
      this.resolvedTitle.set(this.title);
    } else if (rawUrl.toLowerCase().includes('vacanc')) {
      this.resolvedTitle.set('Vacancies');
    } else if (rawUrl.toLowerCase().includes('tender')) {
      this.resolvedTitle.set('Tenders');
    } else {
      this.resolvedTitle.set('Overview');
    }

    // Category resolution
    const finalCategory = this.parentCategory || 'Offerings';
    this.resolvedCategory.set(finalCategory);

    // Resolve sub-nav tabs
    const items = CATEGORY_SUB_MENUS[finalCategory] || OFFERINGS_SUB_ITEMS;
    this.subNavItems.set(items);
  }

  isItemActive(itemLink: string): boolean {
    const active = (this.currentUrl() || '').split('?')[0].split('#')[0].toLowerCase();
    const target = (itemLink || '').toLowerCase();
    if (!active || !target) return false;

    const cleanTarget = target.replace(/^\/+/, '');
    if (active === target || active === '/' + cleanTarget) {
      return true;
    }
    return active.endsWith('/' + cleanTarget) || active.endsWith(cleanTarget);
  }
}
