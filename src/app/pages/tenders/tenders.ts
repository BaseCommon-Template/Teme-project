import { Component, signal, computed, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PageBanner } from '../../components/page-banner/page-banner';
import { TenderItem } from './tenders.data';
import { OfferingsService, OfferingItem } from '../../services/offerings.service';
import { CryptoHelper } from '../../helpers/crypto-helper';

@Component({
  selector: 'app-tenders',
  standalone: true,
  imports: [CommonModule, FormsModule, PageBanner],
  templateUrl: './tenders.html',
  styleUrl: './tenders.css',
})
export class Tenders implements OnInit {
  readonly Math = Math;

  // Inject central Offerings Service for dynamic data access
  private readonly offeringsService = inject(OfferingsService);

  // Search text query
  readonly searchQuery = signal<string>('');

  // Sort order: All (Sort by), DESC (Latest), ASC (Oldest)
  readonly sortOrder = signal<'All' | 'DESC' | 'ASC'>('All');

  // Items per page (default: 10)
  readonly itemsPerPage = signal<number>(10);

  // Current page (1-indexed)
  readonly currentPage = signal<number>(1);

  // Offerings list loaded dynamically via API
  readonly allOfferings = signal<OfferingItem[]>([]);

  // Dynamic tenders computed from Offerings with category "Tenders"
  readonly tenders = computed<TenderItem[]>(() => {
    const list = this.allOfferings().filter(
      (o: OfferingItem) =>
        o.isactive &&
        ((o.offering_category_name || (o as any).OfferingCategoryName || '').toLowerCase() === 'tenders' ||
          o.offering_category_id === 2),
    );

    return list.map((o: OfferingItem) => {
      let pubDate = '27.06.2025';
      const rawPub = o.publish_date || (o as any).PublishDate;
      if (rawPub) {
        const d = new Date(rawPub);
        if (!isNaN(d.getTime())) {
          pubDate = `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}`;
        } else {
          pubDate = rawPub;
        }
      }
      let expDate = '28.08.2025';
      const rawExp = o.expiry_date || (o as any).ExpiryDate;
      if (rawExp) {
        const d = new Date(rawExp);
        if (!isNaN(d.getTime())) {
          expDate = `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}`;
        } else {
          expDate = rawExp;
        }
      }
      return {
        id: `tnd-${o.offerings_autoid ?? (o as any).OfferingsAutoId}`,
        tenderId: o.offering_id || (o as any).OfferingId || '-',
        title: o.offering_title || (o as any).OfferingTitle || '-',
        publishDate: pubDate,
        expiryDate: expDate,
        pdf: o.link_path || (o as any).LinkPath || '',
        size: o.size || (o as any).Size || '1.45 MB',
        isNew: o.isNew ?? (o as any).IsNew ?? true,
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
        console.error('Failed to load offerings in tenders page:', err);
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

  // Filtered and sorted tenders (completely dynamic)
  readonly filteredTenders = computed(() => {
    const query = this.searchQuery().trim().toLowerCase();
    const order = this.sortOrder();

    let list = this.tenders().filter((item) => {
      if (!query) return true;
      return (
        item.title.toLowerCase().includes(query) ||
        item.tenderId.toLowerCase().includes(query)
      );
    });

    if (order === 'DESC') {
      list = [...list].sort(
        (a, b) => this.parseDate(b.publishDate) - this.parseDate(a.publishDate)
      );
    } else if (order === 'ASC') {
      list = [...list].sort(
        (a, b) => this.parseDate(a.publishDate) - this.parseDate(b.publishDate)
      );
    }

    return list;
  });

  // Total count of matching tenders
  readonly totalItems = computed(() => this.filteredTenders().length);

  // Total pages
  readonly totalPages = computed(() => {
    const count = Math.ceil(this.totalItems() / this.itemsPerPage());
    return count > 0 ? count : 1;
  });

  // Paginated records for current page
  readonly paginatedTenders = computed(() => {
    const page = Math.min(this.currentPage(), this.totalPages());
    const limit = this.itemsPerPage();
    const start = (page - 1) * limit;
    return this.filteredTenders().slice(start, start + limit);
  });

  // Generate pagination page numbers array with Drupal-style ellipsis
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
    this.itemsPerPage.set(10);
    this.currentPage.set(1);
  }

  // Track function for tender table rows
  trackById(index: number, item: TenderItem): string {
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
