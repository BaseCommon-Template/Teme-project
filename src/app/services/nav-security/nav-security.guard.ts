import { inject } from '@angular/core';
import { CanActivateFn, CanMatchFn, Router, UrlSegment } from '@angular/router';
import { of, tap } from 'rxjs';
import { NavSecurityService } from './nav-security.service';

const verifiedNavigations = new WeakSet<object>();

function verifyRouteAccess(targetUrl: string) {
  const router = inject(Router);
  const navSecurity = inject(NavSecurityService);

  const nav = router.getCurrentNavigation();

  if (nav && verifiedNavigations.has(nav)) {
    return of(true);
  }

  // Block direct URL paste / F5 refresh (nav.id === 1) and browser back/forward (popstate).
  // All internal app navigations (navbar, routerLink, router.navigate) have trigger === 'imperative' && nav.id > 1.
  if (!nav || nav.trigger !== 'imperative' || nav.id === 1) {
    navSecurity.clearSessionData();
    void router.navigateByUrl('/unauthrize');
    return of(false);
  }

  // Always call POST Navigation/CheckPageAccess for internal button/menu clicks
  return navSecurity.checkPageAccess(targetUrl).pipe(
    tap((allowed) => {
      if (allowed && nav) {
        verifiedNavigations.add(nav);
      }
    }),
  );
}

export const navSecurityGuard: CanActivateFn = (_route, state) => {
  return verifyRouteAccess(state.url);
};

export const navSecurityMatchGuard: CanMatchFn = (
  _route,
  segments: UrlSegment[],
) => {
  const url = '/' + segments.map((s) => s.path).join('/');
  return verifyRouteAccess(url);
};
