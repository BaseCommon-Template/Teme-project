import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class DashboardService {
  constructor(private http: HttpClient) {}

  // Get Dashboard Data
  getDashboardData(param: any = {}) {
    return this.http.post('Dashboard/DashboardCount', param);
  }

  // Hit Count Listing
  getWebsiteHitListing(param: any = {}) {
    return this.http.post('PublicMenu/Public_GetWebsiteHitListing', param);
  }

  // Department Session Listing
  getDepartmentSessionListing(param: any = {}) {
    return this.http.post('PublicMenu/GetDepartmentSessionListing', param);
  }

  getWebsiteHitCount(param: any = {}) {
    return this.http.post('PublicMenu/Public_GetWebsiteHitCount', param);
  }
}
