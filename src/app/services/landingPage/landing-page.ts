import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { MenuService } from '../../core/services/menu';

export const PUBLIC_MENUS_KEY = 'public_menus';

@Injectable({ providedIn: 'root' })
export class LandingPage {
  private readonly http = inject(HttpClient);
  private readonly menuService = inject(MenuService);

  getAllMenusPublic(param: any) {
    return this.http.post('PublicMenu/Public_GetMenus', param);
  }

  /**
   * Loads public menus only once and stores them in sessionStorage.
   * If already stored in session, loads from session without making any API call.
   */
  loadPublicMenusOnce(): void {
    this.menuService.loadPublicMenus();
  }

  /**
   * Clear public menus from sessionStorage (e.g. after login)
   */
  clearPublicMenus(): void {
    if (typeof window !== 'undefined') {
      try {
        sessionStorage.removeItem(PUBLIC_MENUS_KEY);
      } catch (e) {}
    }
  }
}
