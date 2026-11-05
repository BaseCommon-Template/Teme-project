import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, map, throwError } from 'rxjs';
import { CryptoHelper } from '../helpers/crypto-helper';
import { environment } from '../../environments/environment';

export interface PressReleaseItem {
  pressrelease_autoid: number;
  pressrelease_id: string;
  pressrelease_category_id: number;
  pressrelease_category_name: string;
  pressrelease_title: string;
  pressrelease_description: string;
  publish_date: string;
  expiry_date?: string | null;
  link_type: string; // 'file' | 'external' | 'internal'
  link_path: string;
  added_by: number;
  updated_by?: number;
  isactive: boolean;
  [key: string]: any;
}

export interface PressReleaseCategory {
  category_id: number;
  category_name: string;
}

export interface PressReleasePaginationParams {
  page_number: number;
  record_per_page: number;
  [key: string]: any;
}

export interface OrganisationPayload {
  organisation_autoid: number;
  title: string;
  title_slug: string;
  description: string;
  publish_status: boolean;
  added_by?: number;
  updated_by?: number;
  isactive: boolean;
  [key: string]: any;
}

@Injectable({
  providedIn: 'root',
})
export class PressReleaseService {
  private readonly http = inject(HttpClient);

  // =========================================================================
  // 1. PRESS RELEASE APIS
  // =========================================================================

  /**
   * POST /api/PressRelease/AddUpdatePressRelease
   */
  addUpdatePressRelease(payload: Partial<PressReleaseItem>): Observable<any> {
    const isUpdate = (payload.pressrelease_autoid ?? 0) > 0;
    const formattedPayload: PressReleaseItem = {
      pressrelease_autoid: Number(payload.pressrelease_autoid ?? 0),
      pressrelease_id: (payload.pressrelease_id ?? `PR/${Date.now()}`).trim(),
      pressrelease_category_id: Number(payload.pressrelease_category_id ?? 1),
      pressrelease_category_name: (payload.pressrelease_category_name ?? 'General').trim(),
      pressrelease_title: (payload.pressrelease_title ?? '').trim(),
      pressrelease_description: (payload.pressrelease_description ?? '').trim(),
      publish_date: payload.publish_date
        ? new Date(payload.publish_date).toISOString()
        : new Date().toISOString(),
      expiry_date: payload.expiry_date ? new Date(payload.expiry_date).toISOString() : null,
      link_type: (payload.link_type ?? 'file').toLowerCase(),
      link_path: (payload.link_path ?? '').trim(),
      added_by: Number(payload.added_by ?? 1),
      isactive: payload.isactive !== undefined ? Boolean(payload.isactive) : true,
    };

    if (isUpdate) {
      formattedPayload.updated_by = Number(payload.updated_by ?? 1);
    }

    const encryptedData = CryptoHelper.encrypt(JSON.stringify(formattedPayload));

    return this.http
      .post<any>('PressRelease/AddUpdatePressRelease', JSON.stringify(encryptedData))
      .pipe(
        map((res) => this.unwrapResponse(res)),
        catchError((err) => {
          console.error('[PressReleaseService] addUpdatePressRelease error:', err);
          return throwError(() => err);
        }),
      );
  }

  /**
   * POST /api/PressRelease/GetPressReleaseByPressReleaseAutoId
   */
  getPressReleaseByAutoId(autoId: number): Observable<PressReleaseItem | null> {
    const payload = { pressrelease_autoid: Number(autoId) };
    const encryptedData = CryptoHelper.encrypt(JSON.stringify(payload));
    return this.http
      .post<any>(
        'PressRelease/GetPressReleaseByPressReleaseAutoId',
        JSON.stringify(encryptedData),
      )
      .pipe(
        map((res) => {
          const unwrapped = this.unwrapResponse(res);
          if (Array.isArray(unwrapped)) {
            return unwrapped[0] || null;
          }
          return unwrapped || null;
        }),
        catchError((err) => {
          console.error('[PressReleaseService] getPressReleaseByAutoId error:', err);
          return throwError(() => err);
        }),
      );
  }

  /**
   * POST /api/PressRelease/GetPressReleaseList
   */
  getPressReleaseList(pageNumber: number = 1, recordPerPage: number = 10): Observable<any> {
    const payload: PressReleasePaginationParams = {
      page_number: Number(pageNumber),
      record_per_page: Number(recordPerPage),
    };
    const encryptedData = CryptoHelper.encrypt(JSON.stringify(payload));
    return this.http
      .post<any>('PressRelease/GetPressReleaseList', JSON.stringify(encryptedData))
      .pipe(
        map((res) => this.unwrapListResponse<PressReleaseItem>(res)),
        catchError((err) => {
          console.error('[PressReleaseService] getPressReleaseList error:', err);
          return throwError(() => err);
        }),
      );
  }

  // =========================================================================
  // 2. DOCUMENT CATEGORIES HELPER (FOR CATEGORY DROPDOWN)
  // =========================================================================

  getDocumentCategories(): Observable<any[]> {
    const encryptedData = CryptoHelper.encrypt(JSON.stringify({}));
    return this.http
      .post<any>(
        'DocumentsCategories/GetDocumentsCategoriesList',
        JSON.stringify(encryptedData),
      )
      .pipe(
        map((res) => {
          const unwrapped = this.unwrapResponse(res);
          if (Array.isArray(unwrapped)) return unwrapped;
          if (unwrapped?.records && Array.isArray(unwrapped.records)) return unwrapped.records;
          if (unwrapped?.data && Array.isArray(unwrapped.data)) return unwrapped.data;
          return [];
        }),
        catchError(() => {
          return [];
        }),
      );
  }

  // =========================================================================
  // 3. FILE UPLOADS & ALBUM APIS
  // =========================================================================

  /**
   * POST /api/Images/UploadLFile (Used for uploading PDF documents)
   */
  UploadLFileAPI(formData: FormData): Observable<any> {
    return this.http.post<any>('Images/UploadLFile', formData);
  }

  /**
   * POST /api/Images/GetAlbumFile
   */
  GetAlbumFileAPI(param: any): Observable<any> {
    const encryptedData = CryptoHelper.encrypt(JSON.stringify(param));
    return this.http.post<any>('Images/GetAlbumFile', JSON.stringify(encryptedData));
  }

  /**
   * uploadPDF - Wrapper calling Images/UploadLFile
   */
  uploadPDF(formData: FormData): Observable<any> {
    return this.UploadLFileAPI(formData).pipe(
      map((res) => this.unwrapResponse(res)),
      catchError((err) => {
        console.error('[PressReleaseService] uploadPDF error:', err);
        return throwError(() => err);
      }),
    );
  }

  // =========================================================================
  // 4. ORGANISATION API
  // =========================================================================

  /**
   * POST /api/Organisation/AddUpdateOrganisation
   */
  addUpdateOrganisation(payload: OrganisationPayload): Observable<any> {
    const encryptedData = CryptoHelper.encrypt(JSON.stringify(payload));
    return this.http
      .post<any>('Organisation/AddUpdateOrganisation', JSON.stringify(encryptedData))
      .pipe(
        map((res) => this.unwrapResponse(res)),
        catchError((err) => {
          console.error('[PressReleaseService] addUpdateOrganisation error:', err);
          return throwError(() => err);
        }),
      );
  }

  // =========================================================================
  // 5. RESPONSE DECRYPT & UNWRAP HELPERS
  // =========================================================================

  unwrapResponse(res: any): any {
    if (!res) return null;
    let data = res?.data ?? res?.Data ?? res?.result ?? res?.Result ?? res;

    // Check if data is encrypted string
    if (typeof data === 'string') {
      try {
        const decrypted = CryptoHelper.decrypt(data);
        data = typeof decrypted === 'string' ? JSON.parse(decrypted) : decrypted;
      } catch {
        try {
          data = JSON.parse(data);
        } catch {
          // Keep string as is
        }
      }
    }

    // Check nested structures like data.Data.data or data.data
    if (data && typeof data === 'object' && !Array.isArray(data)) {
      if (data.Data && typeof data.Data === 'object' && data.Data.data) {
        let nested = data.Data.data;
        if (typeof nested === 'string') {
          try {
            const dec = CryptoHelper.decrypt(nested);
            return typeof dec === 'string' ? JSON.parse(dec) : dec;
          } catch {
            return nested;
          }
        }
        return nested;
      }
      if (data.data !== undefined) {
        return data.data;
      }
    }

    return data;
  }

  unwrapListResponse<T>(res: any): { records: T[]; totalRecords: number } {
    if (!res) return { records: [], totalRecords: 0 };
    const unwrapped = this.unwrapResponse(res);

    let list: T[] = [];
    let total = 0;

    if (Array.isArray(unwrapped)) {
      list = unwrapped;
      total = list.length;
    } else if (unwrapped && typeof unwrapped === 'object') {
      const candidateList =
        unwrapped.records ||
        unwrapped.Records ||
        unwrapped.data ||
        unwrapped.Data ||
        unwrapped.list ||
        unwrapped.items ||
        [];
      list = Array.isArray(candidateList) ? candidateList : [];
      total = Number(
        unwrapped.total_records ||
          unwrapped.totalRecords ||
          unwrapped.TotalRecords ||
          unwrapped.total_count ||
          unwrapped.totalCount ||
          unwrapped.count ||
          list.length,
      );
    }

    return { records: list, totalRecords: total };
  }

  getPDFUrl(filePath: string): string {
    if (!filePath) return '';
    let trimmed = String(filePath).trim();
    if (!trimmed) return '';

    trimmed = trimmed.replace(/["']/g, '').replace(/\s+/g, '');
    if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
      return trimmed;
    }

    trimmed = trimmed.replace(/\\/g, '/');
    while (trimmed.startsWith('/')) {
      trimmed = trimmed.slice(1);
    }

    const base = (environment.photoPath || '').trim().replace(/\/+$/, '');
    return base ? `${base}/${trimmed}` : `/${trimmed}`;
  }

  openPDF(filePath: string): void {
    if (!filePath) return;
    const fullUrl = this.getPDFUrl(filePath);
    if (fullUrl) {
      window.open(fullUrl, '_blank');
    }
  }
}

export { PressReleaseService as PressRelease };
