import {
  Component,
  inject,
  signal,
  computed,
  OnInit,
  ChangeDetectorRef,
  HostListener,
  ViewChild,
  ElementRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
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
import { RouterLink } from '@angular/router';
import {
  OfferingsService,
  OfferingItem,
  OfferingCategory,
} from '../../../services/offerings.service';
import { AuthService } from '../../../services/auth';
import { CryptoHelper } from '../../../helpers/crypto-helper';
import { environment } from '../../../../environments/environment';

ModuleRegistry.registerModules([AllCommunityModule]);

@Component({
  selector: 'app-offerings-list',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterLink, AgGridAngular],
  templateUrl: './offerings-list.html',
  styleUrl: './offerings-list.css',
})
export class OfferingsListComponent implements OnInit {
  readonly Math = Math;
  private readonly offeringsService = inject(OfferingsService);
  private readonly authService = inject(AuthService);
  private readonly cdr = inject(ChangeDetectorRef);

  private gridApi?: GridApi;
  @ViewChild('firstFormInput') firstFormInput?: ElementRef<HTMLInputElement>;

  rowHeight = 38;
  headerHeight = 30;

  defaultColDef: ColDef = {
    sortable: true,
    filter: true,
    resizable: true,
    minWidth: 80,
    flex: 0,
  };

  readonly offerings = signal<OfferingItem[]>([]);
  readonly categories = signal<OfferingCategory[]>([]);
  readonly searchText = signal<string>('');
  readonly selectedCategoryFilter = signal<string>('All');
  readonly pageSize = signal<number>(10);
  readonly currentPage = signal<number>(1);
  readonly isLoading = signal<boolean>(false);

  // Modal State & Fields
  readonly showModal = signal<boolean>(false);
  readonly isEditing = signal<boolean>(false);
  readonly selectedFileName = signal<string>('');
  readonly selectedFileSize = signal<string>('');
  readonly isDragging = signal<boolean>(false);
  readonly isUploadingFile = signal<boolean>(false);

  off_autoid = 0;
  off_id = '';
  off_cat_id = 0;
  off_cat_name = '';
  off_title = '';
  off_desc = '';
  off_publish_date = '';
  off_expiry_date = '';
  off_link_type = 'external';
  off_link_path = '';
  off_size = '';
  off_isactive = true;
  off_isnew = false;

  readonly colDefs: ColDef<OfferingItem>[] = [
    {
      headerName: 'SR. NO.',
      width: 80,
      minWidth: 70,
      maxWidth: 90,
      valueGetter: (params) => {
        if (params.node?.rowIndex == null) return '';
        return (this.currentPage() - 1) * this.pageSize() + params.node.rowIndex + 1;
      },
      sortable: false,
      filter: false,
      cellStyle: {
        textAlign: 'center',
        justifyContent: 'center',
        fontWeight: '600',
        color: '#64748b',
      },
    },
    {
      field: 'offering_id',
      headerName: 'OFFERING ID',
      width: 150,
      minWidth: 130,
      maxWidth: 180,
      cellRenderer: (params: ICellRendererParams<OfferingItem>) => {
        const id = params.value || (params.data as any)?.OfferingId || '-';
        return `
          <div style="display:flex;align-items:center;height:100%;">
            <span style="display:inline-block;padding:2px 8px;background:#f8fafc;border:1px solid #cbd5e1;border-radius:4px;font-family:monospace;font-size:11px;font-weight:700;color:#1e293b;">
              ${id}
            </span>
          </div>
        `;
      },
    },
    {
      field: 'offering_category_name',
      headerName: 'CATEGORY',
      width: 130,
      minWidth: 110,
      maxWidth: 150,
      cellRenderer: (params: ICellRendererParams<OfferingItem>) => {
        const catName = params.value || (params.data as any)?.OfferingCategoryName || '-';
        return `
          <div style="display:flex;align-items:center;height:100%;">
            <span style="display:inline-block;padding:2px 8px;background:#eff6ff;color:#1d4ed8;border-radius:12px;font-size:11px;font-weight:600;">
              ${catName}
            </span>
          </div>
        `;
      },
    },
    {
      field: 'offering_title',
      headerName: 'TITLE',
      minWidth: 260,
      flex: 2,
      cellRenderer: (params: ICellRendererParams<OfferingItem>) => {
        const isNew =
          params.data?.isNew ?? (params.data as any)?.IsNew ?? (params.data as any)?.is_new;
        const title = params.value || (params.data as any)?.OfferingTitle || '-';
        return `
          <div style="display:flex;align-items:center;gap:6px;height:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px;font-weight:600;color:#0f172a;">
            ${isNew ? '<span style="background:#dc2626;color:#ffffff;font-size:9px;font-weight:700;padding:1px 5px;border-radius:3px;flex-shrink:0;">NEW</span>' : ''}
            <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${title}</span>
          </div>
        `;
      },
    },
    {
      field: 'publish_date',
      headerName: 'PUBLISH DATE',
      width: 120,
      minWidth: 110,
      valueFormatter: (params) =>
        this.formatDate(params.value ?? (params.data as any)?.PublishDate),
    },
    {
      field: 'expiry_date',
      headerName: 'EXPIRY DATE',
      width: 120,
      minWidth: 110,
      valueFormatter: (params) => {
        const val = params.value ?? (params.data as any)?.ExpiryDate;
        return val ? this.formatDate(val) : '-';
      },
    },

    {
      field: 'isactive',
      headerName: 'STATUS',
      width: 120,
      minWidth: 110,
      cellRenderer: (params: ICellRendererParams<OfferingItem>) => {
        const isActive =
          params.value !== undefined
            ? Boolean(params.value)
            : Boolean((params.data as any)?.IsActive);
        return `
          <div style="width:100%;height:100%;display:flex;align-items:center;">
            <span style="display:inline-flex;align-items:center;gap:6px;padding:3px 10px;border-radius:12px;font-size:11px;font-weight:600;${
              isActive
                ? 'background:#ecfdf5;border:1px solid #86efac;color:#059669;'
                : 'background:#fff1f2;border:1px solid #fda4af;color:#e11d48;'
            }">
              <span style="width:6px;height:6px;border-radius:50%;background:${isActive ? '#10b981' : '#f43f5e'};"></span>
              <span>${isActive ? 'Active' : 'Inactive'}</span>
            </span>
          </div>
        `;
      },
    },
    {
      headerName: 'ACTIONS',
      width: 140,
      minWidth: 130,
      maxWidth: 160,
      sortable: false,
      filter: false,
      cellRenderer: () => `
        <div style="display:flex;align-items:center;gap:8px;height:100%;">
          <button data-action="edit" title="Edit Offering"
            style="display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:6px;border:1px solid #e2e8f0;background:#ffffff;color:#1c4587;cursor:pointer;transition:all 0.15s ease;">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
              <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path>
            </svg>
          </button>
          <button data-action="delete" title="Delete Offering"
            style="display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:6px;border:1px solid #fee2e2;background:#fff5f5;color:#dc2626;cursor:pointer;transition:all 0.15s ease;">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            </svg>
          </button>
        </div>
      `,
    },
  ];

  readonly filteredOfferings = computed(() => {
    const q = this.searchText().trim().toLowerCase();
    const cat = this.selectedCategoryFilter();
    return this.offerings().filter((item) => {
      const id = item.offering_id || (item as any).OfferingId || '';
      const title = item.offering_title || (item as any).OfferingTitle || '';
      const desc = item.offering_description || (item as any).OfferingDescription || '';
      const catName = item.offering_category_name || (item as any).OfferingCategoryName || '';

      const matchSearch =
        !q ||
        id.toLowerCase().includes(q) ||
        title.toLowerCase().includes(q) ||
        desc.toLowerCase().includes(q) ||
        catName.toLowerCase().includes(q);
      const matchCat = cat === 'All' || catName === cat;
      return matchSearch && matchCat;
    });
  });

  readonly totalRecords = computed(() => this.filteredOfferings().length);
  readonly totalPages = computed(() => Math.ceil(this.totalRecords() / this.pageSize()) || 1);

  readonly pagedOfferings = computed(() => {
    const start = (this.currentPage() - 1) * this.pageSize();
    return this.filteredOfferings().slice(start, start + this.pageSize());
  });

  ngOnInit(): void {
    this.loadCategories();
    this.loadOfferings();
  }

  private formatDate(raw: any): string {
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

  private parseApiData(res: any): any[] {
    if (!res) return [];
    let data: any = res.data;

    if (typeof data === 'string') {
      try {
        const decrypted = CryptoHelper.decrypt(data);
        data = typeof decrypted === 'string' ? JSON.parse(decrypted) : decrypted;
      } catch {
        try {
          data = JSON.parse(data);
        } catch {
          // ignore
        }
      }
    }

    if (data && typeof data === 'object' && !Array.isArray(data)) {
      const nested = data.Data.data;

      if (typeof nested === 'string') {
        try {
          const dec = CryptoHelper.decrypt(nested);
          return typeof dec === 'string' ? JSON.parse(dec) : dec;
        } catch {
          return [];
        }
      }
      if (Array.isArray(nested)) {
        return nested;
      }
    }

    return Array.isArray(data) ? data : [];
  }

  loadCategories(): void {
    const payload = {};
    const encPayload = CryptoHelper.encrypt(JSON.stringify(payload));
    this.offeringsService.GetOfferingsCategoriesListAPI(JSON.stringify(encPayload)).subscribe({
      next: (res: any) => {
        try {
          console.log(res, 'res');
          const rawList = this.parseApiData(res?.Data ?? res);
          const list = rawList.map((item: any) => ({
            ...item,
            offering_category_id: Number(item.OfferingCategoryId ?? item.offering_category_id ?? 0),
            OfferingCategoryId: Number(item.OfferingCategoryId ?? item.offering_category_id ?? 0),
            offerings_category_name: String(
              item.OfferingsCategoryName ??
                item.OfferingCategoryName ??
                item.offerings_category_name ??
                '',
            ).trim(),
            OfferingsCategoryName: String(
              item.OfferingsCategoryName ??
                item.OfferingCategoryName ??
                item.offerings_category_name ??
                '',
            ).trim(),
          }));
          this.categories.set(list);
          this.cdr.detectChanges();
        } catch (error) {
          console.error('Error handling offering categories response:', error);
        }
      },
      error: (err: any) => {
        console.error('Failed to load offering categories:', err);
      },
    });
  }

  loadOfferings(): void {
    this.isLoading.set(true);
    const payload = {};
    const encPayload = CryptoHelper.encrypt(JSON.stringify(payload));
    this.offeringsService.GetOfferingsListAPI(JSON.stringify(encPayload)).subscribe({
      next: (res: any) => {
        try {
          const rawList = this.parseApiData(res);
          const list = rawList.map((item: any) => {
            const autoid = Number(
              item.OfferingsAutoId ?? item.offerings_autoid ?? item.id ?? item.Id ?? 0,
            );
            const offeringId = String(item.OfferingId ?? item.offering_id ?? '').trim();
            const catId = Number(item.OfferingCategoryId ?? item.offering_category_id ?? 0);
            const catName = String(
              item.OfferingsCategoryName ??
                item.OfferingCategoryName ??
                item.offering_category_name ??
                '',
            ).trim();
            const title = String(item.OfferingTitle ?? item.offering_title ?? '').trim();
            const desc = String(item.OfferingDescription ?? item.offering_description ?? '').trim();
            const pubDate = item.PublishDate ?? item.publish_date ?? '';
            const expDate = item.ExpiryDate ?? item.expiry_date ?? '';
            const linkType = item.LinkType ?? item.link_type ?? 'external';
            const linkPath = item.LinkPath ?? item.link_path ?? '';
            const size = item.Size ?? item.size ?? '';
            const isNew = item.IsNew !== undefined ? Boolean(item.IsNew) : Boolean(item.isNew);
            const isActive =
              item.IsActive !== undefined
                ? Boolean(item.IsActive)
                : item.isactive !== undefined
                  ? Boolean(item.isactive)
                  : true;

            return {
              ...item,
              offerings_autoid: autoid,
              OfferingsAutoId: autoid,
              offering_id: offeringId,
              OfferingId: offeringId,
              offering_category_id: catId,
              OfferingCategoryId: catId,
              offering_category_name: catName,
              OfferingCategoryName: catName,
              offering_title: title,
              OfferingTitle: title,
              offering_description: desc,
              OfferingDescription: desc,
              publish_date: pubDate,
              PublishDate: pubDate,
              expiry_date: expDate,
              ExpiryDate: expDate,
              link_type: linkType,
              LinkType: linkType,
              link_path: linkPath,
              LinkPath: linkPath,
              size: size,
              Size: size,
              isNew: isNew,
              IsNew: isNew,
              isactive: isActive,
              IsActive: isActive,
            };
          });
          this.offerings.set(list);
        } catch (error) {
          console.error('Error processing offerings list response:', error);
          this.offerings.set([]);
        } finally {
          this.isLoading.set(false);
          this.cdr.detectChanges();
          this.refreshGrid();
        }
      },
      error: (err: any) => {
        console.error('Failed to load offerings:', err);
        this.offerings.set([]);
        this.isLoading.set(false);
        this.cdr.detectChanges();
        this.refreshGrid();
      },
    });
  }

  onGridReady(params: GridReadyEvent): void {
    this.gridApi = params.api;
    this.refreshGrid();
  }

  @HostListener('window:resize')
  onResize(): void {
    this.gridApi?.sizeColumnsToFit();
  }

  private refreshGrid(): void {
    if (this.gridApi) {
      this.gridApi.setGridOption('columnDefs', this.colDefs);
      this.gridApi.setGridOption('rowData', [...this.pagedOfferings()]);
      setTimeout(() => {
        this.gridApi?.sizeColumnsToFit();
      }, 50);
    }
  }

  onSearchChange(text: string): void {
    this.searchText.set(text);
    this.currentPage.set(1);
    this.refreshGrid();
  }

  onCategoryFilterChange(cat: string): void {
    this.selectedCategoryFilter.set(cat);
    this.currentPage.set(1);
    this.refreshGrid();
  }

  onPageSizeChange(newSize: any): void {
    this.pageSize.set(Number(newSize) || 10);
    this.currentPage.set(1);
    this.refreshGrid();
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
      this.refreshGrid();
    }
  }

  onCellClicked(event: CellClickedEvent): void {
    if (String(event.colDef.headerName ?? '').toUpperCase() !== 'ACTIONS') {
      return;
    }
    const item = event.data as OfferingItem;
    if (!item) return;

    const target = event.event?.target as Element | null;
    const button = target?.closest('button');
    if (!button) return;

    const action = button.getAttribute('data-action');
    if (action === 'edit') {
      this.openEditModal(item);
    } else if (action === 'delete') {
      this.deleteOffering(item);
    }
  }

  openAddModal(): void {
    this.isEditing.set(false);
    this.off_autoid = 0;
    this.off_id = '';
    const firstCat = this.categories()[0];
    this.off_cat_id = firstCat?.offering_category_id ?? (firstCat as any)?.OfferingCategoryId ?? 0;
    this.off_cat_name =
      firstCat?.offerings_category_name ?? (firstCat as any)?.OfferingCategoryName ?? '';
    this.off_title = '';
    this.off_desc = '';
    this.off_publish_date = new Date().toISOString().split('T')[0];
    this.off_expiry_date = '';
    this.off_link_type = 'external';
    this.off_link_path = '';
    this.off_size = '';
    this.off_isactive = true;
    this.off_isnew = false;
    this.selectedFileName.set('');
    this.selectedFileSize.set('');
    this.isDragging.set(false);
    this.showModal.set(true);
    setTimeout(() => this.firstFormInput?.nativeElement?.focus(), 100);
  }

  openEditModal(item: OfferingItem): void {
    const autoid = item.offerings_autoid ?? (item as any).OfferingsAutoId ?? (item as any).id ?? 0;
    this.isEditing.set(true);
    this.off_autoid = autoid;
    this.off_id = item.offering_id || (item as any).OfferingId || '';
    this.off_cat_id = item.offering_category_id ?? (item as any).OfferingCategoryId ?? 0;
    this.off_cat_name = item.offering_category_name || (item as any).OfferingCategoryName || '';
    this.off_title = item.offering_title || (item as any).OfferingTitle || '';
    this.off_desc = item.offering_description || (item as any).OfferingDescription || '';
    const rawPub = item.publish_date || (item as any).PublishDate;
    this.off_publish_date = rawPub ? rawPub.split('T')[0] : '';
    const rawExp = item.expiry_date || (item as any).ExpiryDate;
    this.off_expiry_date = rawExp ? rawExp.split('T')[0] : '';
    this.off_link_type = item.link_type || (item as any).LinkType || 'external';
    this.off_link_path = item.link_path || (item as any).LinkPath || '';
    this.off_size = item.size || (item as any).Size || '';
    this.off_isactive = item.isactive ?? (item as any).IsActive ?? true;
    this.off_isnew = item.isNew ?? (item as any).IsNew ?? (item as any).is_new ?? false;

    this.isDragging.set(false);
    if (this.off_link_path) {
      const parts = this.off_link_path.split('/');
      this.selectedFileName.set(parts[parts.length - 1] || this.off_link_path);
    } else {
      this.selectedFileName.set('');
    }
    this.selectedFileSize.set(this.off_size);

    this.showModal.set(true);
    setTimeout(() => this.firstFormInput?.nativeElement?.focus(), 100);

    if (autoid) {
      const payload = { offerings_autoid: autoid };
      const encPayload = CryptoHelper.encrypt(JSON.stringify(payload));
      this.offeringsService.GetOfferingsByAutoIdAPI(JSON.stringify(encPayload)).subscribe({
        next: (res: any) => {
          try {
            const list = this.parseApiData(res);
            const detail = Array.isArray(list) && list[0] ? list[0] : res?.data || res;
            if (detail && typeof detail === 'object') {
              this.off_id = detail.offering_id || detail.OfferingId || this.off_id;
              this.off_cat_id =
                detail.offering_category_id ?? detail.OfferingCategoryId ?? this.off_cat_id;
              this.off_cat_name =
                detail.offering_category_name || detail.OfferingCategoryName || this.off_cat_name;
              this.off_title = detail.offering_title || detail.OfferingTitle || this.off_title;
              this.off_desc =
                detail.offering_description || detail.OfferingDescription || this.off_desc;
              const p = detail.publish_date || detail.PublishDate;
              if (p) this.off_publish_date = p.split('T')[0];
              const e = detail.expiry_date || detail.ExpiryDate;
              if (e) this.off_expiry_date = e.split('T')[0];
              this.off_link_type = detail.link_type || detail.LinkType || this.off_link_type;
              this.off_link_path = detail.link_path || detail.LinkPath || this.off_link_path;
              this.off_size = detail.size || detail.Size || this.off_size;
              this.off_isactive = detail.isactive ?? detail.IsActive ?? this.off_isactive;
              this.off_isnew = detail.isNew ?? detail.IsNew ?? detail.is_new ?? this.off_isnew;

              if (this.off_link_path) {
                const parts = this.off_link_path.split('/');
                this.selectedFileName.set(parts[parts.length - 1] || this.off_link_path);
              }
              this.selectedFileSize.set(this.off_size);
              this.cdr.detectChanges();
            }
          } catch (error) {
            console.error('Error processing offering details by ID:', error);
          }
        },
        error: (err: any) => {
          console.error('Failed to get offering details by ID:', err);
        },
      });
    }
  }

  closeModal(): void {
    this.showModal.set(false);
  }

  onOfferingCategorySelect(catId: any): void {
    const id = Number(catId);
    this.off_cat_id = id;
    const found = this.categories().find(
      (c) => (c.offering_category_id ?? (c as any).OfferingCategoryId) === id,
    );
    if (found) {
      this.off_cat_name =
        found.offerings_category_name || (found as any).OfferingCategoryName || '';
    }
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging.set(true);
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging.set(false);
  }

  onFileDropped(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging.set(false);
    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      this.processFile(files[0]);
    }
  }

  onFileSelected(event: any): void {
    const file = event.target.files?.[0];
    if (file) {
      this.processFile(file);
    }
  }

  selectedFileObject: File | null = null;

  processFile(file: File): void {
    if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') {
      Swal.fire('Invalid File Type', 'Please upload a PDF file (.pdf)', 'warning');
      return;
    }
    this.selectedFileObject = file;
    let sizeStr = '';
    if (file.size < 1024 * 1024) {
      sizeStr = `${(file.size / 1024).toFixed(1)} KB`;
    } else {
      sizeStr = `${(file.size / (1024 * 1024)).toFixed(2)} MB`;
    }
    this.selectedFileName.set(file.name);
    this.selectedFileSize.set(sizeStr);
    this.off_size = sizeStr;

    // Send form data in file key to endpoint /api/Images/UploadLFile
    const formData = new FormData();
    formData.append('file', file);

    this.isUploadingFile.set(true);
    this.cdr.detectChanges();

    this.offeringsService.UploadLFileAPI(formData).subscribe({
      next: (res: any) => {
        try {
        console.log(res, 'responsesss');
        this.isUploadingFile.set(false);
        let uploadedPath = '';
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
            uploadedPath = dec || raw;
          } catch {
            uploadedPath = raw;
          }
        } else if (typeof raw === 'object' && raw !== null) {
          uploadedPath =
            raw?.filePath ?? raw?.filepath ?? raw?.url ?? raw?.link_path ?? raw?.path ?? '';
        }

        this.off_link_path = uploadedPath;
        this.off_link_type = 'file';

        Swal.fire({
          icon: 'success',
          title: 'File Uploaded',
          text: `"${file.name}" uploaded successfully!`,
          timer: 1500,
          showConfirmButton: false,
        });
        this.cdr.detectChanges();
        } catch (error) {
          console.error('Error handling upload response:', error);
          this.isUploadingFile.set(false);
          this.off_link_path = `assets/pdfs/${file.name}`;
          this.off_link_type = 'file';
          this.cdr.detectChanges();
        }
      },
      error: (err: any) => {
        this.isUploadingFile.set(false);
        console.warn('Upload API error, retaining local file reference:', err);
        this.off_link_path = `assets/pdfs/${file.name}`;
        this.off_link_type = 'file';
        Swal.fire(
          'Upload Notice',
          this.getCleanErrorMessage(err, 'File selected. Server upload returned an error.'),
          'info',
        );
        this.cdr.detectChanges();
      },
    });
  }

  removeFile(fileInput?: HTMLInputElement): void {
    this.selectedFileObject = null;
    this.selectedFileName.set('');
    this.selectedFileSize.set('');
    this.off_size = '';
    this.off_link_path = '';
    if (fileInput) {
      fileInput.value = '';
    }
    this.cdr.detectChanges();
  }

  getPDFUrl(path?: string): string {
    const target = path || this.off_link_path;
    return this.offeringsService.getPDFUrl(target);
  }

  openPDF(filePath: string): void {
    if (this.selectedFileObject) {
      const blobUrl = URL.createObjectURL(this.selectedFileObject);
      window.open(blobUrl, '_blank');
      return;
    }
    if (!filePath) return;
    this.offeringsService.openPDF(filePath);
  }

  openViewFile(path?: string): void {
    const targetPath = (path || this.off_link_path || '').trim();
    if (!targetPath && this.selectedFileObject) {
      const blobUrl = URL.createObjectURL(this.selectedFileObject);
      window.open(blobUrl, '_blank');
      return;
    }
    if (!targetPath) return;
    this.openPDF(targetPath);
  }

  saveOffering(): void {
    if (this.isUploadingFile()) {
      Swal.fire('Please Wait', 'PDF file is currently uploading to the server.', 'info');
      return;
    }

    if (!this.off_id.trim() || !this.off_title.trim()) {
      Swal.fire('Validation Error', 'Offering ID and Title are required!', 'warning');
      return;
    }

    if (this.off_link_type === 'file' || this.off_link_type === 'File') {
      if (!this.off_link_path.trim() && !this.selectedFileName()) {
        Swal.fire('Validation Error', 'Please upload a PDF file!', 'warning');
        return;
      }
    } else {
      if (!this.off_link_path.trim()) {
        Swal.fire('Validation Error', 'Link / Path URL is required!', 'warning');
        return;
      }
    }

    const user = this.authService.getCurrentUser();
    const userId = user?.userautoid;

    const payload: OfferingItem = {
      offerings_autoid: this.off_autoid,
      offering_id: this.off_id.trim(),
      offering_category_id: Number(this.off_cat_id),
      offering_category_name: this.off_cat_name,
      offering_title: this.off_title.trim(),
      offering_description: this.off_desc.trim(),
      publish_date: this.off_publish_date
        ? new Date(this.off_publish_date).toISOString()
        : new Date().toISOString(),
      expiry_date: this.off_expiry_date ? new Date(this.off_expiry_date).toISOString() : null,
      link_type: this.off_link_type,
      link_path: this.off_link_path.trim(),
      added_by: userId,
      updated_by: this.off_autoid === 0 ? 0 : userId,
      isactive: this.off_isactive,
      // size: this.off_size.trim(),
      // isNew: this.off_isnew,
    };
    const encPayload = CryptoHelper.encrypt(JSON.stringify(payload));
    console.log(payload, 'updatedpaylaod');

    this.offeringsService.AddUpdateOfferingsAPI(JSON.stringify(encPayload)).subscribe({
      next: () => {
        try {
          Swal.fire({
            icon: 'success',
            title: this.off_autoid === 0 ? 'Offering Added' : 'Offering Updated',
            text: `Offering "${payload.offering_title}" saved successfully!`,
            timer: 1600,
            showConfirmButton: false,
          });
          this.closeModal();
          this.loadOfferings();
        } catch (error) {
          console.error('Error handling save offering response:', error);
          this.closeModal();
          this.loadOfferings();
        }
      },
      error: (err: any) => {
        Swal.fire('Error', this.getCleanErrorMessage(err, 'Failed to save Offering. Please try again.'), 'error');
      },
    });
  }

  deleteOffering(item: OfferingItem): void {
    const autoid = item.offerings_autoid ?? (item as any).OfferingsAutoId ?? (item as any).id;
    const title = item.offering_title || (item as any).OfferingTitle || 'Offering';

    Swal.fire({
      title: 'Delete Offering?',
      text: `Are you sure you want to deactivate "${title}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, Delete',
      confirmButtonColor: '#dc2626',
      cancelButtonText: 'Cancel',
      reverseButtons: true,
    }).then((res) => {
      if (res.isConfirmed && autoid) {
        const payload = {};
        const encPayload = CryptoHelper.encrypt(JSON.stringify(payload));
        this.offeringsService.InactiveOfferingAPI(autoid, JSON.stringify(encPayload)).subscribe({
          next: () => {
            try {
              Swal.fire('Deleted!', 'Offering removed.', 'success');
              this.loadOfferings();
            } catch (error) {
              console.error('Error handling delete offering response:', error);
              this.loadOfferings();
            }
          },
          error: (err: any) => {
            Swal.fire('Error', this.getCleanErrorMessage(err, 'Failed to delete Offering. Please try again.'), 'error');
          },
        });
      }
    });
  }

  private getCleanErrorMessage(err: any, fallback: string): string {
    const raw = err?.error?.message ?? err?.error?.Message ?? (typeof err?.error === 'string' ? err.error : null);
    if (typeof raw === 'string' && raw.trim() && !raw.includes('http://') && !raw.includes('https://') && !raw.includes('Http failure')) {
      return raw.trim();
    }
    return fallback;
  }
}
