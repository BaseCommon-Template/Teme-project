import { Component, inject, signal, computed, OnInit, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import Swal from 'sweetalert2';
import { TenderItem } from '../../pages/tenders/tenders.data';
import { TenderService } from '../../services/tender.service';
import { OfferingsService } from '../../services/offerings.service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-tender-management',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterLink],
  templateUrl: './tender-management.html',
  styleUrl: './tender-management.css',
})
export class TenderManagementComponent implements OnInit {
  @ViewChild('firstFormInput') firstFormInput?: ElementRef<HTMLInputElement>;
  readonly Math = Math;
  private readonly tenderService = inject(TenderService);
  private readonly offeringsService = inject(OfferingsService);

  // Dynamic tenders signal from the service
  readonly tenders = this.tenderService.tenders;

  // Filter & Search Signals
  readonly searchText = signal<string>('');
  readonly pageSize = signal<number>(10);
  readonly currentPage = signal<number>(1);
  readonly isLoading = signal<boolean>(false);

  // Modal State Signals
  readonly showModal = signal<boolean>(false);
  readonly isEditing = signal<boolean>(false);
  readonly editId = signal<string | null>(null);
  readonly selectedFileName = signal<string>('');
  selectedFileObject: File | null = null;

  // Form Fields State
  tenderId = '';
  title = '';
  publishDate = '';
  expiryDate = '';
  pdf = '';
  size = '1.00 MB';
  isNew = true;

  ngOnInit(): void {
    this.loadTenders();
  }

  /**
   * =========================================================================
   * [API CALL HOOK] LOAD TENDERS
   * Load tenders dynamically from API or service.
   * =========================================================================
   */
  loadTenders(): void {
    this.isLoading.set(true);

    // -----------------------------------------------------------------------
    // HERE I WILL CALL THE API:
    // When your backend API endpoint is ready, invoke the API here:
    //
    // this.tenderService.getTenders().subscribe({
    //   next: (data) => {
    //     console.log('Tenders fetched successfully from API:', data);
    //     this.isLoading.set(false);
    //   },
    //   error: (err) => {
    //     console.error('Error fetching tenders from API:', err);
    //     this.isLoading.set(false);
    //     Swal.fire('Error', 'Failed to load tenders from server', 'error');
    //   }
    // });
    // -----------------------------------------------------------------------

    this.tenderService.getTenders().subscribe({
      next: () => this.isLoading.set(false),
      error: () => this.isLoading.set(false),
    });
  }

  // Filtered tenders list
  readonly filteredTenders = computed(() => {
    const search = this.searchText().trim().toLowerCase();

    return this.tenders().filter((item) => {
      if (!search) return true;
      return (
        item.title.toLowerCase().includes(search) || item.tenderId.toLowerCase().includes(search)
      );
    });
  });

  // Total records count
  readonly totalRecords = computed(() => this.filteredTenders().length);

  // Total pages
  readonly totalPages = computed(() => {
    const total = Math.ceil(this.totalRecords() / this.pageSize());
    return total > 0 ? total : 1;
  });

  // Paginated records for table view
  readonly paginatedTenders = computed(() => {
    const page = Math.min(this.currentPage(), this.totalPages());
    const limit = this.pageSize();
    const start = (page - 1) * limit;
    return this.filteredTenders().slice(start, start + limit);
  });

  onSearchChange(val: string): void {
    this.searchText.set(val);
    this.currentPage.set(1);
  }

  onPageSizeChange(size: number): void {
    this.pageSize.set(Number(size));
    this.currentPage.set(1);
  }

  goToPage(p: number): void {
    if (p >= 1 && p <= this.totalPages()) {
      this.currentPage.set(p);
    }
  }

  // Open Modal for Add
  openAddModal(): void {
    this.isEditing.set(false);
    this.editId.set(null);
    this.resetForm();

    // Default dates
    const today = new Date();
    const d = String(today.getDate()).padStart(2, '0');
    const m = String(today.getMonth() + 1).padStart(2, '0');
    const y = today.getFullYear();
    this.publishDate = `${d}.${m}.${y}`;

    // Expiry date 30 days ahead
    const exp = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);
    const ed = String(exp.getDate()).padStart(2, '0');
    const em = String(exp.getMonth() + 1).padStart(2, '0');
    const ey = exp.getFullYear();
    this.expiryDate = `${ed}.${em}.${ey}`;

    this.showModal.set(true);
    setTimeout(() => {
      this.firstFormInput?.nativeElement?.focus();
    }, 100);
  }

  // Open Modal for Edit
  openEditModal(item: TenderItem): void {
    this.isEditing.set(true);
    this.editId.set(item.id);
    this.selectedFileObject = null;
    this.tenderId = item.tenderId;
    this.title = item.title;
    this.publishDate = item.publishDate;
    this.expiryDate = item.expiryDate;
    this.pdf = item.pdf;
    this.size = item.size;
    this.isNew = item.isNew ?? false;

    if (this.pdf) {
      const parts = this.pdf.split('/');
      this.selectedFileName.set(parts[parts.length - 1] || this.pdf);
    } else {
      this.selectedFileName.set('');
    }

    this.showModal.set(true);
    setTimeout(() => {
      this.firstFormInput?.nativeElement?.focus();
    }, 100);
  }

  closeModal(): void {
    this.showModal.set(false);
    this.resetForm();
  }

  resetForm(): void {
    this.tenderId = '';
    this.title = '';
    this.publishDate = '';
    this.expiryDate = '';
    this.pdf = '';
    this.selectedFileObject = null;
    this.selectedFileName.set('');
    this.size = '1.00 MB';
    this.isNew = true;
  }

  // File selection handler
  onFileSelected(event: any): void {
    const file = event.target.files?.[0];
    if (file) {
      this.selectedFileObject = file;
      const sizeMb = (file.size / (1024 * 1024)).toFixed(2);
      this.size = `${sizeMb} MB`;
      this.pdf = `assets/pdfs/${file.name}`;
      this.selectedFileName.set(file.name);

      // =====================================================================
      // HERE I WILL CALL THE API:
      // If uploading the document to backend file server:
      // const formData = new FormData();
      // formData.append('file', file);
      // this.http.post('/api/upload', formData).subscribe(res => ...);
      // =====================================================================
    }
  }

  onPdfPathChange(val: string): void {
    if (val && val.trim()) {
      const parts = val.trim().split('/');
      this.selectedFileName.set(parts[parts.length - 1] || val.trim());
    } else {
      this.selectedFileName.set('');
    }
  }

  removeFile(fileInput?: HTMLInputElement): void {
    this.selectedFileObject = null;
    this.selectedFileName.set('');
    this.pdf = '';
    this.size = '';
    if (fileInput) {
      fileInput.value = '';
    }
  }

  getPDFUrl(path?: string): string {
    const targetPath = (path || this.pdf || '').trim();
    if (this.selectedFileObject && !targetPath) {
      try {
        return URL.createObjectURL(this.selectedFileObject);
      } catch {
        // ignore
      }
    }
    return this.offeringsService.getPDFUrl(targetPath);
  }

  openPDF(filePath: string): void {
    if (this.selectedFileObject && !filePath) {
      try {
        const blobUrl = URL.createObjectURL(this.selectedFileObject);
        window.open(blobUrl, '_blank');
        return;
      } catch {
        // ignore
      }
    }
    if (!filePath) return;
    this.offeringsService.openPDF(filePath);
  }

  openViewFile(path?: string): void {
    const targetPath = (path || this.pdf || '').trim();
    if (this.selectedFileObject && !targetPath) {
      try {
        const blobUrl = URL.createObjectURL(this.selectedFileObject);
        window.open(blobUrl, '_blank');
        return;
      } catch {
        // ignore
      }
    }
    if (!targetPath) return;
    this.openPDF(targetPath);
  }

  // Save / Update Handler
  saveTender(): void {
    if (!this.tenderId.trim() || !this.title.trim()) {
      Swal.fire('Validation Error', 'Tender ID and Title are required!', 'warning');
      return;
    }

    const payload = {
      tenderId: this.tenderId.trim(),
      title: this.title.trim(),
      publishDate: this.publishDate.trim() || '01.02.2026',
      expiryDate: this.expiryDate.trim() || '01.03.2026',
      pdf: this.pdf.trim() || 'assets/pdfs/tender_document.pdf',
      size: this.size.trim() || '1.00 MB',
      isNew: this.isNew,
    };

    if (this.isEditing() && this.editId()) {
      // =====================================================================
      // [API CALL HOOK] UPDATE TENDER
      // =====================================================================
      // HERE I WILL CALL THE API:
      // this.tenderService.updateTender(this.editId()!, payload).subscribe(...)
      // =====================================================================
      this.tenderService.updateTender(this.editId()!, payload).subscribe({
        next: () => {
          Swal.fire({
            icon: 'success',
            title: 'Tender Updated',
            text: 'Tender details updated successfully!',
            timer: 1800,
            showConfirmButton: false,
          });
          this.closeModal();
        },
      });
    } else {
      // =====================================================================
      // [API CALL HOOK] CREATE NEW TENDER
      // =====================================================================
      // HERE I WILL CALL THE API:
      // this.tenderService.addTender(payload).subscribe(...)
      // =====================================================================
      this.tenderService.addTender(payload).subscribe({
        next: () => {
          Swal.fire({
            icon: 'success',
            title: 'Tender Created',
            text: 'New tender has been created dynamically!',
            timer: 1800,
            showConfirmButton: false,
          });
          this.closeModal();
        },
      });
    }
  }

  // Delete Handler
  deleteTender(item: TenderItem): void {
    Swal.fire({
      title: 'Delete Tender?',
      text: `Are you sure you want to remove "${item.tenderId}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, Delete',
      cancelButtonText: 'Cancel',
    }).then((result) => {
      if (result.isConfirmed) {
        // ===================================================================
        // [API CALL HOOK] DELETE TENDER
        // ===================================================================
        // HERE I WILL CALL THE API:
        // this.tenderService.deleteTender(item.id).subscribe(...)
        // ===================================================================
        this.tenderService.deleteTender(item.id).subscribe({
          next: () => {
            Swal.fire('Deleted!', 'The tender has been deleted.', 'success');
          },
        });
      }
    });
  }

  // Quick reset to seed data
  resetDefaults(): void {
    Swal.fire({
      title: 'Reset to Sample Data?',
      text: 'This will restore the authentic initial tenders dataset.',
      icon: 'info',
      showCancelButton: true,
      confirmButtonText: 'Yes, Reset',
    }).then((res) => {
      if (res.isConfirmed) {
        this.tenderService.resetToDefaults();
        Swal.fire('Reset!', 'Dataset reset to defaults.', 'success');
      }
    });
  }
}
