import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import Swal from 'sweetalert2';
import { CryptoHelper } from '../helpers/crypto-helper';
import { environment } from '../../environments/environment';

export interface OfferingCategory {
  id?: string;
  Id?: string;
  offering_category_id: number;
  OfferingCategoryId?: number;
  created_by?: number;
  CreatedBy?: number;
  updated_by?: number;
  UpdatedBy?: number;
  offerings_category_name: string;
  OfferingsCategoryName?: string;
  offerings_category_description: string;
  OfferingsCategoryDescription?: string;
  sequence_no: number;
  SequenceNo?: number;
  isactive: boolean;
  IsActive?: boolean;
}

export interface OfferingItem {
  offerings_autoid: number;
  OfferingsAutoId?: number;
  offering_id: string;
  OfferingId?: string;
  offering_category_id: number;
  OfferingCategoryId?: number;
  offering_category_name: string;
  OfferingCategoryName?: string;
  offering_title: string;
  OfferingTitle?: string;
  offering_description: string;
  OfferingDescription?: string;
  publish_date: string;
  PublishDate?: string;
  expiry_date?: string | null;
  ExpiryDate?: string | null;
  link_type: string;
  LinkType?: string;
  link_path: string;
  LinkPath?: string;
  added_by?: number;
  AddedBy?: number;
  updated_by?: number;
  UpdatedBy?: number;
  isactive: boolean;
  IsActive?: boolean;
  size?: string;
  Size?: string;
  isNew?: boolean;
  IsNew?: boolean;
}

export interface DocumentCategory {
  id?: string;
  Id?: string;
  document_category_id: number;
  DocumentCategoryId?: number;
  created_by?: number;
  CreatedBy?: number;
  updated_by?: number;
  UpdatedBy?: number;
  document_category_name: string;
  DocumentCategoryName?: string;
  document_category_description: string;
  DocumentCategoryDescription?: string;
  sequence_no: number;
  SequenceNo?: number;
  isactive: boolean;
  IsActive?: boolean;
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

@Injectable({
  providedIn: 'root',
})
export class OfferingsService {
  constructor(private http: HttpClient) {}

  // =========================================================================
  // 1. OFFERINGS CATEGORIES APIS
  // =========================================================================

  // Add / Update Offerings Category API
  AddUpdateOfferingsCategoriesAPI(param: any) {
    return this.http.post('OfferingsCategories/AddUpdateOfferingsCategories', param);
  }

  // Get Offerings Categories List API
  GetOfferingsCategoriesListAPI(param: any = {}) {
    return this.http.post('OfferingsCategories/GetOfferingsCategoriesList', param);
  }

  // Get Offerings Category By ID API
  GetOfferingsCategoriesByOfferingCategoryIdAPI(param: any) {
    return this.http.post('OfferingsCategories/GetOfferingsCategoriesByOfferingCategoryId', param);
  }

  // Inactive / Delete Offerings Category API
  InactiveOfferingCategoryAPI(id: any, param: any = {}) {
    return this.http.post(`OfferingsCategories/InActive/${id}`, param);
  }

  // =========================================================================
  // 2. OFFERINGS ITEMS APIS
  // =========================================================================

  // Add / Update Offering API
  AddUpdateOfferingsAPI(param: any) {
    return this.http.post('Offerings/AddUpdateOfferings', param);
  }

  // Get Offerings List API
  GetOfferingsListAPI(param: any = {}) {
    return this.http.post('Offerings/GetOfferingsList', param);
  }

  // Get Offering By Auto ID API
  GetOfferingsByAutoIdAPI(param: any) {
    return this.http.post('Offerings/GetOfferingsByAutoId', param);
  }

  // Inactive / Delete Offering API
  InactiveOfferingAPI(id: any, param: any = {}) {
    return this.http.post(`Offerings/InActive/${id}`, param);
  }

  // Upload File API (/api/Images/UploadLFile)
  UploadLFileAPI(formData: FormData) {
    return this.http.post<any>('Images/UploadLFile', formData);
  }

  // Get Album File API (/api/Images/GetAlbumFile)
  GetAlbumFileAPI(param: any) {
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

  viewAlbumFile(filePath: string): void {
    this.openPDF(filePath);
  }

  // =========================================================================
  // 3. DOCUMENTS CATEGORIES APIS
  // =========================================================================

  // Add / Update Documents Category API
  AddUpdateDocumentsCategoriesAPI(param: any) {
    return this.http.post('DocumentsCategories/AddUpdateDocumentsCategories', param);
  }

  // Get Documents Categories List API
  GetDocumentsCategoriesListAPI(param: any = {}) {
    return this.http.post('DocumentsCategories/GetDocumentsCategoriesList', param);
  }

  // Get Documents Category By ID API
  GetDocumentsCategoriesByDocumentCategoryIdAPI(param: any) {
    return this.http.post('DocumentsCategories/GetDocumentsCategoriesByDocumentCategoryId', param);
  }

  // Inactive / Delete Documents Category API
  InactiveDocumentsCategoryAPI(id: any, param: any = {}) {
    return this.http.post(`DocumentsCategories/InActive/${id}`, param);
  }

  // =========================================================================
  // 4. DOCUMENTS ITEMS APIS
  // =========================================================================

  // Add / Update Document API
  AddUpdateDocumentsAPI(param: any) {
    return this.http.post('Documents/AddUpdateDocuments', param);
  }

  // Get Documents List API
  GetDocumentsListAPI(param: any = {}) {
    return this.http.post('Documents/GetDocumentsList', param);
  }

  // Get Document By Auto ID API
  GetDocumentsByAutoIdAPI(param: any) {
    return this.http.post('Documents/GetDocumentsByAutoId', param);
  }

  // Inactive / Delete Document API
  InactiveDocumentAPI(id: any, param: any = {}) {
    return this.http.post(`Documents/InActive/${id}`, param);
  }
}
