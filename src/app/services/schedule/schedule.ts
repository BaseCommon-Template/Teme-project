import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, throwError } from 'rxjs';

export interface ScheduleItem {
  Id?: string;
  id?: string;
  OpeningDate?: string | null;
  openingDate?: string | null;
  ClosingDate?: string | null;
  closingDate?: string | null;
  CreatedBy?: number | null;
  createdBy?: number | null;
  IsArmy?: boolean | null;
  isArmy?: boolean | null;
  IsNavy?: boolean | null;
  isNavy?: boolean | null;
  IsAirForce?: boolean | null;
  isAirForce?: boolean | null;
  CreatedAt?: string;
  createdAt?: string;
  UpdatedAt?: string;
  updatedAt?: string;
  Round?: number | string | null;
  round?: number | string | null;
  Active?: boolean | null;
  active?: boolean | null;
  IsActive?: boolean | null;
  isActive?: boolean | null;
  ScheduleAutoId?: number | null;
  scheduleAutoId?: number | null;
  schedule_autoid?: number | null;
  ProfileEditOpeningDate?: string | null;
  profileEditOpeningDate?: string | null;
  profileedit_opening_date?: string | null;
  ProfileEditClosingDate?: string | null;
  profileEditClosingDate?: string | null;
  profileedit_closing_date?: string | null;
  OpenPartB?: boolean | null;
  openPartB?: boolean | null;
  open_part_b?: boolean | null;
  OpenPartC?: boolean | null;
  openPartC?: boolean | null;
  open_part_c?: boolean | null;
  [key: string]: any;
}

export interface ActiveScheduleResponse {
  Schedule?: ScheduleItem | null;
  schedule?: ScheduleItem | null;
  data?: any;
  statusCode?: number;
  message?: string;
  isSuccess?: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class ScheduleService {
  private readonly http = inject(HttpClient);

  private handleError(error: HttpErrorResponse) {
    return throwError(() => error);
  }

  /**
   * Fetch Active Schedule from endpoint: Schedule/GetActiveSchedule
   */
  getActiveSchedule(param: any = {}): Observable<any> {
    return this.http.post<any>('Schedule/GetActiveSchedule', param).pipe(
      catchError((err: HttpErrorResponse) => {
        return this.handleError(err);
      }),
    );
  }

  getScheuleList(param: any = {}): Observable<any> {
    return this.http.post<any>('Schedule/GetScheuleList', param).pipe(
      catchError((err: HttpErrorResponse) => {
        return this.handleError(err);
      }),
    );
  }

  updateAndCreateSchedule(param: any = {}): Observable<any> {
    return this.http.post<any>('Schedule/CreateSchedules', param).pipe(
      catchError((err: HttpErrorResponse) => {
        return this.handleError(err);
      }),
    );
  }
}
