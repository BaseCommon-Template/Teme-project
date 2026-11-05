import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { VacancyItem, VACANCIES_DATA, VACANCY_CAUTION_NOTICE } from '../pages/vacancies/vacancies.data';

@Injectable({
  providedIn: 'root',
})
export class VacancyService {
  private readonly http = inject(HttpClient);

  // Reactive state signal initialized with authentic dataset or stored state
  private readonly vacanciesSignal = signal<VacancyItem[]>(this.loadInitialData());
  readonly vacancies = this.vacanciesSignal.asReadonly();

  readonly cautionNoticeSignal = signal<string>(VACANCY_CAUTION_NOTICE);
  readonly cautionNotice = this.cautionNoticeSignal.asReadonly();

  private loadInitialData(): VacancyItem[] {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem('dfss_vacancies_data');
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed) && parsed.length > 0) {
            return parsed;
          }
        }
      } catch (e) {
        console.warn('Could not load vacancies from localStorage', e);
      }
    }
    return [...VACANCIES_DATA];
  }

  private persistState(items: VacancyItem[]): void {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('dfss_vacancies_data', JSON.stringify(items));
      } catch (e) {
        console.warn('Could not save vacancies to localStorage', e);
      }
    }
  }

  /**
   * =========================================================================
   * [API CALL HOOK] GET ALL VACANCIES
   * Fetches the dynamic list of vacancies from the API endpoint.
   * =========================================================================
   */
  getVacancies(): Observable<VacancyItem[]> {
    // -----------------------------------------------------------------------
    // HERE I WILL CALL THE API:
    // When your backend API endpoint is ready, uncomment the line below:
    //
    // return this.http.get<VacancyItem[]>(`${this.apiBase}Vacancies/GetAll`).pipe(
    //   tap((data) => {
    //     this.vacanciesSignal.set(data);
    //     this.persistState(data);
    //   })
    // );
    // -----------------------------------------------------------------------

    // Dynamic mock response for immediate preview & operation:
    return of(this.vacanciesSignal());
  }

  /**
   * Get single vacancy by ID
   */
  getVacancyById(id: string): VacancyItem | undefined {
    return this.vacanciesSignal().find((item) => item.id === id);
  }

  /**
   * =========================================================================
   * [API CALL HOOK] CREATE / ADD NEW VACANCY
   * Creates a new vacancy item via API POST request.
   * =========================================================================
   */
  addVacancy(vacancy: Omit<VacancyItem, 'id'>): Observable<VacancyItem> {
    const newItem: VacancyItem = {
      ...vacancy,
      id: 'dfss-vac-' + Date.now(),
      isNew: vacancy.isNew ?? true,
    };

    // -----------------------------------------------------------------------
    // HERE I WILL CALL THE API:
    // When your backend API endpoint is ready, uncomment the line below:
    //
    // return this.http.post<VacancyItem>(`${this.apiBase}Vacancies/Create`, newItem).pipe(
    //   tap((createdItem) => {
    //     const updated = [createdItem, ...this.vacanciesSignal()];
    //     this.vacanciesSignal.set(updated);
    //     this.persistState(updated);
    //   })
    // );
    // -----------------------------------------------------------------------

    const updated = [newItem, ...this.vacanciesSignal()];
    this.vacanciesSignal.set(updated);
    this.persistState(updated);
    return of(newItem);
  }

  /**
   * =========================================================================
   * [API CALL HOOK] UPDATE EXISTING VACANCY
   * Updates an existing vacancy via API PUT/POST request.
   * =========================================================================
   */
  updateVacancy(id: string, updates: Partial<VacancyItem>): Observable<VacancyItem | null> {
    // -----------------------------------------------------------------------
    // HERE I WILL CALL THE API:
    // When your backend API endpoint is ready, uncomment the line below:
    //
    // return this.http.put<VacancyItem>(`${this.apiBase}Vacancies/Update/${id}`, updates).pipe(
    //   tap((savedItem) => {
    //     const updated = this.vacanciesSignal().map((item) => (item.id === id ? savedItem : item));
    //     this.vacanciesSignal.set(updated);
    //     this.persistState(updated);
    //   })
    // );
    // -----------------------------------------------------------------------

    let updatedItem: VacancyItem | null = null;
    const updated = this.vacanciesSignal().map((item) => {
      if (item.id === id) {
        updatedItem = { ...item, ...updates };
        return updatedItem;
      }
      return item;
    });

    if (updatedItem) {
      this.vacanciesSignal.set(updated);
      this.persistState(updated);
    }

    return of(updatedItem);
  }

  /**
   * =========================================================================
   * [API CALL HOOK] DELETE VACANCY
   * Deletes a vacancy by ID via API DELETE request.
   * =========================================================================
   */
  deleteVacancy(id: string): Observable<boolean> {
    // -----------------------------------------------------------------------
    // HERE I WILL CALL THE API:
    // When your backend API endpoint is ready, uncomment the line below:
    //
    // return this.http.delete<boolean>(`${this.apiBase}Vacancies/Delete/${id}`).pipe(
    //   tap(() => {
    //     const updated = this.vacanciesSignal().filter((item) => item.id !== id);
    //     this.vacanciesSignal.set(updated);
    //     this.persistState(updated);
    //   })
    // );
    // -----------------------------------------------------------------------

    const updated = this.vacanciesSignal().filter((item) => item.id !== id);
    this.vacanciesSignal.set(updated);
    this.persistState(updated);
    return of(true);
  }

  /**
   * Reset data to authentic default seed dataset
   */
  resetToDefaults(): void {
    this.vacanciesSignal.set([...VACANCIES_DATA]);
    this.persistState([...VACANCIES_DATA]);
  }
}
