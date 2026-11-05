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
import { OfferingsService, DocumentCategory } from '../../../services/offerings.service';
import { AuthService } from '../../../services/auth';
import { CryptoHelper } from '../../../helpers/crypto-helper';

ModuleRegistry.registerModules([AllCommunityModule]);

@Component({
  selector: 'app-document-categories',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterLink, AgGridAngular],
  templateUrl: './document-categories.html',
  styleUrl: './document-categories.css',
})
export class DocumentCategoriesComponent implements OnInit {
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

  readonly docCategories = signal<DocumentCategory[]>([]);
  readonly searchText = signal<string>('');
  readonly pageSize = signal<number>(10);
  readonly currentPage = signal<number>(1);
  readonly isLoading = signal<boolean>(false);

  // Modal State & Fields
  readonly showModal = signal<boolean>(false);
  readonly isEditing = signal<boolean>(false);

  doc_cat_id = 0;
  doc_cat_name = '';
  doc_cat_desc = '';
  doc_cat_seq = 1;
  doc_cat_isactive = true;
  doc_created_by = 1;

  readonly colDefs: ColDef<DocumentCategory>[] = [
    {
      headerName: 'SR. NO.',
      width: 90,
      minWidth: 80,
      maxWidth: 100,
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
      field: 'sequence_no',
      headerName: 'SEQ NO',
      width: 100,
      minWidth: 90,
      maxWidth: 110,
      cellRenderer: (params: ICellRendererParams<DocumentCategory>) => {
        const seq = params.value ?? (params.data as any)?.SequenceNo ?? 1;
        return `
          <div style="display:flex;align-items:center;justify-content:center;height:100%;">
            <span style="display:inline-block;padding:2px 10px;background:#f1f5f9;color:#334155;border-radius:12px;font-weight:700;font-size:11px;">
              ${seq}
            </span>
          </div>
        `;
      },
    },
    {
      field: 'document_category_name',
      headerName: 'CATEGORY NAME',
      minWidth: 220,
      flex: 1.4,
      cellRenderer: (params: ICellRendererParams<DocumentCategory>) => {
        if (!params.data) return '';
        const name =
          params.data.document_category_name || (params.data as any).DocumentCategoryName || '-';
        return `
          <div style="display:flex;align-items:center;height:100%;font-weight:700;color:#0f172a;">
            ${name}
          </div>
        `;
      },
    },
    {
      field: 'document_category_description',
      headerName: 'DESCRIPTION',
      minWidth: 280,
      flex: 2,
      cellRenderer: (params: ICellRendererParams<DocumentCategory>) => {
        const text = params.value || (params.data as any)?.DocumentCategoryDescription || '-';
        return `
          <div style="display:flex;align-items:center;height:100%;color:#475569;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
            ${text}
          </div>
        `;
      },
    },
    {
      field: 'isactive',
      headerName: 'STATUS',
      width: 130,
      minWidth: 120,
      maxWidth: 140,
      cellRenderer: (params: ICellRendererParams<DocumentCategory>) => {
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
          <button data-action="edit" title="Edit Category"
            style="display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:6px;border:1px solid #e2e8f0;background:#ffffff;color:#1c4587;cursor:pointer;transition:all 0.15s ease;">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
              <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path>
            </svg>
          </button>
          <button data-action="delete" title="Delete Category"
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

  readonly filteredDocCategories = computed(() => {
    let list = this.docCategories();
    const query = this.searchText().trim().toLowerCase();
    if (query) {
      list = list.filter((c) => {
        const name = (
          c.document_category_name ||
          (c as any).DocumentCategoryName ||
          ''
        ).toLowerCase();
        const desc = (
          c.document_category_description ||
          (c as any).DocumentCategoryDescription ||
          ''
        ).toLowerCase();
        return name.includes(query) || desc.includes(query);
      });
    }
    return list;
  });

  readonly totalRecords = computed(() => this.filteredDocCategories().length);
  readonly totalPages = computed(() => Math.ceil(this.totalRecords() / this.pageSize()) || 1);

  readonly pagedDocCategories = computed(() => {
    const start = (this.currentPage() - 1) * this.pageSize();
    return this.filteredDocCategories().slice(start, start + this.pageSize());
  });

  ngOnInit(): void {
    this.loadDocCategories();
  }

  private parseApiData(res: any): any[] {
    if (!res) return [];
    let data: any = res?.data ?? res?.Data ?? res;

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
      const nested =
        data?.Data?.data ??
        data?.data?.data ??
        data?.Categories ??
        data?.categories ??
        data?.DocumentsCategories ??
        data?.records ??
        data?.Records ??
        data?.data ??
        data?.Data;

      if (typeof nested === 'string') {
        try {
          const dec = CryptoHelper.decrypt(nested);
          const parsed = typeof dec === 'string' ? JSON.parse(dec) : dec;
          if (Array.isArray(parsed)) return parsed;
          if (parsed && typeof parsed === 'object') {
            return Array.isArray(parsed?.data) ? parsed.data : [parsed];
          }
          return [];
        } catch {
          return [];
        }
      }
      if (Array.isArray(nested)) {
        return nested;
      }
      if (nested && typeof nested === 'object') {
        if (Array.isArray(nested.data)) {
          return nested.data;
        }
        return [nested];
      }
    }

    return Array.isArray(data) ? data : (data && typeof data === 'object' ? [data] : []);
  }

  private normalizeDocCategory(item: any): DocumentCategory {
    if (!item || typeof item !== 'object') {
      return {} as DocumentCategory;
    }
    const catId = Number(
      item.DocumentCategoryId ?? item.document_category_id ?? item.id ?? item.Id ?? 0,
    );
    const catName = String(
      item.DocumentCategoryName ?? item.DocumentsCategoryName ?? item.document_category_name ?? '',
    ).trim();
    const catDesc = String(
      item.DocumentCategoryDescription ??
        item.DocumentsCategoryDescription ??
        item.document_category_description ??
        '',
    ).trim();
    const seq = Number(item.SequenceNo ?? item.sequence_no ?? 1);
    const isActive =
      item.IsActive !== undefined
        ? Boolean(item.IsActive)
        : item.isactive !== undefined
          ? Boolean(item.isactive)
          : true;
    const mongoId = String(item.Id ?? item.id ?? item._id ?? '');

    return {
      ...item,
      id: mongoId,
      Id: mongoId,
      document_category_id: catId,
      DocumentCategoryId: catId,
      document_category_name: catName,
      DocumentCategoryName: catName,
      document_category_description: catDesc,
      DocumentCategoryDescription: catDesc,
      sequence_no: seq,
      SequenceNo: seq,
      isactive: isActive,
      IsActive: isActive,
      created_by: item.CreatedBy ?? item.created_by,
      CreatedBy: item.CreatedBy ?? item.created_by,
      created_date: item.CreatedDate ?? item.created_date,
      CreatedDate: item.CreatedDate ?? item.created_date,
      updated_by: item.UpdatedBy ?? item.updated_by,
      UpdatedBy: item.UpdatedBy ?? item.updated_by,
      updated_date: item.UpdatedDate ?? item.updated_date,
      UpdatedDate: item.UpdatedDate ?? item.updated_date,
    };
  }

  loadDocCategories(): void {
    this.isLoading.set(true);
    const payload = {};
    const encPayload = CryptoHelper.encrypt(JSON.stringify(payload));
    this.offeringsService.GetDocumentsCategoriesListAPI(JSON.stringify(encPayload)).subscribe({
      next: (res: any) => {
        try {
          const rawList = this.parseApiData(res);
          console.log(rawList, 'rowlist');

          const list = rawList.map((item: any) => this.normalizeDocCategory(item));
          this.docCategories.set(list);
        } catch (error) {
          console.error('Error processing document categories response:', error);
          this.docCategories.set([]);
        } finally {
          this.isLoading.set(false);
          this.cdr.detectChanges();
          this.refreshGrid();
        }
      },
      error: (err: any) => {
        console.error('Failed to load document categories:', err);
        this.docCategories.set([]);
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
      this.gridApi.setGridOption('rowData', [...this.pagedDocCategories()]);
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
    const item = event.data as DocumentCategory;
    if (!item) return;

    const target = event.event?.target as Element | null;
    const button = target?.closest('button');
    if (!button) return;

    const action = button.getAttribute('data-action');
    if (action === 'edit') {
      this.openEditModal(item);
    } else if (action === 'delete') {
      this.deleteDocCategory(item);
    }
  }

  openAddModal(): void {
    this.isEditing.set(false);
    this.doc_cat_id = 0;
    this.doc_cat_name = '';
    this.doc_cat_desc = '';
    this.doc_cat_seq = this.docCategories().length + 1;
    this.doc_cat_isactive = true;
    this.doc_created_by = 1;
    this.showModal.set(true);
    setTimeout(() => this.firstFormInput?.nativeElement?.focus(), 100);
  }

  openEditModal(cat: DocumentCategory): void {
    const id = cat.document_category_id ?? (cat as any).DocumentCategoryId ?? 0;
    this.isEditing.set(true);
    this.doc_cat_id = id;
    this.doc_cat_name = cat.document_category_name || (cat as any).DocumentCategoryName || '';
    this.doc_cat_desc =
      cat.document_category_description || (cat as any).DocumentCategoryDescription || '';
    this.doc_cat_seq = cat.sequence_no ?? (cat as any).SequenceNo ?? 1;
    this.doc_cat_isactive = cat.isactive ?? (cat as any).IsActive ?? true;
    this.doc_created_by = cat.created_by ?? (cat as any).CreatedBy ?? 1;
    this.showModal.set(true);
    setTimeout(() => this.firstFormInput?.nativeElement?.focus(), 100);

    if (id) {
      const payload = { document_category_id: id };
      const encPayload = CryptoHelper.encrypt(JSON.stringify(payload));
      this.offeringsService
        .GetDocumentsCategoriesByDocumentCategoryIdAPI(JSON.stringify(encPayload))
        .subscribe({
          next: (res: any) => {
            try {
              const list = this.parseApiData(res);
              const detail = Array.isArray(list) && list[0] ? list[0] : res?.data || res;
              if (detail && typeof detail === 'object') {
                this.doc_cat_name =
                  detail.document_category_name || detail.DocumentCategoryName || this.doc_cat_name;
                this.doc_cat_desc =
                  detail.document_category_description ||
                  detail.DocumentCategoryDescription ||
                  this.doc_cat_desc;
                this.doc_cat_seq = detail.sequence_no ?? detail.SequenceNo ?? this.doc_cat_seq;
                this.doc_cat_isactive = detail.isactive ?? detail.IsActive ?? this.doc_cat_isactive;
                this.doc_created_by = detail.created_by ?? detail.CreatedBy ?? this.doc_created_by;
                this.cdr.detectChanges();
              }
            } catch (error) {
              console.error('Error processing doc category details by ID:', error);
            }
          },
          error: (err: any) => {
            console.error('Failed to get doc category details by ID:', err);
          },
        });
    }
  }

  closeModal(): void {
    this.showModal.set(false);
  }

  saveDocCategory(): void {
    if (!this.doc_cat_name.trim()) {
      Swal.fire('Validation Error', 'Category Name is required!', 'warning');
      return;
    }

    const user = this.authService.getCurrentUser();
    const userId =
      Number(user?.userautoid ?? user?.userautoId ?? user?.id ?? user?.userId ?? 1) || 1;

    const payload: DocumentCategory = {
      document_category_id: this.doc_cat_id,
      created_by: this.doc_cat_id === 0 ? userId || 1 : this.doc_created_by || userId || 1,
      updated_by: this.doc_cat_id === 0 ? 0 : userId || 1,
      document_category_name: this.doc_cat_name.trim(),
      document_category_description: this.doc_cat_desc.trim(),
      sequence_no: Number(this.doc_cat_seq) || 1,
      isactive: this.doc_cat_isactive,
    };
    const encPayload = CryptoHelper.encrypt(JSON.stringify(payload));

    this.offeringsService.AddUpdateDocumentsCategoriesAPI(JSON.stringify(encPayload)).subscribe({
      next: () => {
        try {
          Swal.fire({
            icon: 'success',
            title: this.doc_cat_id === 0 ? 'Document Category Added' : 'Document Category Updated',
            text: `Category "${payload.document_category_name}" saved successfully!`,
            timer: 1600,
            showConfirmButton: false,
          });
          this.closeModal();
          this.loadDocCategories();
        } catch (error) {
          console.error('Error processing save document category response:', error);
          this.closeModal();
          this.loadDocCategories();
        }
      },
      error: (err: any) => {
        Swal.fire('Error', this.getCleanErrorMessage(err, 'Failed to save Document Category. Please try again.'), 'error');
      },
    });
  }

  deleteDocCategory(cat: DocumentCategory): void {
    const id = cat.document_category_id ?? (cat as any).DocumentCategoryId;
    const name = cat.document_category_name || (cat as any).DocumentCategoryName || 'this Category';

    Swal.fire({
      title: 'Delete Category?',
      text: `Are you sure you want to deactivate "${name}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, Delete',
      confirmButtonColor: '#dc2626',
      cancelButtonText: 'Cancel',
      reverseButtons: true,
    }).then((res) => {
      if (res.isConfirmed && id) {
        const payload = {};
        const encPayload = CryptoHelper.encrypt(JSON.stringify(payload));
        this.offeringsService
          .InactiveDocumentsCategoryAPI(id, JSON.stringify(encPayload))
          .subscribe({
            next: () => {
              try {
                Swal.fire('Deleted!', 'Category removed.', 'success');
                this.loadDocCategories();
              } catch (error) {
                console.error('Error processing delete document category response:', error);
                this.loadDocCategories();
              }
            },
            error: (err: any) => {
              Swal.fire('Error', this.getCleanErrorMessage(err, 'Failed to delete Category. Please try again.'), 'error');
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
