import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { CryptoHelper } from '../helpers/crypto-helper';

@Injectable({
  providedIn: 'root',
})
export class LoginService {
  constructor(private http: HttpClient) {}

  handleError(error: HttpErrorResponse) {
    return throwError(() => error);
  }

  generateCaptchaAPI(param: any = {}) {
    return this.http
      .post('GenerateCaptcha/GenerateCaptcha', param)
      .pipe(catchError(this.handleError));
  }

  loginAPI(param: any) {
    return this.http.post('Users/login', param).pipe(catchError(this.handleError));
  }

  verifyOTPAPI(param: any) {
    return this.http.post('Users/VerifyLoginOTP', param).pipe(catchError(this.handleError));
  }

  logoutAPI(token?: string) {
    let headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });

    if (token) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }

    return this.http.post(
      'Users/logout',
      {},
      {
        headers,
        withCredentials: true,
      },
    );
  }

  janParichayLogoutAPI(param: any) {
    return this.http.post('JanParichay/revoke', param).pipe(catchError(this.handleError));
  }

  changePassword(payload: any) {
    let encryptedPayload: any = CryptoHelper.encrypt(JSON.stringify(payload));
    encryptedPayload = JSON.stringify(encryptedPayload);

    return this.http.post<any>('Users/ChangePassword', encryptedPayload);
  }

  refreshTokenAPI(param: any) {
    return this.http.post('Users/refresh', param).pipe(catchError(this.handleError));
  }

  janParichayLoginAPI(param: any = {}) {
    return this.http.post('JanParichay/login', param).pipe(catchError(this.handleError));
  }

  janParichayCallbackAPI(param: any) {
    return this.http.post('JanParichay/callback', param).pipe(catchError(this.handleError));
  }

  getMenuByRoleAPI(param: any) {
    return this.http.post('Menu/GetByRole', param).pipe(catchError(this.handleError));
  }

  getMenuRoleByIdAPI(param: any) {
    return this.getMenuByRoleAPI(param);
  }

  clearSession() {
    if (typeof localStorage !== 'undefined') {
      localStorage.clear();
    }
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.clear();
    }
  }
}
