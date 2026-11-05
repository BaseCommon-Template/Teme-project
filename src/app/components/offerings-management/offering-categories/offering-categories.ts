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
import { OfferingsService, OfferingCategory } from '../../../services/offerings.service';
import { AuthService } from '../../../services/auth';
import { CryptoHelper } from '../../../helpers/crypto-helper';

ModuleRegistry.registerModules([AllCommunityModule]);

@Component({
  selector: 'app-offering-categories',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterLink, AgGridAngular],
  templateUrl: './offering-categories.html',
  styleUrl: './offering-categories.css',
})
export class OfferingCategoriesComponent implements OnInit {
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

  readonly categories = signal<OfferingCategory[]>([]);
  readonly searchText = signal<string>('');
  readonly pageSize = signal<number>(10);
  readonly currentPage = signal<number>(1);
  readonly isLoading = signal<boolean>(false);

  // Modal State & Fields
  readonly showModal = signal<boolean>(false);
  readonly isEditing = signal<boolean>(false);

  cat_id = 0;
  cat_mongo_id = '';
  cat_name = '';
  cat_desc = '';
  cat_seq = 1;
  cat_isactive = true;

  readonly colDefs: ColDef<OfferingCategory>[] = [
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
      cellRenderer: (params: ICellRendererParams<OfferingCategory>) => {
        const seq = params.data?.SequenceNo ?? params.data?.sequence_no ?? params.value ?? 1;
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
      field: 'offerings_category_name',
      headerName: 'CATEGORY NAME',
      minWidth: 200,
      flex: 1.4,
      cellRenderer: (params: ICellRendererParams<OfferingCategory>) => {
        const name =
          params.data?.OfferingsCategoryName ??
          params.data?.offerings_category_name ??
          params.value ??
          '-';
        return `
          <div style="display:flex;align-items:center;height:100%;font-weight:700;color:#0f172a;">
            ${name}
          </div>
        `;
      },
    },
    {
      field: 'offerings_category_description',
      headerName: 'DESCRIPTION',
      minWidth: 240,
      flex: 2,
      cellRenderer: (params: ICellRendererParams<OfferingCategory>) => {
        const desc =
          params.data?.OfferingsCategoryDescription ??
          params.data?.offerings_category_description ??
          params.value ??
          '-';
        return `
          <div style="display:flex;align-items:center;height:100%;color:#475569;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
            ${desc}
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
      cellRenderer: (params: ICellRendererParams<OfferingCategory>) => {
        const isActive =
          params.data?.IsActive !== undefined
            ? Boolean(params.data.IsActive)
            : params.data?.isactive !== undefined
              ? Boolean(params.data.isactive)
              : params.value !== undefined
                ? Boolean(params.value)
                : true;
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

  readonly filteredCategories = computed(() => {
    let list = this.categories();
    const query = this.searchText().trim().toLowerCase();
    if (query) {
      list = list.filter((c) => {
        const name = (c.OfferingsCategoryName || c.offerings_category_name || '').toLowerCase();
        const desc = (
          c.OfferingsCategoryDescription ||
          c.offerings_category_description ||
          ''
        ).toLowerCase();
        return name.includes(query) || desc.includes(query);
      });
    }
    return list;
  });

  readonly totalRecords = computed(() => this.filteredCategories().length);
  readonly totalPages = computed(() => Math.ceil(this.totalRecords() / this.pageSize()) || 1);

  readonly pagedCategories = computed(() => {
    const start = (this.currentPage() - 1) * this.pageSize();
    return this.filteredCategories().slice(start, start + this.pageSize());
  });

  ngOnInit(): void {
    this.loadCategories();
  }

  private normalizeCategory(item: any): OfferingCategory {
    if (!item || typeof item !== 'object') {
      return {} as OfferingCategory;
    }
    const catId = Number(item.OfferingCategoryId ?? item.offering_category_id ?? 0);
    const catName = String(
      item.OfferingsCategoryName ?? item.OfferingCategoryName ?? item.offerings_category_name ?? '',
    ).trim();
    const catDesc = String(
      item.OfferingsCategoryDescription ??
        item.OfferingCategoryDescription ??
        item.offerings_category_description ??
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
      offering_category_id: catId,
      OfferingCategoryId: catId,
      offerings_category_name: catName,
      OfferingsCategoryName: catName,
      offerings_category_description: catDesc,
      OfferingsCategoryDescription: catDesc,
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
    this.isLoading.set(true);
    const payload = {};
    const encPayload = CryptoHelper.encrypt(JSON.stringify(payload));
    this.offeringsService.GetOfferingsCategoriesListAPI(JSON.stringify(encPayload)).subscribe({
      next: (res: any) => {
        try {
          const rawList = this.parseApiData(res);
          console.log(rawList, 'rawList');
          const list = rawList.map((item: any) => this.normalizeCategory(item));
          this.categories.set(list);
        } catch (error) {
          console.error('Error processing offering categories response:', error);
          this.categories.set([]);
        } finally {
          this.isLoading.set(false);
          this.cdr.detectChanges();
          this.refreshGrid();
        }
      },
      error: (err: any) => {
        console.error('Failed to load offering categories:', err);
        this.categories.set([]);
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
      this.gridApi.setGridOption('rowData', [...this.pagedCategories()]);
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
    const item = event.data as OfferingCategory;
    if (!item) return;

    const target = event.event?.target as Element | null;
    const button = target?.closest('button');
    if (!button) return;

    const action = button.getAttribute('data-action');
    if (action === 'edit') {
      this.openEditModal(item);
    } else if (action === 'delete') {
      this.deleteCategory(item);
    }
  }

  openAddModal(): void {
    this.isEditing.set(false);
    this.cat_id = 0;
    this.cat_mongo_id = '';
    this.cat_name = '';
    this.cat_desc = '';
    this.cat_seq = this.categories().length + 1;
    this.cat_isactive = true;
    this.showModal.set(true);
    setTimeout(() => this.firstFormInput?.nativeElement?.focus(), 100);
  }

  openEditModal(cat: OfferingCategory): void {
    const id = Number(cat.OfferingCategoryId ?? cat.offering_category_id ?? 0);
    const mongoId = String(cat.Id ?? cat.id ?? '');
    this.isEditing.set(true);
    this.cat_id = id;
    this.cat_mongo_id = mongoId;
    this.cat_name = cat.OfferingsCategoryName || cat.offerings_category_name || '';
    this.cat_desc = cat.OfferingsCategoryDescription || cat.offerings_category_description || '';
    this.cat_seq = Number(cat.SequenceNo ?? cat.sequence_no ?? 1);
    this.cat_isactive =
      cat.IsActive !== undefined
        ? Boolean(cat.IsActive)
        : cat.isactive !== undefined
          ? Boolean(cat.isactive)
          : true;
    this.showModal.set(true);
    setTimeout(() => this.firstFormInput?.nativeElement?.focus(), 100);

    if (id || mongoId) {
      const payload = {
        offering_category_id: id,
        OfferingCategoryId: id,
        Id: mongoId,
        id: mongoId,
      };
      const encPayload = CryptoHelper.encrypt(JSON.stringify(payload));
      this.offeringsService
        .GetOfferingsCategoriesByOfferingCategoryIdAPI(JSON.stringify(encPayload))
        .subscribe({
          next: (res: any) => {
            try {
              const list = this.parseApiData(res);
              const raw =
                Array.isArray(list) && list[0] ? list[0] : (res?.Data?.data ?? res?.data?.data ?? res);
              if (raw && typeof raw === 'object') {
                const detail = this.normalizeCategory(raw);
                this.cat_name = detail.OfferingsCategoryName || this.cat_name;
                this.cat_desc = detail.OfferingsCategoryDescription || this.cat_desc;
                this.cat_seq = detail.SequenceNo ?? this.cat_seq;
                this.cat_isactive = detail.IsActive ?? this.cat_isactive;
                this.cdr.detectChanges();
              }
            } catch (error) {
              console.error('Error processing offering category details response:', error);
            }
          },
          error: (err: any) => {
            console.error('Failed to get offering category details by ID:', err);
          },
        });
    }
  }

  closeModal(): void {
    this.showModal.set(false);
  }

  saveCategory(): void {
    if (!this.cat_name.trim()) {
      Swal.fire('Validation Error', 'Category Name is required!', 'warning');
      return;
    }

    const user = this.authService.getCurrentUser();
    const userId = user?.userautoid;

    const payload: any = {
      offering_category_id: this.cat_id,
      created_by: userId,
      updated_by: this.cat_id === 0 ? 0 : userId,
      offerings_category_name: this.cat_name.trim(),
      offerings_category_description: this.cat_desc.trim(),
      sequence_no: Number(this.cat_seq) || 1,
      isactive: this.cat_isactive,
    };
    const encPayload = CryptoHelper.encrypt(JSON.stringify(payload));

    this.offeringsService.AddUpdateOfferingsCategoriesAPI(JSON.stringify(encPayload)).subscribe({
      next: () => {
        try {
          Swal.fire({
            icon: 'success',
            title: this.cat_id === 0 ? 'Category Added' : 'Category Updated',
            text: `Category "${payload.OfferingsCategoryName}" saved successfully!`,
            timer: 1600,
            showConfirmButton: false,
          });
          this.closeModal();
          this.loadCategories();
        } catch (error) {
          console.error('Error handling save category response:', error);
          this.closeModal();
          this.loadCategories();
        }
      },
      error: (err: any) => {
        Swal.fire('Error', this.getCleanErrorMessage(err, 'Failed to save Category. Please try again.'), 'error');
      },
    });
  }

  deleteCategory(cat: OfferingCategory): void {
    const id = cat.OfferingCategoryId ?? cat.offering_category_id ?? cat.Id ?? cat.id;
    const name = cat.OfferingsCategoryName || cat.offerings_category_name || 'this Category';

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
          .InactiveOfferingCategoryAPI(id, JSON.stringify(encPayload))
          .subscribe({
            next: () => {
              try {
                Swal.fire('Deleted!', 'Category removed.', 'success');
                this.loadCategories();
              } catch (error) {
                console.error('Error handling delete category response:', error);
                this.loadCategories();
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
