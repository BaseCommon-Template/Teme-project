import { Component, inject, signal, computed, OnInit, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import Swal from 'sweetalert2';
import { VacancyItem } from '../../pages/vacancies/vacancies.data';
import { VacancyService } from '../../services/vacancy.service';
import { OfferingsService } from '../../services/offerings.service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-vacancy-management',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterLink],
  templateUrl: './vacancy-management.html',
  styleUrl: './vacancy-management.css',
})
export class VacancyManagementComponent implements OnInit {
  @ViewChild('firstFormInput') firstFormInput?: ElementRef<HTMLInputElement>;
  readonly Math = Math;
  private readonly vacancyService = inject(VacancyService);
  private readonly offeringsService = inject(OfferingsService);

  // Dynamic vacancies signal from the service
  readonly vacancies = this.vacancyService.vacancies;

  // Filter & Search Signals
  readonly searchText = signal<string>('');
  readonly selectedCategory = signal<string>('All');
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
  title = '';
  desc = '';
  date = '';
  category = 'Deputation';
  pdf = '';
  size = '1.20 MB';
  isNew = true;

  // Category options
  readonly categories = [
    'All',
    'Deputation',
    'Personal Talk',
    'Direct Recruitment',
    'Contractual',
    'Consultant',
    'General',
  ];

  ngOnInit(): void {
    this.loadVacancies();
  }

  /**
   * =========================================================================
   * [API CALL HOOK] LOAD VACANCIES
   * Load vacancies dynamically from API or service.
   * =========================================================================
   */
  loadVacancies(): void {
    this.isLoading.set(true);

    // -----------------------------------------------------------------------
    // HERE I WILL CALL THE API:
    // When your backend API endpoint is ready, invoke the API here:
    //
    // this.vacancyService.getVacancies().subscribe({
    //   next: (data) => {
    //     console.log('Vacancies fetched successfully from API:', data);
    //     this.isLoading.set(false);
    //   },
    //   error: (err) => {
    //     console.error('Error fetching vacancies from API:', err);
    //     this.isLoading.set(false);
    //     Swal.fire('Error', 'Failed to load vacancies from server', 'error');
    //   }
    // });
    // -----------------------------------------------------------------------

    this.vacancyService.getVacancies().subscribe({
      next: () => this.isLoading.set(false),
      error: () => this.isLoading.set(false),
    });
  }

  // Filtered vacancies list
  readonly filteredVacancies = computed(() => {
    const search = this.searchText().trim().toLowerCase();
    const cat = this.selectedCategory();

    return this.vacancies().filter((item) => {
      const matchSearch =
        !search ||
        item.title.toLowerCase().includes(search) ||
        item.desc.toLowerCase().includes(search) ||
        (item.category && item.category.toLowerCase().includes(search));

      const matchCat = cat === 'All' || item.category === cat;

      return matchSearch && matchCat;
    });
  });

  // Total records count
  readonly totalRecords = computed(() => this.filteredVacancies().length);

  // Total pages
  readonly totalPages = computed(() => {
    const total = Math.ceil(this.totalRecords() / this.pageSize());
    return total > 0 ? total : 1;
  });

  // Paginated records for table view
  readonly paginatedVacancies = computed(() => {
    const page = Math.min(this.currentPage(), this.totalPages());
    const limit = this.pageSize();
    const start = (page - 1) * limit;
    return this.filteredVacancies().slice(start, start + limit);
  });

  onSearchChange(val: string): void {
    this.searchText.set(val);
    this.currentPage.set(1);
  }

  onCategoryChange(cat: string): void {
    this.selectedCategory.set(cat);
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

    // Set today's date in DD.MM.YYYY format
    const today = new Date();
    const d = String(today.getDate()).padStart(2, '0');
    const m = String(today.getMonth() + 1).padStart(2, '0');
    const y = today.getFullYear();
    this.date = `${d}.${m}.${y}`;

    this.showModal.set(true);
    setTimeout(() => {
      this.firstFormInput?.nativeElement?.focus();
    }, 100);
  }

  // Open Modal for Edit
  openEditModal(item: VacancyItem): void {
    this.isEditing.set(true);
    this.editId.set(item.id);
    this.selectedFileObject = null;
    this.title = item.title;
    this.desc = item.desc;
    this.date = item.date;
    this.category = item.category || 'Deputation';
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
    this.title = '';
    this.desc = '';
    this.date = '';
    this.category = 'Deputation';
    this.pdf = '';
    this.selectedFileObject = null;
    this.selectedFileName.set('');
    this.size = '1.20 MB';
    this.isNew = true;
  }

  // File selection handler
  onFileSelected(event: any): void {
    const file = event.target.files?.[0];
    if (file) {
      this.selectedFileObject = file;
      // Calculate file size in MB or KB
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
  saveVacancy(): void {
    if (!this.title.trim() || !this.desc.trim()) {
      Swal.fire('Validation Error', 'Title and Description are required!', 'warning');
      return;
    }

    const payload = {
      title: this.title.trim(),
      desc: this.desc.trim(),
      date: this.date.trim() || '15.01.2026',
      category: this.category,
      pdf: this.pdf.trim() || 'assets/pdfs/vacancy_document.pdf',
      size: this.size.trim() || '1.50 MB',
      isNew: this.isNew,
    };

    if (this.isEditing() && this.editId()) {
      // =====================================================================
      // [API CALL HOOK] UPDATE VACANCY
      // =====================================================================
      // HERE I WILL CALL THE API:
      // this.vacancyService.updateVacancy(this.editId()!, payload).subscribe(...)
      // =====================================================================
      this.vacancyService.updateVacancy(this.editId()!, payload).subscribe({
        next: () => {
          Swal.fire({
            icon: 'success',
            title: 'Vacancy Updated',
            text: 'Vacancy record has been updated successfully!',
            timer: 1800,
            showConfirmButton: false,
          });
          this.closeModal();
        },
      });
    } else {
      // =====================================================================
      // [API CALL HOOK] CREATE NEW VACANCY
      // =====================================================================
      // HERE I WILL CALL THE API:
      // this.vacancyService.addVacancy(payload).subscribe(...)
      // =====================================================================
      this.vacancyService.addVacancy(payload).subscribe({
        next: () => {
          Swal.fire({
            icon: 'success',
            title: 'Vacancy Created',
            text: 'New vacancy has been posted dynamically!',
            timer: 1800,
            showConfirmButton: false,
          });
          this.closeModal();
        },
      });
    }
  }

  // Delete Handler
  deleteVacancy(item: VacancyItem): void {
    Swal.fire({
      title: 'Delete Vacancy?',
      text: `Are you sure you want to remove "${item.title}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, Delete',
      cancelButtonText: 'Cancel',
    }).then((result) => {
      if (result.isConfirmed) {
        // ===================================================================
        // [API CALL HOOK] DELETE VACANCY
        // ===================================================================
        // HERE I WILL CALL THE API:
        // this.vacancyService.deleteVacancy(item.id).subscribe(...)
        // ===================================================================
        this.vacancyService.deleteVacancy(item.id).subscribe({
          next: () => {
            Swal.fire('Deleted!', 'The vacancy has been deleted.', 'success');
          },
        });
      }
    });
  }

  // Quick reset to seed data
  resetDefaults(): void {
    Swal.fire({
      title: 'Reset to Sample Data?',
      text: 'This will restore the authentic initial dataset.',
      icon: 'info',
      showCancelButton: true,
      confirmButtonText: 'Yes, Reset',
    }).then((res) => {
      if (res.isConfirmed) {
        this.vacancyService.resetToDefaults();
        Swal.fire('Reset!', 'Dataset reset to defaults.', 'success');
      }
    });
  }
}
