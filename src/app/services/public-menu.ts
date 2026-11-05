import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class PublicMenuService {
  constructor(private http: HttpClient) {}

  checkWebsiteAccess(): Observable<any> {
    return this.http.post('PublicMenu/Public_CheckWebsiteAccess', {});
  }

  getTicker(): Observable<any> {
    return this.http.post('PublicMenu/GetTicker', {});
  }
}
