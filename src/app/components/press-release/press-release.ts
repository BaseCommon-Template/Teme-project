import {
  Component,
  OnInit,
  ChangeDetectorRef,
  inject,
  signal,
  computed,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AgGridAngular } from 'ag-grid-angular';
import {
  ColDef,
  GridApi,
  GridReadyEvent,
  ModuleRegistry,
  AllCommunityModule,
  ICellRendererParams,
  CellClickedEvent,
} from 'ag-grid-community';
import Swal from 'sweetalert2';
import {
  PressReleaseService,
  PressReleaseItem,
} from '../../services/press-release';
import { AuthService } from '../../services/auth';
import { CryptoHelper } from '../../helpers/crypto-helper';

ModuleRegistry.registerModules([AllCommunityModule]);

@Component({
  selector: 'app-press-release',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterLink, AgGridAngular],
  templateUrl: './press-release.html',
  styleUrl: './press-release.css',
})
export class PressReleaseComponent implements OnInit {
  private readonly pressReleaseService = inject(PressReleaseService);
  private readonly authService = inject(AuthService);
  private readonly cdr = inject(ChangeDetectorRef);

  readonly Math = Math;

  private gridApi?: GridApi;

  // Grid Defaults
  rowHeight = 44;
  headerHeight = 32;
  defaultColDef: ColDef = {
    sortable: true,
    filter: true,
    resizable: true,
    minWidth: 80,
    flex: 1,
  };

  // State Signals
  readonly pressReleases = signal<PressReleaseItem[]>([]);
  readonly categories = signal<Array<{ category_id: number; category_name: string }>>([
    { category_id: 1, category_name: 'Press Release' },
    { category_id: 2, category_name: 'Notice' },
    { category_id: 3, category_name: 'Tender' },
    { category_id: 4, category_name: 'Circular' },
    { category_id: 5, category_name: 'Order' },
    { category_id: 6, category_name: 'Notification' },
  ]);

  readonly searchText = signal<string>('');
  readonly selectedCategoryFilter = signal<string>('All');
  readonly selectedStatusFilter = signal<string>('All');
  readonly pageSize = signal<number>(10);
  readonly currentPage = signal<number>(1);
  readonly totalRecords = signal<number>(0);
  readonly isLoading = signal<boolean>(false);

  // Modal State
  readonly showModal = signal<boolean>(false);
  readonly isEditing = signal<boolean>(false);
  readonly isSaving = signal<boolean>(false);
  readonly isUploading = signal<boolean>(false);

  readonly submitButtonText = computed(() => {
    if (this.isSaving()) return 'Saving...';
    return this.isEditing() ? 'Update Press Release' : 'Add Press Release';
  });

  // Form Fields
  pr_autoid = 0;
  pr_id = '';
  pr_category_id = 3;
  pr_category_name = 'Tender';
  pr_title = '';
  pr_description = '';
  pr_publish_date = '';
  pr_expiry_date = '';
  pr_link_type = 'file'; // 'file' | 'external' | 'internal'
  pr_link_path = '';
  pr_isactive = true;

  formatDate(raw: any): string {
    if (!raw) return '-';
    try {
      const d = new Date(raw);
      if (isNaN(d.getTime())) return String(raw);
      const day = String(d.getDate()).padStart(2, '0');
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const year = d.getFullYear();
      return `${day}/${month}/${year}`;
    } catch {
      return String(raw);
    }
  }

  // Grid Column Definitions
  readonly colDefs: ColDef<PressReleaseItem>[] = [
    {
      headerName: 'SR. NO.',
      width: 75,
      maxWidth: 85,
      flex: 0,
      valueGetter: (params) => {
        const index = params.node?.rowIndex ?? 0;
        return (this.currentPage() - 1) * this.pageSize() + index + 1;
      },
      cellStyle: { display: 'flex', alignItems: 'center', justifyContent: 'center' },
    },
    {
      headerName: 'REF / ID',
      field: 'pressrelease_id',
      width: 140,
      flex: 0,
      cellRenderer: (params: ICellRendererParams<PressReleaseItem>) => {
        return `<span style="font-weight:600; color:#0369a1; font-size:12px;">${params.value || '-'}</span>`;
      },
    },
    {
      headerName: 'CATEGORY',
      field: 'pressrelease_category_name',
      width: 130,
      flex: 0,
      cellRenderer: (params: ICellRendererParams<PressReleaseItem>) => {
        return `<span style="background:#f1f5f9; color:#334155; padding:3px 8px; border-radius:4px; font-size:11px; font-weight:600;">${params.value || 'General'}</span>`;
      },
    },
    {
      headerName: 'TITLE',
      field: 'pressrelease_title',
      minWidth: 220,
      flex: 2,
      cellRenderer: (params: ICellRendererParams<PressReleaseItem>) => {
        return `<span style="font-weight:600; color:#1e293b;" title="${params.value}">${params.value || '-'}</span>`;
      },
    },
    {
      headerName: 'PUBLISH DATE',
      field: 'publish_date',
      width: 120,
      flex: 0,
      cellRenderer: (params: ICellRendererParams<PressReleaseItem>) => {
        return `<span style="font-size:12px; color:#475569;">${this.formatDate(params.value)}</span>`;
      },
    },
    {
      headerName: 'EXPIRY DATE',
      field: 'expiry_date',
      width: 120,
      flex: 0,
      cellRenderer: (params: ICellRendererParams<PressReleaseItem>) => {
        return `<span style="font-size:12px; color:#475569;">${params.value ? this.formatDate(params.value) : 'Never'}</span>`;
      },
    },
    {
      headerName: 'DOCUMENT',
      field: 'link_path',
      width: 120,
      flex: 0,
      cellRenderer: (params: ICellRendererParams<PressReleaseItem>) => {
        const path = params.value;
        if (!path) return '<span style="color:#94a3b8; font-size:11px;">No File</span>';
        return `
          <button type="button" data-action="view-doc" style="background:#fef3c7; color:#b45309; border:none; padding:3px 8px; border-radius:4px; font-size:11px; font-weight:700; cursor:pointer;">
            📄 View PDF
          </button>
        `;
      },
    },
    {
      headerName: 'STATUS',
      field: 'isactive',
      width: 110,
      flex: 0,
      cellRenderer: (params: ICellRendererParams<PressReleaseItem>) => {
        const isActive = Boolean(params.value);
        const bg = isActive ? '#dcfce7' : '#fee2e2';
        const color = isActive ? '#15803d' : '#b91c1c';
        const label = isActive ? 'Active' : 'Inactive';
        return `
          <span style="background:${bg}; color:${color}; padding:3px 10px; border-radius:12px; font-size:11px; font-weight:700; cursor:pointer;" data-action="toggle-status" title="Click to toggle status">
            ${label}
          </span>
        `;
      },
    },
    {
      headerName: 'ACTIONS',
      width: 120,
      maxWidth: 140,
      flex: 0,
      sortable: false,
      filter: false,
      cellRenderer: () => {
        return `
          <div style="display:flex; align-items:center; gap:8px; height:100%;">
            <button type="button" data-action="edit" title="Edit Press Release" style="background:#f1f5f9; border:1px solid #cbd5e1; border-radius:4px; padding:3px 8px; cursor:pointer; font-size:12px;">
              ✏️
            </button>
            <button type="button" data-action="delete" title="Toggle Active / Inactive" style="background:#fee2e2; border:1px solid #fca5a5; border-radius:4px; padding:3px 8px; cursor:pointer; font-size:12px;">
              🗑️
            </button>
          </div>
        `;
      },
    },
  ];

  // Filtered Computed List for quick search/filtering
  readonly filteredPressReleases = computed(() => {
    let list = this.pressReleases();
    const query = this.searchText().toLowerCase().trim();
    const cat = this.selectedCategoryFilter();
    const status = this.selectedStatusFilter();

    if (query) {
      list = list.filter(
        (item) =>
          item.pressrelease_title?.toLowerCase().includes(query) ||
          item.pressrelease_id?.toLowerCase().includes(query) ||
          item.pressrelease_description?.toLowerCase().includes(query),
      );
    }
    if (cat !== 'All') {
      list = list.filter((item) => item.pressrelease_category_name === cat);
    }
    if (status !== 'All') {
      const active = status === 'Active';
      list = list.filter((item) => Boolean(item.isactive) === active);
    }
    return list;
  });

  ngOnInit(): void {
    this.loadCategories();
    this.loadPressReleases();
  }

  loadCategories(): void {
    this.pressReleaseService.getDocumentCategories().subscribe({
      next: (cats) => {
        if (Array.isArray(cats) && cats.length > 0) {
          const mapped = cats.map((c: any) => ({
            category_id: Number(c.document_category_id ?? c.category_id ?? 0),
            category_name: String(c.document_category_name ?? c.category_name ?? '').trim(),
          }));
          this.categories.set(mapped);
        }
      },
      error: (err) => {
        console.warn('Could not load categories from backend:', err);
      },
    });
  }

  loadPressReleases(): void {
    this.isLoading.set(true);
    this.pressReleaseService
      .getPressReleaseList(this.currentPage(), this.pageSize())
      .subscribe({
        next: (res) => {
          this.isLoading.set(false);
          const records = res?.records || [];
          this.pressReleases.set(records);
          this.totalRecords.set(res?.totalRecords || records.length);
          this.cdr.detectChanges();
        },
        error: (err) => {
          this.isLoading.set(false);
          console.error('[PressReleaseComponent] Error loading list:', err);
          this.cdr.detectChanges();
        },
      });
  }

  onGridReady(params: GridReadyEvent): void {
    this.gridApi = params.api;
    params.api.sizeColumnsToFit();
  }

  onCellClicked(event: CellClickedEvent<PressReleaseItem>): void {
    const action = (event.event?.target as HTMLElement)?.getAttribute('data-action');
    if (!action || !event.data) return;

    if (action === 'edit') {
      this.openEditModal(event.data);
    } else if (action === 'delete' || action === 'toggle-status') {
      this.toggleStatus(event.data);
    } else if (action === 'view-doc') {
      this.pressReleaseService.openPDF(event.data.link_path);
    }
  }

  openAddModal(): void {
    this.pr_autoid = 0;
    this.pr_id = `PR/${new Date().getFullYear()}/${Math.floor(1000 + Math.random() * 9000)}`;
    this.pr_category_id = this.categories()[0]?.category_id ?? 3;
    this.pr_category_name = this.categories()[0]?.category_name ?? 'Tender';
    this.pr_title = '';
    this.pr_description = '';
    this.pr_publish_date = new Date().toISOString().split('T')[0];
    this.pr_expiry_date = '';
    this.pr_link_type = 'file';
    this.pr_link_path = '';
    this.pr_isactive = true;

    this.isEditing.set(false);
    this.showModal.set(true);
  }

  openEditModal(item: PressReleaseItem): void {
    const autoid = item.pressrelease_autoid;
    this.isLoading.set(true);

    this.pressReleaseService.getPressReleaseByAutoId(autoid).subscribe({
      next: (fullItem) => {
        this.isLoading.set(false);
        const data = fullItem || item;
        this.populateForm(data);
        this.isEditing.set(true);
        this.showModal.set(true);
        this.cdr.detectChanges();
      },
      error: () => {
        this.isLoading.set(false);
        this.populateForm(item);
        this.isEditing.set(true);
        this.showModal.set(true);
        this.cdr.detectChanges();
      },
    });
  }

  private populateForm(data: PressReleaseItem): void {
    this.pr_autoid = data.pressrelease_autoid;
    this.pr_id = data.pressrelease_id || '';
    this.pr_category_id = Number(data.pressrelease_category_id || 1);
    this.pr_category_name = data.pressrelease_category_name || '';
    this.pr_title = data.pressrelease_title || '';
    this.pr_description = data.pressrelease_description || '';
    this.pr_publish_date = data.publish_date ? data.publish_date.split('T')[0] : '';
    this.pr_expiry_date = data.expiry_date ? data.expiry_date.split('T')[0] : '';
    this.pr_link_type = (data.link_type || 'file').toLowerCase();
    this.pr_link_path = data.link_path || '';
    this.pr_isactive = Boolean(data.isactive);
  }

  closeModal(): void {
    this.showModal.set(false);
  }

  onCategorySelect(catId: any): void {
    const id = Number(catId);
    this.pr_category_id = id;
    const cat = this.categories().find((c) => c.category_id === id);
    if (cat) {
      this.pr_category_name = cat.category_name;
    }
  }

  private extractUploadedPath(res: any, fallback: string = ''): string {
    const raw =
      res?.Data ??
      res?.data ??
      res?.filePath ??
      res?.filepath ??
      res?.url ??
      res?.link_path ??
      res?.path ??
      res;

    if (typeof raw === 'string') {
      try {
        const dec = CryptoHelper.decrypt(raw);
        if (dec && typeof dec === 'string') {
          try {
            const parsed = JSON.parse(dec);
            if (parsed && typeof parsed === 'object') {
              return (
                parsed.filePath ||
                parsed.filepath ||
                parsed.url ||
                parsed.link_path ||
                parsed.path ||
                dec
              );
            }
          } catch {
            return dec;
          }
          return dec;
        }
      } catch {
        // use raw string
      }
      return raw || fallback;
    } else if (raw && typeof raw === 'object') {
      return (
        raw?.filePath ??
        raw?.filepath ??
        raw?.url ??
        raw?.link_path ??
        raw?.path ??
        fallback
      );
    }
    return fallback;
  }

  onFileSelected(event: any): void {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') {
      Swal.fire('Invalid File', 'Please select a PDF file (.pdf)', 'warning');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    this.isUploading.set(true);
    this.pressReleaseService.UploadLFileAPI(formData).subscribe({
      next: (res: any) => {
        this.isUploading.set(false);
        const path = this.extractUploadedPath(res, `assets/pdfs/${file.name}`);
        if (path) {
          this.pr_link_path = path;
          Swal.fire({
            icon: 'success',
            title: 'Uploaded!',
            text: 'PDF document uploaded successfully.',
            timer: 1500,
            showConfirmButton: false,
          });
        }
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.isUploading.set(false);
        console.error('Failed to upload PDF:', err);
        Swal.fire('Upload Failed', 'Could not upload PDF file to server.', 'error');
        this.cdr.detectChanges();
      },
    });
  }

  savePressRelease(): void {
    if (!this.pr_id.trim()) {
      Swal.fire('Validation Error', 'Please enter a reference / Press Release ID', 'warning');
      return;
    }
    if (!this.pr_title.trim()) {
      Swal.fire('Validation Error', 'Please enter a press release title', 'warning');
      return;
    }
    if (this.pr_link_type === 'file' && !this.pr_link_path.trim()) {
      Swal.fire('Validation Error', 'Please upload a PDF document', 'warning');
      return;
    }

    const currentUserId = 1;

    const payload: Partial<PressReleaseItem> = {
      pressrelease_autoid: this.pr_autoid,
      pressrelease_id: this.pr_id.trim(),
      pressrelease_category_id: this.pr_category_id,
      pressrelease_category_name: this.pr_category_name.trim(),
      pressrelease_title: this.pr_title.trim(),
      pressrelease_description: this.pr_description.trim(),
      publish_date: this.pr_publish_date
        ? new Date(this.pr_publish_date).toISOString()
        : new Date().toISOString(),
      expiry_date: this.pr_expiry_date ? new Date(this.pr_expiry_date).toISOString() : null,
      link_type: this.pr_link_type,
      link_path: this.pr_link_path.trim(),
      added_by: currentUserId,
      updated_by: currentUserId,
      isactive: this.pr_isactive,
    };

    this.isSaving.set(true);
    this.pressReleaseService.addUpdatePressRelease(payload).subscribe({
      next: () => {
        this.isSaving.set(false);
        this.closeModal();
        Swal.fire({
          icon: 'success',
          title: 'Success!',
          text: this.isEditing()
            ? 'Press Release updated successfully.'
            : 'Press Release created successfully.',
          timer: 1800,
          showConfirmButton: false,
        });
        this.loadPressReleases();
      },
      error: (err) => {
        this.isSaving.set(false);
        console.error('Save press release error:', err);
        Swal.fire('Error', 'Failed to save press release.', 'error');
      },
    });
  }

  toggleStatus(item: PressReleaseItem): void {
    const newStatus = !item.isactive;
    Swal.fire({
      title: 'Update Status?',
      text: `Are you sure you want to mark this press release as ${newStatus ? 'Active' : 'Inactive'}?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Yes, update',
      confirmButtonColor: '#18181b',
    }).then((result) => {
      if (result.isConfirmed) {
        const payload: Partial<PressReleaseItem> = {
          ...item,
          isactive: newStatus,
          updated_by: 1,
        };
        this.pressReleaseService.addUpdatePressRelease(payload).subscribe({
          next: () => {
            Swal.fire({
              icon: 'success',
              title: 'Status Updated',
              timer: 1500,
              showConfirmButton: false,
            });
            this.loadPressReleases();
          },
          error: (err) => {
            console.error('Toggle status error:', err);
            Swal.fire('Error', 'Failed to update status.', 'error');
          },
        });
      }
    });
  }

  readonly totalPages = computed(() => {
    const total = this.totalRecords();
    const size = this.pageSize();
    return Math.ceil(total / size) || 1;
  });

  goToPage(newPage: number): void {
    this.onPageChange(newPage);
  }

  prevPage(): void {
    if (this.currentPage() > 1) {
      this.onPageChange(this.currentPage() - 1);
    }
  }

  nextPage(): void {
    this.onPageChange(this.currentPage() + 1);
  }

  onPageChange(newPage: number): void {
    if (newPage < 1) return;
    this.currentPage.set(newPage);
    this.loadPressReleases();
  }

  onSearchChange(text: string): void {
    this.searchText.set(text || '');
  }

  onCategoryFilterChange(cat: string): void {
    this.selectedCategoryFilter.set(cat || 'All');
  }

  onStatusFilterChange(status: string): void {
    this.selectedStatusFilter.set(status || 'All');
  }

  onPageSizeChange(newSize: number): void {
    this.pageSize.set(Number(newSize));
    this.currentPage.set(1);
    this.loadPressReleases();
  }

  openPDF(path: string): void {
    this.pressReleaseService.openPDF(path);
  }
}

export { PressReleaseComponent as PressRelease };
