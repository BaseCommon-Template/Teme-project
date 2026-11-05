import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { TenderItem, TENDERS_DATA } from '../pages/tenders/tenders.data';

@Injectable({
  providedIn: 'root',
})
export class TenderService {
  private readonly http = inject(HttpClient);

  // Reactive state signal initialized with authentic dataset or stored state
  private readonly tendersSignal = signal<TenderItem[]>(this.loadInitialData());
  readonly tenders = this.tendersSignal.asReadonly();

  private loadInitialData(): TenderItem[] {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem('dfss_tenders_data');
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed) && parsed.length > 0) {
            return parsed;
          }
        }
      } catch (e) {
        console.warn('Could not load tenders from localStorage', e);
      }
    }
    return [...TENDERS_DATA];
  }

  private persistState(items: TenderItem[]): void {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('dfss_tenders_data', JSON.stringify(items));
      } catch (e) {
        console.warn('Could not save tenders to localStorage', e);
      }
    }
  }

  /**
   * =========================================================================
   * [API CALL HOOK] GET ALL TENDERS
   * Fetches the dynamic list of tenders from the API endpoint.
   * =========================================================================
   */
  getTenders(): Observable<TenderItem[]> {
    // -----------------------------------------------------------------------
    // HERE I WILL CALL THE API:
    // When your backend API endpoint is ready, uncomment the line below:
    //
    // return this.http.get<TenderItem[]>(`${this.apiBase}Tenders/GetAll`).pipe(
    //   tap((data) => {
    //     this.tendersSignal.set(data);
    //     this.persistState(data);
    //   })
    // );
    // -----------------------------------------------------------------------

    // Dynamic mock response for immediate preview & operation:
    return of(this.tendersSignal());
  }

  /**
   * Get single tender by ID
   */
  getTenderById(id: string): TenderItem | undefined {
    return this.tendersSignal().find((item) => item.id === id);
  }

  /**
   * =========================================================================
   * [API CALL HOOK] CREATE / ADD NEW TENDER
   * Creates a new tender item via API POST request.
   * =========================================================================
   */
  addTender(tender: Omit<TenderItem, 'id'>): Observable<TenderItem> {
    const newItem: TenderItem = {
      ...tender,
      id: 'tnd-' + Date.now(),
      isNew: tender.isNew ?? true,
    };

    // -----------------------------------------------------------------------
    // HERE I WILL CALL THE API:
    // When your backend API endpoint is ready, uncomment the line below:
    //
    // return this.http.post<TenderItem>(`${this.apiBase}Tenders/Create`, newItem).pipe(
    //   tap((createdItem) => {
    //     const updated = [createdItem, ...this.tendersSignal()];
    //     this.tendersSignal.set(updated);
    //     this.persistState(updated);
    //   })
    // );
    // -----------------------------------------------------------------------

    const updated = [newItem, ...this.tendersSignal()];
    this.tendersSignal.set(updated);
    this.persistState(updated);
    return of(newItem);
  }

  /**
   * =========================================================================
   * [API CALL HOOK] UPDATE EXISTING TENDER
   * Updates an existing tender via API PUT/POST request.
   * =========================================================================
   */
  updateTender(id: string, updates: Partial<TenderItem>): Observable<TenderItem | null> {
    // -----------------------------------------------------------------------
    // HERE I WILL CALL THE API:
    // When your backend API endpoint is ready, uncomment the line below:
    //
    // return this.http.put<TenderItem>(`${this.apiBase}Tenders/Update/${id}`, updates).pipe(
    //   tap((savedItem) => {
    //     const updated = this.tendersSignal().map((item) => (item.id === id ? savedItem : item));
    //     this.tendersSignal.set(updated);
    //     this.persistState(updated);
    //   })
    // );
    // -----------------------------------------------------------------------

    let updatedItem: TenderItem | null = null;
    const updated = this.tendersSignal().map((item) => {
      if (item.id === id) {
        updatedItem = { ...item, ...updates };
        return updatedItem;
      }
      return item;
    });

    if (updatedItem) {
      this.tendersSignal.set(updated);
      this.persistState(updated);
    }

    return of(updatedItem);
  }

  /**
   * =========================================================================
   * [API CALL HOOK] DELETE TENDER
   * Deletes a tender by ID via API DELETE request.
   * =========================================================================
   */
  deleteTender(id: string): Observable<boolean> {
    // -----------------------------------------------------------------------
    // HERE I WILL CALL THE API:
    // When your backend API endpoint is ready, uncomment the line below:
    //
    // return this.http.delete<boolean>(`${this.apiBase}Tenders/Delete/${id}`).pipe(
    //   tap(() => {
    //     const updated = this.tendersSignal().filter((item) => item.id !== id);
    //     this.tendersSignal.set(updated);
    //     this.persistState(updated);
    //   })
    // );
    // -----------------------------------------------------------------------

    const updated = this.tendersSignal().filter((item) => item.id !== id);
    this.tendersSignal.set(updated);
    this.persistState(updated);
    return of(true);
  }

  /**
   * Reset data to authentic default seed dataset
   */
  resetToDefaults(): void {
    this.tendersSignal.set([...TENDERS_DATA]);
    this.persistState([...TENDERS_DATA]);
  }
}
