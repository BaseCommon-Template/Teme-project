import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { CryptoHelper } from '../helpers/crypto-helper';

@Injectable({
  providedIn: 'root',
})
export class MenuManagementService {
  constructor(private http: HttpClient) {}

  private encryptPayload(payload: any): string {
    const encrypted: any = CryptoHelper.encrypt(JSON.stringify(payload));
    return JSON.stringify(encrypted);
  }

  private handleError(error: any) {
    console.error('Menu API Error:', error);
    return throwError(() => error);
  }

  // =====================================================
  // GET ALL MENU
  // =====================================================
  getAllMenu(pageNumber: number = 1, recordPerPage: number = 1000) {
    const payload = {
      page_number: pageNumber,
      record_per_page: recordPerPage,
    };
    const encryptedPayload = this.encryptPayload(payload);
    return this.http
      .post('Menu/GetAllMenu', encryptedPayload)
      .pipe(catchError(this.handleError.bind(this)));
  }

  // =====================================================
  // GET MENU BY ROLE
  // =====================================================
  getByRole(roleId: number, pageNumber: number = 1, recordPerPage: number = 1000) {
    const payload = {
      role_id: roleId,
      page_number: pageNumber,
      record_per_page: recordPerPage,
    };
    const encryptedPayload = this.encryptPayload(payload);
    return this.http
      .post('Menu/GetByRole', encryptedPayload)
      .pipe(catchError(this.handleError.bind(this)));
  }

  // =====================================================
  // ADD MENU
  // =====================================================
  addMenu(payload: any) {
    const encryptedPayload = this.encryptPayload(payload);
    return this.http
      .post('Menu/AddMenu', encryptedPayload)
      .pipe(catchError(this.handleError.bind(this)));
  }

  // =====================================================
  // UPDATE MENU
  // =====================================================
  updateMenu(payload: any) {
    const encryptedPayload = this.encryptPayload(payload);
    return this.http
      .post('Menu/UpdateMenu', encryptedPayload)
      .pipe(catchError(this.handleError.bind(this)));
  }

  // =====================================================
  // DELETE MENU
  // =====================================================
  deleteMenu(payload: any) {
    const encryptedPayload = this.encryptPayload(payload);
    return this.http
      .post('Menu/DeleteMenu', encryptedPayload)
      .pipe(catchError(this.handleError.bind(this)));
  }

  // =====================================================
  // GET ALL ROLES
  // =====================================================
  getAllRoles() {
    const payload = { RoleId: 0 };
    const encryptedPayload = this.encryptPayload(payload);
    return this.http
      .post<any>('Role/GetRoles', encryptedPayload)
      .pipe(catchError(this.handleError.bind(this)));
  }
}
