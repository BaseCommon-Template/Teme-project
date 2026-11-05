import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-offerings-management',
  standalone: true,
  template: `<div style="padding: 24px; text-align: center;">Redirecting to Offerings Master...</div>`,
})
export class OfferingsManagementComponent implements OnInit {
  private readonly router = inject(Router);

  ngOnInit(): void {
    this.router.navigate(['/masters/offerings']);
  }
}
