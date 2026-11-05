import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { catchError, Observable, throwError } from 'rxjs';
import { CryptoHelper } from '../../helpers/crypto-helper';

export interface JobNotificationListPayload {
  page_number: number;
  record_per_page: number;
  [key: string]: any;
}

@Injectable({
  providedIn: 'root',
})
export class JobNotificationService {
  private readonly http = inject(HttpClient);

  handleError(error: HttpErrorResponse) {
    const errorMsg =
      error?.error?.message ||
      error?.message ||
      'An error occurred while communicating with JobNotification API.';
    console.error('[JobNotificationService] Error:', errorMsg, error);
    return throwError(() => error);
  }

  getJobNotificationList(param: any = {}) {
    return this.http
      .post('JobNotification/job_notification_list', param)
      .pipe(catchError(this.handleError));
  }
  getAllCategories(param: any = {}) {
    return this.http
      .post('Category/GetAll', param)
      .pipe(catchError(this.handleError));
  }
  GetReservationCategories(param: any = {}) {
    return this.http
      .post('Category/GetReservationCategories', param)
      .pipe(catchError(this.handleError));
  }
  getJobNotificationById(param: any = {}) {
    return this.http
      .post(
        'JobNotification/Get_job_notification_by_job_notification_autoid',
        param,
      )
      .pipe(catchError(this.handleError));
  }
  AddVacancies(param: any = {}) {
    return this.http
      .post('Vacancies/AddVacancies', param)
      .pipe(catchError(this.handleError));
  }
  Getvacanciesbyvacancies_autoid(param: any = {}) {
    return this.http
      .post('Vacancies/Getvacanciesbyvacancies_autoid', param)
      .pipe(catchError(this.handleError));
  }
  GetvacanciesbyJobNotificationAutoid(param: any = {}) {
    return this.http
      .post('Vacancies/Getvacanciesbynotification_autoid', param)
      .pipe(catchError(this.handleError));
  }

  freezeJobNotifications(param: any = {}) {
    return this.http
      .post('JobNotification/freeze_job_notifications', param)
      .pipe(catchError(this.handleError));
  }
  publishJobNotifications(param: any = {}) {
    return this.http
      .post('JobNotification/publish_job_notifications', param)
      .pipe(catchError(this.handleError));
  }
  createNotification(menuId: string, payload: any): Observable<any> {
    const encrypted = CryptoHelper.encrypt(JSON.stringify(payload));
    const bodyToSend = JSON.stringify(encrypted);
    return this.http.post<any>('JobNotification/Create_job_notification', bodyToSend);
  }

  //uploade file
  UploadNotificationDocAPI(param: FormData, encReq: any) {
    let ftype = 0;
    if (encReq) {
      try {
        const decryptedStr = CryptoHelper.decrypt(encReq);
        if (decryptedStr) {
          const payload = JSON.parse(decryptedStr);
          if (payload && payload.filepath) {
            const filename = payload.filepath.toLowerCase();
            const ext = filename.split('.').pop();

            if (ext) {
              if (ext === 'pdf') {
                ftype = 2;
              }
            }
          }
        }
      } catch (e) {
        console.error('Error determining ftype in UploadProfilePhotoAPI:', e);
      }
    }

    const headersConfig: any = {
      accept: '*/*',
      request: encReq || '',
    };
    if (ftype > 0) {
      headersConfig['ftype'] = String(ftype);
    }

    return this.http
      .post<any>('Images/UploadLFile', param, {
        headers: new HttpHeaders(headersConfig),
      })
      .pipe(catchError(this.handleError));
  }
}
