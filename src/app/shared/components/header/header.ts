import {
  Component,
  OnInit,
  OnDestroy,
  ElementRef,
  inject,
  signal,
  HostListener,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, NavigationEnd } from '@angular/router';
import { filter, Subscription } from 'rxjs';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class HeaderComponent implements OnInit, OnDestroy {
  private readonly router = inject(Router);
  private readonly eRef = inject(ElementRef);
  private bhashiniInterval: any;
  private routerSubscription!: Subscription;

  ngOnInit(): void {
    this.initBhashiniWidget();

    this.routerSubscription = this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe(() => {
        setTimeout(() => {
          this.initBhashiniWidget();
        }, 100);
      });
  }

  initBhashiniWidget(): void {
    if (this.bhashiniInterval) {
      clearInterval(this.bhashiniInterval);
    }

    const attachWidget = () => {
      if (typeof document === 'undefined') return;
      const win = window as any;
      const bhashiniWidget =
        document.getElementById('bhashini-translation') || win['__bhashiniWidgetNode'];

      const placeholder =
        this.eRef?.nativeElement?.querySelector('#bhashini-placeholder') ||
        document.getElementById('bhashini-placeholder');

      if (bhashiniWidget && placeholder) {
        win['__bhashiniWidgetNode'] = bhashiniWidget;

        if (bhashiniWidget.parentElement !== placeholder) {
          placeholder.appendChild(bhashiniWidget);
        }

        bhashiniWidget.style.setProperty('display', 'inline-flex', 'important');
        bhashiniWidget.style.setProperty('visibility', 'visible', 'important');
        bhashiniWidget.style.setProperty('opacity', '1', 'important');
        bhashiniWidget.style.setProperty('position', 'relative', 'important');
        bhashiniWidget.style.setProperty('z-index', '99999', 'important');

        const staticBtn = placeholder.querySelector('.static-lang-btn') as HTMLElement;
        if (staticBtn) {
          staticBtn.style.display = 'none';
        }

        const triggerBtn = (bhashiniWidget.querySelector('button, [role="button"]') ||
          bhashiniWidget.firstElementChild) as HTMLElement;
        if (triggerBtn && !triggerBtn.querySelector('.bhashini-custom-icon')) {
          triggerBtn.childNodes.forEach((node: any) => {
            if (node.nodeType === Node.TEXT_NODE) {
              node.textContent = '';
            } else if (node.nodeType === Node.ELEMENT_NODE && node.tagName !== 'IMG') {
              (node as HTMLElement).style.display = 'none';
            }
          });

          const img = document.createElement('img');
          img.src = 'language-icon.svg';
          img.alt = 'Language Options';
          img.className = 'h-7 w-7 bhashini-custom-icon cursor-pointer object-contain';
          triggerBtn.prepend(img);
        }
      }
    };

    attachWidget();

    this.bhashiniInterval = setInterval(() => {
      attachWidget();
    }, 250);
  }

  openBhashini(): void {
    if (typeof document === 'undefined') return;
    const win = window as any;
    const bhashiniWidget =
      document.getElementById('bhashini-translation') || win['__bhashiniWidgetNode'];
    if (bhashiniWidget) {
      const clickable =
        (bhashiniWidget.querySelector('button, [role="button"], a') as HTMLElement) ||
        bhashiniWidget;
      clickable?.click();
    }
  }

  skipToContent(): void {
    if (typeof document !== 'undefined') {
      const main = document.getElementById('maincontent') || document.querySelector('main');
      main?.scrollIntoView({ behavior: 'smooth' });
    }
  }

  ngOnDestroy(): void {
    if (this.bhashiniInterval) {
      clearInterval(this.bhashiniInterval);
    }
    if (typeof document !== 'undefined') {
      const win = window as any;
      const bhashiniWidget =
        document.getElementById('bhashini-translation') || win['__bhashiniWidgetNode'];

      if (bhashiniWidget) {
        win['__bhashiniWidgetNode'] = bhashiniWidget;
        if (this.eRef?.nativeElement?.contains(bhashiniWidget)) {
          document.body.appendChild(bhashiniWidget);
        }
      }
    }
    if (this.routerSubscription) {
      this.routerSubscription.unsubscribe();
    }
  }
  // Accessibility drawer visibility
  readonly isAccessibilityOpen = signal(false);

  // Feature states
  readonly isDarkContrast = signal(false);
  readonly isInvert = signal(false);
  readonly isSaturation = signal(false);
  readonly fontScale = signal(0); // -2 to 3
  readonly isHighlightLinks = signal(false);
  readonly isHideImages = signal(false);
  readonly isDefaultCursor = signal(false);

  toggleAccessibility(): void {
    this.isAccessibilityOpen.update((open) => !open);
  }

  closeAccessibility(): void {
    this.isAccessibilityOpen.set(false);
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.isAccessibilityOpen()) {
      this.closeAccessibility();
    }
  }

  toggleDarkContrast(): void {
    this.isDarkContrast.update((v) => !v);
    document.body.classList.toggle('dark-contrast-mode', this.isDarkContrast());
  }

  toggleInvert(): void {
    this.isInvert.update((v) => !v);
    document.body.classList.toggle('invert-mode', this.isInvert());
  }

  toggleSaturation(): void {
    this.isSaturation.update((v) => !v);
    document.body.classList.toggle('saturation-mode', this.isSaturation());
  }

  increaseTextSize(): void {
    const current = this.fontScale();
    if (current < 3) {
      this.fontScale.set(current + 1);
      this.applyFontScale();
    }
  }

  decreaseTextSize(): void {
    const current = this.fontScale();
    if (current > -2) {
      this.fontScale.set(current - 1);
      this.applyFontScale();
    }
  }

  private applyFontScale(): void {
    const scale = this.fontScale();
    const html = document.documentElement;
    html.classList.remove(
      'font-scale-neg-2',
      'font-scale-neg-1',
      'font-scale-pos-1',
      'font-scale-pos-2',
      'font-scale-pos-3',
    );
    if (scale === 1) html.classList.add('font-scale-pos-1');
    else if (scale === 2) html.classList.add('font-scale-pos-2');
    else if (scale === 3) html.classList.add('font-scale-pos-3');
    else if (scale === -1) html.classList.add('font-scale-neg-1');
    else if (scale === -2) html.classList.add('font-scale-neg-2');
  }

  toggleHighlightLinks(): void {
    this.isHighlightLinks.update((v) => !v);
    document.body.classList.toggle('highlight-links-mode', this.isHighlightLinks());
  }

  toggleHideImages(): void {
    this.isHideImages.update((v) => !v);
    document.body.classList.toggle('hide-images-mode', this.isHideImages());
  }

  toggleDefaultCursor(): void {
    this.isDefaultCursor.update((v) => !v);
    document.body.classList.toggle('big-cursor-mode', this.isDefaultCursor());
  }

  resetAccessibility(): void {
    this.isDarkContrast.set(false);
    this.isInvert.set(false);
    this.isSaturation.set(false);
    this.fontScale.set(0);
    this.isHighlightLinks.set(false);
    this.isHideImages.set(false);
    this.isDefaultCursor.set(false);

    document.body.classList.remove(
      'dark-contrast-mode',
      'invert-mode',
      'saturation-mode',
      'highlight-links-mode',
      'hide-images-mode',
      'big-cursor-mode',
    );

    document.documentElement.classList.remove(
      'font-scale-neg-2',
      'font-scale-neg-1',
      'font-scale-pos-1',
      'font-scale-pos-2',
      'font-scale-pos-3',
    );
  }
}
