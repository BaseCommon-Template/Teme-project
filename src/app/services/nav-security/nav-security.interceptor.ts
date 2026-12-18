import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { CryptoHelper } from '../../helpers/crypto-helper';
import { NavSecurityService } from './nav-security.service';

export const navSecurityInterceptor: HttpInterceptorFn = (req, next) => {
  const navSecurity = inject(NavSecurityService);

  if (req.url === navSecurity.checkPageAccessUrl) {
    return next(req);
  }

  const controllerName = navSecurity.getActiveControllerName();
  if (!controllerName) {
    return next(req);
  }

  const roleId = navSecurity.getRoleId();
  const plainRoleId = roleId ? CryptoHelper.decrypt(String(roleId)) || String(roleId) : '';
  const encryptedRoleId = plainRoleId ? CryptoHelper.encrypt(plainRoleId) : '';
  const encryptedControllerName = CryptoHelper.encrypt(controllerName);

  const cloned = req.clone({
    setHeaders: {
      'role-id': encryptedRoleId,
      'controller-name': encryptedControllerName,
    },
  });

  return next(cloned);
};
