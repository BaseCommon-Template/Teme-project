import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { CryptoHelper } from '../helpers/crypto-helper';
import Swal from 'sweetalert2';
import { environment } from '../../environments/environment';

export interface DocumentCategory {
  document_category_id: number;
  created_by?: number;
  updated_by?: number;
  document_category_name: string;
  document_category_description: string;
  sequence_no: number;
  isactive: boolean;
}

export interface DocumentRecord {
  document_autoid: number;
  document_id: string;
  document_category_id: number;
  document_category_name: string;
  document_title: string;
  document_description: string;
  publish_date: string;
  expiry_date: string | null;
  link_type: string;
  link_path: string;
  added_by?: number;
  updated_by?: number;
  isactive: boolean;
  size?: string;
}

const INITIAL_DOC_CATEGORIES: DocumentCategory[] = [];

const INITIAL_DOCUMENTS: DocumentRecord[] = [];

@Injectable({
  providedIn: 'root',
})
export class DocumentsService {
  private readonly http = inject(HttpClient);

  // Reactive Signals with Local Storage Persistence
  private readonly categoriesSignal = signal<DocumentCategory[]>(this.loadStoredCategories());
  readonly categories = this.categoriesSignal.asReadonly();

  private readonly documentsSignal = signal<DocumentRecord[]>(this.loadStoredDocuments());
  readonly documents = this.documentsSignal.asReadonly();

  private loadStoredCategories(): DocumentCategory[] {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem('dfss_documents_categories');
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
      } catch (e) {}
    }
    return [...INITIAL_DOC_CATEGORIES];
  }

  private persistCategories(items: DocumentCategory[]): void {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('dfss_documents_categories', JSON.stringify(items));
      } catch (e) {}
    }
  }

  private loadStoredDocuments(): DocumentRecord[] {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem('dfss_documents_items');
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
      } catch (e) {}
    }
    return [...INITIAL_DOCUMENTS];
  }

  private persistDocuments(items: DocumentRecord[]): void {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('dfss_documents_items', JSON.stringify(items));
      } catch (e) {}
    }
  }

  // =========================================================================
  // 1. DOCUMENTS CATEGORIES APIS
  // =========================================================================

  /**
   * POST /api/DocumentsCategories/GetDocumentsCategoriesList
   */
  getDocumentsCategoriesList(): Observable<DocumentCategory[]> {
    // =======================================================================
    // HERE I WILL CALL THE API:
    // POST /api/DocumentsCategories/GetDocumentsCategoriesList
    // Request Payload: None
    // =======================================================================
    return this.http.post<any>('DocumentsCategories/GetDocumentsCategoriesList', {}).pipe(
      map((response) => {
        let data = response?.data || response;
        if (typeof data === 'string') {
          try {
            data = JSON.parse(CryptoHelper.decrypt(data));
          } catch (e) {}
        }
        if (Array.isArray(data) && data.length > 0) {
          this.categoriesSignal.set(data);
          this.persistCategories(data);
          return data;
        }
        return this.categoriesSignal();
      }),
      catchError((err) => {
        console.warn('[DocumentsService] Fallback to local documents categories:', err);
        return of(this.categoriesSignal());
      }),
    );
  }

  /**
   * POST /api/DocumentsCategories/GetDocumentsCategoriesByDocumentCategoryId
   */
  getDocumentsCategoryById(categoryId: number): Observable<DocumentCategory | null> {
    const payload = { document_category_id: categoryId };
    return this.http
      .post<any>('DocumentsCategories/GetDocumentsCategoriesByDocumentCategoryId', payload)
      .pipe(
        map((response) => {
          let data = response?.data || response;
          if (typeof data === 'string') {
            try {
              data = JSON.parse(CryptoHelper.decrypt(data));
            } catch (e) {}
          }
          return (
            data ||
            this.categoriesSignal().find((c) => c.document_category_id === categoryId) ||
            null
          );
        }),
        catchError(() =>
          of(this.categoriesSignal().find((c) => c.document_category_id === categoryId) || null),
        ),
      );
  }

  /**
   * POST /api/DocumentsCategories/AddUpdateDocumentsCategories
   */
  addUpdateDocumentsCategory(category: Partial<DocumentCategory>): Observable<any> {
    const isAdd = !category.document_category_id || category.document_category_id === 0;
    const payload: DocumentCategory = {
      document_category_id: category.document_category_id || 0,
      created_by: category.created_by ?? 1,
      updated_by: isAdd ? 0 : (category.updated_by ?? 1),
      document_category_name: category.document_category_name || '',
      document_category_description: category.document_category_description || '',
      sequence_no: category.sequence_no ?? 1,
      isactive: category.isactive ?? true,
    };

    return this.http.post<any>('DocumentsCategories/AddUpdateDocumentsCategories', payload).pipe(
      tap((res) => {
        console.log('[DocumentsService] AddUpdateDocumentsCategories success:', res);
        this.applyLocalCategoryUpdate(payload);
      }),
      catchError((err) => {
        console.warn('[DocumentsService] API error, applied locally:', err);
        this.applyLocalCategoryUpdate(payload);
        return of({ success: true, data: payload, error: err });
      }),
    );
  }

  private applyLocalCategoryUpdate(category: DocumentCategory): void {
    if (!category.document_category_id || category.document_category_id === 0) {
      const nextId = Math.max(0, ...this.categoriesSignal().map((c) => c.document_category_id)) + 1;
      const created = { ...category, document_category_id: nextId };
      const updated = [...this.categoriesSignal(), created];
      this.categoriesSignal.set(updated);
      this.persistCategories(updated);
    } else {
      const updated = this.categoriesSignal().map((c) =>
        c.document_category_id === category.document_category_id ? { ...c, ...category } : c,
      );
      this.categoriesSignal.set(updated);
      this.persistCategories(updated);
    }
  }

  deleteDocumentsCategory(categoryId: number): Observable<boolean> {
    const updated = this.categoriesSignal().filter((c) => c.document_category_id !== categoryId);
    this.categoriesSignal.set(updated);
    this.persistCategories(updated);
    return of(true);
  }

  // =========================================================================
  // 2. DOCUMENTS ITEMS APIS
  // =========================================================================

  /**
   * POST /api/Documents/GetDocumentsList
   */
  getDocumentsList(): Observable<DocumentRecord[]> {
    return this.http.post<any>('Documents/GetDocumentsList', {}).pipe(
      map((response) => {
        let data = response?.data || response;
        if (typeof data === 'string') {
          try {
            data = JSON.parse(CryptoHelper.decrypt(data));
          } catch (e) {}
        }
        if (Array.isArray(data) && data.length > 0) {
          this.documentsSignal.set(data);
          this.persistDocuments(data);
          return data;
        }
        return this.documentsSignal();
      }),
      catchError((err) => {
        console.warn('[DocumentsService] Fallback to local documents:', err);
        return of(this.documentsSignal());
      }),
    );
  }

  /**
   * POST /api/Documents/GetDocumentsByAutoId
   */
  getDocumentByAutoId(autoId: number): Observable<DocumentRecord | null> {
    const payload = { document_autoid: autoId };
    return this.http.post<any>('Documents/GetDocumentsByAutoId', payload).pipe(
      map((response) => {
        let data = response?.data || response;
        if (typeof data === 'string') {
          try {
            data = JSON.parse(CryptoHelper.decrypt(data));
          } catch (e) {}
        }
        return data || this.documentsSignal().find((d) => d.document_autoid === autoId) || null;
      }),
      catchError(() =>
        of(this.documentsSignal().find((d) => d.document_autoid === autoId) || null),
      ),
    );
  }

  /**
   * POST /api/Documents/AddUpdateDocuments
   */
  addUpdateDocument(document: Partial<DocumentRecord>): Observable<any> {
    const isAdd = !document.document_autoid || document.document_autoid === 0;
    const payload: DocumentRecord = {
      document_autoid: document.document_autoid || 0,
      document_id: document.document_id || `DOC-${Date.now()}`,
      document_category_id: document.document_category_id || 1,
      document_category_name: document.document_category_name || 'Comments Invited',
      document_title: document.document_title || '',
      document_description: document.document_description || '',
      publish_date: document.publish_date || new Date().toISOString(),
      expiry_date: document.expiry_date || null,
      link_type: document.link_type || 'external',
      link_path: document.link_path || '',
      added_by: document.added_by ?? 1,
      updated_by: isAdd ? 0 : (document.updated_by ?? 1),
      isactive: document.isactive ?? true,
      size: document.size || '1.00 MB',
    };

    return this.http.post<any>('Documents/AddUpdateDocuments', payload).pipe(
      tap((res) => {
        // console.log('[DocumentsService] AddUpdateDocuments success:', res);
        this.applyLocalDocumentUpdate(payload);
      }),
      catchError((err) => {
        console.warn('[DocumentsService] API error, applied locally:', err);
        this.applyLocalDocumentUpdate(payload);
        return of({ success: true, data: payload, error: err });
      }),
    );
  }

  private applyLocalDocumentUpdate(doc: DocumentRecord): void {
    if (!doc.document_autoid || doc.document_autoid === 0) {
      const nextId = Math.max(0, ...this.documentsSignal().map((d) => d.document_autoid)) + 1;
      const created = { ...doc, document_autoid: nextId };
      const updated = [created, ...this.documentsSignal()];
      this.documentsSignal.set(updated);
      this.persistDocuments(updated);
    } else {
      const updated = this.documentsSignal().map((d) =>
        d.document_autoid === doc.document_autoid ? { ...d, ...doc } : d,
      );
      this.documentsSignal.set(updated);
      this.persistDocuments(updated);
    }
  }

  deleteDocument(autoId: number): Observable<boolean> {
    const updated = this.documentsSignal().filter((d) => d.document_autoid !== autoId);
    this.documentsSignal.set(updated);
    this.persistDocuments(updated);
    return of(true);
  }

  /**
   * POST /api/Images/UploadLFile
   */
  UploadLFileAPI(formData: FormData): Observable<any> {
    return this.http.post<any>('Images/UploadLFile', formData);
  }

  /**
   * POST /api/Images/GetAlbumFile
   */
  GetAlbumFileAPI(param: any): Observable<any> {
    return this.http.post<any>('Images/GetAlbumFile', param);
  }

  getPDFUrl(filePath: string): string {
    if (!filePath) return '';
    let trimmed = String(filePath).trim();
    if (!trimmed) return '';

    // Remove quotes and all spaces (" ") from path
    trimmed = trimmed.replace(/["']/g, '').replace(/\s+/g, '');

    if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
      return trimmed;
    }

    trimmed = trimmed.replace(/\\/g, '/');
    while (trimmed.startsWith('/')) {
      trimmed = trimmed.slice(1);
    }

    if (trimmed.startsWith('assets/')) {
      return '/' + trimmed;
    }

    const base = (environment.photoPath || '').trim().replace(/\/+$/, '');
    return `${base}/${trimmed}`;
  }

  openPDF(filePath: string): void {
    if (!filePath) return;
    const fullUrl = this.getPDFUrl(filePath);
    if (fullUrl) {
      window.open(fullUrl, '_blank');
    }
  }
}
