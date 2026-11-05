import { Component, signal, computed, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PageBanner } from '../../components/page-banner/page-banner';
import { VacancyItem, VACANCY_CAUTION_NOTICE } from './vacancies.data';
import { OfferingsService, OfferingItem } from '../../services/offerings.service';
import { CryptoHelper } from '../../helpers/crypto-helper';

@Component({
  selector: 'app-vacancies',
  standalone: true,
  imports: [CommonModule, FormsModule, PageBanner],
  templateUrl: './vacancies.html',
  styleUrl: './vacancies.css',
})
export class Vacancies implements OnInit {
  readonly Math = Math;

  // Inject central Offerings Service for dynamic data access
  private readonly offeringsService = inject(OfferingsService);

  // Dynamic caution notice
  readonly cautionNotice = signal<string>(VACANCY_CAUTION_NOTICE).asReadonly();

  // Search text query
  readonly searchQuery = signal<string>('');

  // Sort order: All (Sort by), DESC (Latest), ASC (Oldest)
  readonly sortOrder = signal<'All' | 'DESC' | 'ASC'>('All');

  // Items per page (default: 12)
  readonly itemsPerPage = signal<number>(12);

  // Current page (1-indexed)
  readonly currentPage = signal<number>(1);

  // Offerings list loaded dynamically via API
  readonly allOfferings = signal<OfferingItem[]>([]);

  // Dynamic vacancies computed from Offerings with category "Vacancies"
  readonly vacancies = computed<VacancyItem[]>(() => {
    const list = this.allOfferings().filter(
      (o: OfferingItem) =>
        o.isactive &&
        ((o.offering_category_name || (o as any).OfferingCategoryName || '').toLowerCase() === 'vacancies' ||
          o.offering_category_id === 1),
    );

    return list.map((o: OfferingItem) => {
      let dateFormatted = '15.01.2026';
      const rawDate = o.publish_date || (o as any).PublishDate;
      if (rawDate) {
        const d = new Date(rawDate);
        if (!isNaN(d.getTime())) {
          dateFormatted = `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}`;
        } else {
          dateFormatted = rawDate;
        }
      }
      return {
        id: o.offering_id || (o as any).OfferingId || String(o.offerings_autoid ?? (o as any).OfferingsAutoId),
        title: o.offering_title || (o as any).OfferingTitle,
        desc: o.offering_description || (o as any).OfferingDescription,
        date: dateFormatted,
        pdf: o.link_path || (o as any).LinkPath,
        size: o.size || (o as any).Size || '1.80 MB',
        isNew: o.isNew ?? (o as any).IsNew ?? true,
        category: 'Deputation',
      };
    });
  });

  ngOnInit(): void {
    const payload = {};
    const encPayload = CryptoHelper.encrypt(JSON.stringify(payload));
    this.offeringsService.GetOfferingsListAPI(JSON.stringify(encPayload)).subscribe({
      next: (res: any) => {
        let data: any = Array.isArray(res) ? res : (res?.data ?? res?.Data ?? res?.result ?? res);
        if (typeof data === 'string') {
          try {
            const dec = CryptoHelper.decrypt(data);
            data = typeof dec === 'string' ? JSON.parse(dec) : dec;
          } catch {
            try {
              data = JSON.parse(data);
            } catch {
              // ignore
            }
          }
        }
        if (data && typeof data === 'object' && !Array.isArray(data)) {
          data =
            data.records ??
            data.offerings ??
            data.data ??
            data.Data ??
            data.Table ??
            data.list ??
            [];
        }
        if (Array.isArray(data)) {
          this.allOfferings.set(data);
        }
      },
      error: (err: any) => {
        console.error('Failed to load offerings in vacancies page:', err);
      },
    });
  }

  /**
   * Helper to parse "DD.MM.YYYY" date strings into numerical timestamps for reliable sorting.
   */
  private parseDate(dateStr: string): number {
    if (!dateStr) return 0;
    const parts = dateStr.trim().split('.');
    if (parts.length === 3) {
      const day = parseInt(parts[0], 10);
      const month = parseInt(parts[1], 10) - 1;
      const year = parseInt(parts[2], 10);
      return new Date(year, month, day).getTime();
    }
    return 0;
  }

  // Filtered and sorted vacancies (completely dynamic)
  readonly filteredVacancies = computed(() => {
    const query = this.searchQuery().trim().toLowerCase();
    const order = this.sortOrder();

    let list = this.vacancies().filter((item) => {
      if (!query) return true;
      return (
        item.title.toLowerCase().includes(query) ||
        item.desc.toLowerCase().includes(query) ||
        (item.category && item.category.toLowerCase().includes(query))
      );
    });

    if (order === 'DESC') {
      list = [...list].sort((a, b) => this.parseDate(b.date) - this.parseDate(a.date));
    } else if (order === 'ASC') {
      list = [...list].sort((a, b) => this.parseDate(a.date) - this.parseDate(b.date));
    }

    return list;
  });

  // Total count of matching vacancies
  readonly totalItems = computed(() => this.filteredVacancies().length);

  // Total pages
  readonly totalPages = computed(() => {
    const count = Math.ceil(this.totalItems() / this.itemsPerPage());
    return count > 0 ? count : 1;
  });

  // Paginated records for current page
  readonly paginatedVacancies = computed(() => {
    const page = Math.min(this.currentPage(), this.totalPages());
    const limit = this.itemsPerPage();
    const start = (page - 1) * limit;
    return this.filteredVacancies().slice(start, start + limit);
  });

  // Generate pagination page numbers array with Drupal style ellipsis
  readonly pageNumbers = computed<(number | string)[]>(() => {
    const total = this.totalPages();
    const current = this.currentPage();

    if (total <= 7) {
      return Array.from({ length: total }, (_, i) => i + 1);
    }

    const pages: (number | string)[] = [];
    if (current <= 4) {
      for (let i = 1; i <= 5; i++) pages.push(i);
      pages.push('…');
      pages.push(total);
    } else if (current >= total - 3) {
      pages.push(1);
      pages.push('…');
      for (let i = total - 4; i <= total; i++) pages.push(i);
    } else {
      pages.push(1);
      pages.push('…');
      pages.push(current - 1);
      pages.push(current);
      pages.push(current + 1);
      pages.push('…');
      pages.push(total);
    }

    return pages;
  });

  // Set search query and reset page
  setSearchQuery(q: string): void {
    this.searchQuery.set(q);
    this.currentPage.set(1);
  }

  // Set sort order and reset page
  setSortOrder(order: 'All' | 'DESC' | 'ASC'): void {
    this.sortOrder.set(order);
    this.currentPage.set(1);
  }

  // Set items per page and reset page
  setItemsPerPage(limit: number): void {
    this.itemsPerPage.set(Number(limit));
    this.currentPage.set(1);
  }

  // Navigate to specific page
  goToPage(page: number | string): void {
    if (typeof page !== 'number') return;
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
      this.scrollToTop();
    }
  }

  // Reset all filters to default
  resetFilters(): void {
    this.searchQuery.set('');
    this.sortOrder.set('All');
    this.itemsPerPage.set(12);
    this.currentPage.set(1);
  }

  // Track function for vacancy cards
  trackById(index: number, item: VacancyItem): string {
    return item.id;
  }

  private scrollToTop(): void {
    if (typeof window !== 'undefined') {
      const el = document.getElementById('content');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }
}
