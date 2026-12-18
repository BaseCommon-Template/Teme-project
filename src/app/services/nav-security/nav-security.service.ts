import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, catchError, map, of } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CryptoHelper } from '../../helpers/crypto-helper';

@Injectable({
  providedIn: 'root',
})
export class NavSecurityService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private pendingTargetUrl: string | null = null;
  private activeControllerName: string | null = null;

  private readonly apiBaseUrl = environment.apiUrl.endsWith('/')
    ? environment.apiUrl
    : `${environment.apiUrl}/`;

  readonly checkPageAccessUrl = `${this.apiBaseUrl}Navigation/CheckPageAccess`;

  /**
   * Call this on internal menu/button clicks to navigate to a protected route.
   */
  navigate(url: string): Promise<boolean> {
    this.pendingTargetUrl = url;
    return this.router.navigateByUrl(url);
  }

  /**
   * Verifies that the current navigation was triggered by an internal click
   * to the exact targetUrl (returns false on direct URL paste or F5 refresh).
   */
  consumePendingTarget(targetUrl: string): boolean {
    const pending = this.pendingTargetUrl;
    this.pendingTargetUrl = null;

    if (!pending) {
      this.activeControllerName = null;
      return false;
    }

    const match = this.normalize(pending) === this.normalize(targetUrl);
    if (!match) {
      this.activeControllerName = null;
    }
    return match;
  }

  /**
   * Calls POST Navigation/CheckPageAccess with Authorization, role-id, and controller-name headers
   * before rendering the target page/form UI.
   */
  checkPageAccess(controllerName: string): Observable<boolean> {
    if (typeof window === 'undefined') {
      return of(false);
    }

    const token = sessionStorage.getItem('token') || '';
    const roleId = this.getRoleId();
    const plainRoleId = roleId ? CryptoHelper.decrypt(String(roleId)) || String(roleId) : '';
    const encryptedRoleId = plainRoleId ? CryptoHelper.encrypt(plainRoleId) : '';
    const encryptedControllerName = controllerName ? CryptoHelper.encrypt(controllerName) : '';

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`,
      'role-id': encryptedRoleId,
      'controller-name': encryptedControllerName,
    });

    return this.http.post<any>(this.checkPageAccessUrl, {}, { headers }).pipe(
      map((res) => {
        if (res?.success === true && res?.authorized === true) {
          this.activeControllerName = controllerName;
          return true;
        }

        this.activeControllerName = null;
        void this.router.navigateByUrl('/unauthrize');
        return false;
      }),
      catchError((err) => {
        this.activeControllerName = null;
        if (err?.status === 401) {
          void this.router.navigateByUrl('/auth/userlogin');
        } else {
          void this.router.navigateByUrl('/unauthrize');
        }
        return of(false);
      }),
    );
  }

  getActiveControllerName(): string | null {
    return this.activeControllerName;
  }

  getRoleId(): string {
    if (typeof window === 'undefined') return '';
    return (
      sessionStorage.getItem('role-id') ||
      sessionStorage.getItem('roleId') ||
      sessionStorage.getItem('role') ||
      ''
    );
  }

  logoutReset(): void {
    this.pendingTargetUrl = null;
    this.activeControllerName = null;
  }

  private normalize(url: string): string {
    return url.split('?')[0].replace(/\/+$/, '') || '/';
  }
}
