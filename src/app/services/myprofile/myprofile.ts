import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { CryptoHelper } from '../../helpers/crypto-helper';

@Injectable({
  providedIn: 'root',
})
export class MyProfileService {
  constructor(private http: HttpClient) {}

  updateWebsiteStatus(param: any) {
    let body: any;
    if (typeof param === 'string') {
      body = param;
    } else {
      const encrypted = CryptoHelper.encrypt(JSON.stringify(param));
      body = JSON.stringify(encrypted);
    }
    return this.http.post('Users/UpdateWebsiteStatus', body);
  }
}

export { MyProfileService as Myprofile };
export { MyProfileService as MyprofileService };
