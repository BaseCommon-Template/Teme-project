import { Component, signal, inject, computed, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { OfferingsService, OfferingItem } from '../../services/offerings.service';
import { WHATS_NEW_DATA, WhatsNewItem } from '../../pages/whats-new/whats-new.data';
import { CryptoHelper } from '../../helpers/crypto-helper';

export type OfferingTab = 'vacancies' | 'tenders';

@Component({
  imports: [RouterLink],
  selector: 'app-key-offring',
  styleUrl: './key-offring.css',
  templateUrl: './key-offring.html',
})
export class KeyOffring implements OnInit {
  private readonly offeringsService = inject(OfferingsService);

  readonly activeTab = signal<OfferingTab>('vacancies');
  readonly whatsNewItems: WhatsNewItem[] = WHATS_NEW_DATA.slice(0, 5);

  // Dynamic offerings loaded from OfferingsService (reactive signal)
  readonly allOfferings = signal<OfferingItem[]>([]);

  readonly vacancyOfferings = computed(() => {
    return this.allOfferings()
      .filter(
        (item: OfferingItem) =>
          item.isactive &&
          ((item.offering_category_name || (item as any).OfferingCategoryName || '').toLowerCase() ===
            'vacancies' ||
            item.offering_category_id === 1),
      )
      .slice(0, 5)
      .map((item: OfferingItem) => ({
        id: item.offerings_autoid ?? (item as any).OfferingsAutoId,
        title: item.offering_title || (item as any).OfferingTitle,
        pdf: item.link_path || (item as any).LinkPath,
        isNew: item.isNew ?? (item as any).IsNew ?? false,
      }));
  });

  readonly tenderOfferings = computed(() => {
    return this.allOfferings()
      .filter(
        (item: OfferingItem) =>
          item.isactive &&
          ((item.offering_category_name || (item as any).OfferingCategoryName || '').toLowerCase() ===
            'tenders' ||
            item.offering_category_id === 2),
      )
      .slice(0, 5)
      .map((item: OfferingItem) => ({
        id: item.offerings_autoid ?? (item as any).OfferingsAutoId,
        title: item.offering_title || (item as any).OfferingTitle,
        pdf: item.link_path || (item as any).LinkPath,
        isNew: item.isNew ?? (item as any).IsNew ?? false,
      }));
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
        console.error('Failed to load offerings in key-offring:', err);
      },
    });
  }

  selectTab(tab: OfferingTab): void {
    this.activeTab.set(tab);
  }
}
