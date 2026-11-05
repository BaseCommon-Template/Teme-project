import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { CryptoHelper } from '../helpers/crypto-helper';

export interface UserApiItem {
  userautoid?: number | string | null;
  userAutoId?: number | string | null;
  id?: number | string | null;
  Id?: number | string | null;

  userid?: string | null;
  userId?: string | null;
  username?: string | null;
  user_name?: string | null;

  name?: string | null;
  full_name?: string | null;
  fullName?: string | null;

  designation?: string | null;
  Designation?: string | null;
  post?: string | null;

  rank?: string | null;
  Rank?: string | null;

  role?: string | null;
  roleName?: string | null;

  email?: string | null;
  emailid?: string | null;

  phone?: string | null;
  mobile?: string | null;
  mobileno?: string | null;

  contact?: {
    emailid?: string | null;
    mobileno?: string | null;
    countrycode?: number | string | null;
    helpdeskContactNo?: string | null;
    helpdeskEmailId?: string | null;
    nodalOfficerLandlineNo?: string | null;
  } | null;

  organization_type?: string | null;
  organizationType?: string | null;
  organization?: string | null;
  organization_name?: string | null;

  agency?: {
    agency_id?: string | number | null;
    agency_name?: string | null;
    agency_name_hindi?: string | null;
    agencytype?: string | null;
  } | null;

  is_active?: boolean | number | string | null;
  isActive?: boolean | number | string | null;
  isactive?: boolean | number | string | null;

  created_at?: string | null;
  createdAt?: string | null;
  entry_date?: string | null;
  entryDate?: string | null;

  roles?: Array<{
    roleid?: number | string | null;
    roleId?: number | string | null;
    rolename?: string | null;
    roleName?: string | null;
    name?: string | null;
    priority?: number | string | null;
    isactive?: boolean | number | string | null;
    PAdd?: string | null;
    PDelete?: string | null;
    PEdit?: string | null;
    PView?: string | null;
  }>;
}

export interface UserRoleOption {
  roleid: number;
  rolename: string;
  isactive: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class UserManagementService {
  constructor(private readonly http: HttpClient) {}

  private encryptPayload(payload: any): string {
    const encrypted: any = CryptoHelper.encrypt(JSON.stringify(payload));
    return JSON.stringify(encrypted);
  }

  /**
   * GET ALL USERS
   */
  getAllUsers() {
    const payload = {};
    const encryptedPayload = this.encryptPayload(payload);
    return this.http
      .post<any>('Users/GetAll', encryptedPayload)
      .pipe(catchError(this.handleError.bind(this)));
  }

  /**
   * ADD / UPDATE USER
   */
  addOrUpdateUser(payload: any) {
    const encryptedPayload = this.encryptPayload(payload);
    return this.http
      .post<any>('Users/Add_Update_User', encryptedPayload)
      .pipe(catchError(this.handleError.bind(this)));
  }

  /**
   * REMOVE USER
   */
  removeUser(payload: any) {
    const encryptedPayload = this.encryptPayload(payload);
    return this.http
      .post<any>('Users/Remove', encryptedPayload)
      .pipe(catchError(this.handleError.bind(this)));
  }

  /**
   * ACTIVE ROLE MASTER
   */
  getAllRoles() {
    const payload = { RoleId: 0 };
    const encryptedPayload = this.encryptPayload(payload);
    return this.http
      .post<any>('Role/GetRoles', encryptedPayload)
      .pipe(catchError(this.handleError.bind(this)));
  }

  /**
   * GET USER ACCESS INFO
   */
  getUserAccessInfo(payload: { userid: string }) {
    const encryptedPayload = this.encryptPayload(payload);
    return this.http
      .post<any>('Users/GetUserAccessInfo', encryptedPayload)
      .pipe(catchError(this.handleError.bind(this)));
  }

  /**
   * UPDATE USER ACCESS INFO
   */
  updateUserAccessInfo(payload: any) {
    const encryptedPayload = this.encryptPayload(payload);
    return this.http
      .post<any>('Users/UpdateUserAccessInfo', encryptedPayload)
      .pipe(catchError(this.handleError.bind(this)));
  }

  /**
   * Exposed only so component can reuse the same response decrypt logic.
   */
  decryptResponse(value: string): any {
    return CryptoHelper.decrypt(value);
  }

  private handleError(error: any) {
    console.error('UserManagementService API Error:', error);
    return throwError(() => error);
  }
}
