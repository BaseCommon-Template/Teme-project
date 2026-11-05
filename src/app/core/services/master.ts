import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { throwError } from 'rxjs';

function toArray(data: any): any[] {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.nationalities)) return data.nationalities;
  if (Array.isArray(data?.religions)) return data.religions;
  if (Array.isArray(data?.categories)) return data.categories;
  if (Array.isArray(data?.posts)) return data.posts;
  if (Array.isArray(data?.states)) return data.states;
  if (Array.isArray(data?.districts)) return data.districts;
  if (Array.isArray(data?.policeStations)) return data.policeStations;
  if (Array.isArray(data?.result)) return data.result;
  return [];
}

@Injectable({
  providedIn: 'root',
})
export class MasterService {
  private readonly http = inject(HttpClient);

  handleError(error: HttpErrorResponse) {
    const errorMsg = error?.error?.message || error?.message || 'An unknown error occurred';
    return throwError(() => errorMsg);
  }
}
