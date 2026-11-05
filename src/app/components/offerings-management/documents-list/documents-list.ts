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
  DocumentRecord,
  DocumentCategory,
} from '../../../services/offerings.service';
import { AuthService } from '../../../services/auth';
import { CryptoHelper } from '../../../helpers/crypto-helper';
import { environment } from '../../../../environments/environment';

ModuleRegistry.registerModules([AllCommunityModule]);

@Component({
  selector: 'app-documents-list',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterLink, AgGridAngular],
  templateUrl: './documents-list.html',
  styleUrl: './documents-list.css',
})
export class DocumentsListComponent implements OnInit {
  readonly Math = Math;
  private readonly offeringsService = inject(OfferingsService);
  private readonly authService = inject(AuthService);
  private readonly cdr = inject(ChangeDetectorRef);

  private gridApi?: GridApi;
  @ViewChild('firstFormInput') firstFormInput?: ElementRef<HTMLInputElement>;
  selectedFileObject: File | null = null;

  rowHeight = 38;
  headerHeight = 30;

  defaultColDef: ColDef = {
    sortable: true,
    filter: true,
    resizable: true,
    minWidth: 80,
    flex: 0,
  };

  readonly documents = signal<DocumentRecord[]>([]);
  readonly docCategories = signal<DocumentCategory[]>([]);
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

  doc_autoid = 0;
  doc_id = '';
  doc_cat_select_id = 0;
  doc_cat_select_name = '';
  doc_title = '';
  doc_desc = '';
  doc_publish_date = '';
  doc_expiry_date = '';
  doc_link_type = 'external';
  doc_link_path = '';
  doc_size = '';
  doc_isactive = true;
  doc_added_by = 1;

  readonly colDefs: ColDef<DocumentRecord>[] = [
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
      field: 'document_id',
      headerName: 'DOCUMENT ID',
      width: 150,
      minWidth: 130,
      maxWidth: 180,
      cellRenderer: (params: ICellRendererParams<DocumentRecord>) => {
        const id = params.value || (params.data as any)?.DocumentId || '-';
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
      field: 'document_category_name',
      headerName: 'CATEGORY',
      width: 140,
      minWidth: 120,
      maxWidth: 160,
      cellRenderer: (params: ICellRendererParams<any>) => {
        const catName = params.value || (params.data as any)?.DocumentCategoryName || '-';

        return `
          <div style="display:flex;align-items:center;height:100%;">
            <span style="display:inline-block;padding:2px 8px;background:#f3e8ff;color:#7e22ce;border-radius:12px;font-size:11px;font-weight:600;">
              ${catName}( ${params.data?.DocumentCategoryId})
            </span>
          </div>
        `;
      },
    },
    {
      field: 'document_title',
      headerName: 'TITLE & SUMMARY',
      minWidth: 260,
      flex: 2,
      cellRenderer: (params: ICellRendererParams<DocumentRecord>) => {
        const title = params.value || (params.data as any)?.DocumentTitle || '-';
        return `
          <div style="display:flex;align-items:center;height:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px;font-weight:600;color:#0f172a;">
            ${title}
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
        return val ? this.formatDate(val) : 'No Expiry';
      },
    },

    {
      field: 'isactive',
      headerName: 'STATUS',
      width: 120,
      minWidth: 110,
      cellRenderer: (params: ICellRendererParams<DocumentRecord>) => {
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
          <button data-action="edit" title="Edit Document"
            style="display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:6px;border:1px solid #e2e8f0;background:#ffffff;color:#1c4587;cursor:pointer;transition:all 0.15s ease;">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
              <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path>
            </svg>
          </button>
          <button data-action="delete" title="Delete Document"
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

  readonly filteredDocuments = computed(() => {
    const q = this.searchText().trim().toLowerCase();
    const cat = this.selectedCategoryFilter();
    return this.documents().filter((item) => {
      const id = item.document_id || (item as any).DocumentId || '';
      const title = item.document_title || (item as any).DocumentTitle || '';
      const desc = item.document_description || (item as any).DocumentDescription || '';
      const catName = item.document_category_name || (item as any).DocumentCategoryName || '';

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

  readonly totalRecords = computed(() => this.filteredDocuments().length);
  readonly totalPages = computed(() => Math.ceil(this.totalRecords() / this.pageSize()) || 1);

  readonly pagedDocuments = computed(() => {
    const start = (this.currentPage() - 1) * this.pageSize();
    return this.filteredDocuments().slice(start, start + this.pageSize());
  });

  ngOnInit(): void {
    this.loadDocCategories();
    this.loadDocuments();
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
    console.log(data, 'dasta');

    if (data && typeof data === 'object' && !Array.isArray(data)) {
      const nested =
        data?.Data?.data ??
        data?.data?.data ??
        data?.Documents ??
        data?.documents ??
        data?.Document ??
        data?.records ??
        data?.Records ??
        data?.categories ??
        data?.Categories ??
        data?.data ??
        data?.Data;

      console.log(nested, 'nested');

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

  loadDocCategories(): void {
    const payload = {};
    const encPayload = CryptoHelper.encrypt(JSON.stringify(payload));
    this.offeringsService.GetDocumentsCategoriesListAPI(JSON.stringify(encPayload)).subscribe({
      next: (res: any) => {
        try {
          const rawList = this.parseApiData(res);

          const list = rawList.map((item: any) => ({
            ...item,
            document_category_id: Number(item.DocumentCategoryId ?? item.document_category_id ?? 0),
            DocumentCategoryId: Number(item.DocumentCategoryId ?? item.document_category_id ?? 0),
            document_category_name: String(
              item.DocumentCategoryName ??
                item.DocumentsCategoryName ??
                item.document_category_name ??
                '',
            ).trim(),
            DocumentCategoryName: String(
              item.DocumentCategoryName ??
                item.DocumentsCategoryName ??
                item.document_category_name ??
                '',
            ).trim(),
          }));
          this.docCategories.set(list);
          this.cdr.detectChanges();
        } catch (error) {
          console.error('Error handling document categories response:', error);
        }
      },
      error: (err: any) => {
        console.error('Failed to load document categories:', err);
      },
    });
  }

  loadDocuments(): void {
    this.isLoading.set(true);
    const payload = {};
    const encPayload = CryptoHelper.encrypt(JSON.stringify(payload));
    this.offeringsService.GetDocumentsListAPI(JSON.stringify(encPayload)).subscribe({
      next: (res: any) => {
        try {
          const rawList = this.parseApiData(res);
          const list = rawList.map((item: any) => {
            const autoid = Number(
              item.DocumentAutoId ?? item.document_autoid ?? item.id ?? item.Id ?? 0,
            );
            const docId = String(item.DocumentId ?? item.document_id ?? '').trim();
            const catId = Number(item.DocumentCategoryId ?? item.document_category_id ?? 0);
            const catName = String(
              item.DocumentCategoryName ??
                item.DocumentsCategoryName ??
                item.document_category_name ??
                '',
            ).trim();
            const title = String(item.DocumentTitle ?? item.document_title ?? '').trim();
            const desc = String(item.DocumentDescription ?? item.document_description ?? '').trim();
            const pubDate = item.PublishDate ?? item.publish_date ?? '';
            const expDate = item.ExpiryDate ?? item.expiry_date ?? '';
            const linkType = item.LinkType ?? item.link_type ?? 'external';
            const linkPath = item.LinkPath ?? item.link_path ?? '';
            const size = item.Size ?? item.size ?? '';
            const isActive =
              item.IsActive !== undefined
                ? Boolean(item.IsActive)
                : item.isactive !== undefined
                  ? Boolean(item.isactive)
                  : true;

            return {
              ...item,
              document_autoid: autoid,
              DocumentAutoId: autoid,
              document_id: docId,
              DocumentId: docId,
              document_category_id: catId,
              DocumentCategoryId: catId,
              document_category_name: catName,
              DocumentCategoryName: catName,
              document_title: title,
              DocumentTitle: title,
              document_description: desc,
              DocumentDescription: desc,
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
              isactive: isActive,
              IsActive: isActive,
            };
          });
          this.documents.set(list);
        } catch (error) {
          console.error('Error processing documents list response:', error);
          this.documents.set([]);
        } finally {
          this.isLoading.set(false);
          this.cdr.detectChanges();
          this.refreshGrid();
        }
      },
      error: (err: any) => {
        console.error('Failed to load documents:', err);
        this.documents.set([]);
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
      this.gridApi.setGridOption('rowData', [...this.pagedDocuments()]);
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
    const item = event.data as DocumentRecord;
    if (!item) return;

    const target = event.event?.target as Element | null;
    const button = target?.closest('button');
    if (!button) return;

    const action = button.getAttribute('data-action');
    if (action === 'edit') {
      this.openEditModal(item);
    } else if (action === 'delete') {
      this.deleteDocument(item);
    }
  }

  openAddModal(): void {
    this.isEditing.set(false);
    this.doc_autoid = 0;
    this.doc_id = '';
    const firstCat = this.docCategories()[0];
    this.doc_cat_select_id =
      firstCat?.document_category_id ?? (firstCat as any)?.DocumentCategoryId ?? 0;
    this.doc_cat_select_name =
      firstCat?.document_category_name ?? (firstCat as any)?.DocumentCategoryName ?? '';
    this.doc_title = '';
    this.doc_desc = '';
    this.doc_publish_date = new Date().toISOString().split('T')[0];
    this.doc_expiry_date = '';
    this.doc_link_type = 'external';
    this.doc_link_path = '';
    this.doc_size = '';
    this.doc_isactive = true;
    this.doc_added_by = 1;
    this.selectedFileObject = null;
    this.selectedFileName.set('');
    this.selectedFileSize.set('');
    this.isDragging.set(false);
    this.isUploadingFile.set(false);
    this.showModal.set(true);
    setTimeout(() => this.firstFormInput?.nativeElement?.focus(), 100);
  }

  openEditModal(doc: DocumentRecord): void {
    const autoid = doc.document_autoid ?? (doc as any).DocumentAutoId ?? (doc as any).id ?? 0;
    this.isEditing.set(true);
    this.doc_autoid = autoid;
    this.doc_id = doc.document_id || (doc as any).DocumentId || '';
    this.doc_cat_select_id = doc.document_category_id ?? (doc as any).DocumentCategoryId ?? 0;
    this.doc_cat_select_name =
      doc.document_category_name || (doc as any).DocumentCategoryName || '';
    this.doc_title = doc.document_title || (doc as any).DocumentTitle || '';
    this.doc_desc = doc.document_description || (doc as any).DocumentDescription || '';
    const rawPub = doc.publish_date || (doc as any).PublishDate;
    this.doc_publish_date = rawPub ? rawPub.split('T')[0] : '';
    const rawExp = doc.expiry_date || (doc as any).ExpiryDate;
    this.doc_expiry_date = rawExp ? rawExp.split('T')[0] : '';
    this.doc_link_type = doc.link_type || (doc as any).LinkType || 'external';
    this.doc_link_path = doc.link_path || (doc as any).LinkPath || '';
    this.doc_size = doc.size || (doc as any).Size || '';
    this.doc_isactive = doc.isactive ?? (doc as any).IsActive ?? true;
    this.doc_added_by = doc.added_by ?? (doc as any).AddedBy ?? 1;

    this.isDragging.set(false);
    this.isUploadingFile.set(false);
    this.selectedFileObject = null;
    if (this.doc_link_path) {
      const parts = this.doc_link_path.split('/');
      this.selectedFileName.set(parts[parts.length - 1] || this.doc_link_path);
    } else {
      this.selectedFileName.set('');
    }
    this.selectedFileSize.set(this.doc_size);

    this.showModal.set(true);
    setTimeout(() => this.firstFormInput?.nativeElement?.focus(), 100);

    if (autoid) {
      const payload = { document_autoid: autoid };
      const encPayload = CryptoHelper.encrypt(JSON.stringify(payload));
      this.offeringsService.GetDocumentsByAutoIdAPI(JSON.stringify(encPayload)).subscribe({
        next: (res: any) => {
          try {
            const list = this.parseApiData(res);
            const detail = Array.isArray(list) && list[0] ? list[0] : res?.data || res;
            if (detail && typeof detail === 'object') {
              this.doc_id = detail.document_id || detail.DocumentId || this.doc_id;
              this.doc_cat_select_id =
                detail.document_category_id ?? detail.DocumentCategoryId ?? this.doc_cat_select_id;
              this.doc_cat_select_name =
                detail.document_category_name ||
                detail.DocumentCategoryName ||
                this.doc_cat_select_name;
              this.doc_title = detail.document_title || detail.DocumentTitle || this.doc_title;
              this.doc_desc =
                detail.document_description || detail.DocumentDescription || this.doc_desc;
              const p = detail.publish_date || detail.PublishDate;
              if (p) this.doc_publish_date = p.split('T')[0];
              const e = detail.expiry_date || detail.ExpiryDate;
              if (e) this.doc_expiry_date = e.split('T')[0];
              this.doc_link_type = detail.link_type || detail.LinkType || this.doc_link_type;
              this.doc_link_path = detail.link_path || detail.LinkPath || this.doc_link_path;
              this.doc_size = detail.size || detail.Size || this.doc_size;
              this.doc_isactive = detail.isactive ?? detail.IsActive ?? this.doc_isactive;
              this.doc_added_by = detail.added_by ?? detail.AddedBy ?? this.doc_added_by;

              if (this.doc_link_path) {
                const parts = this.doc_link_path.split('/');
                this.selectedFileName.set(parts[parts.length - 1] || this.doc_link_path);
              }
              this.selectedFileSize.set(this.doc_size);
              this.cdr.detectChanges();
            }
          } catch (error) {
            console.error('Error processing document by ID response:', error);
          }
        },
        error: (err: any) => {
          console.error('Failed to get document details by ID:', err);
        },
      });
    }
  }

  closeModal(): void {
    this.showModal.set(false);
  }

  onDocCategorySelect(catId: any): void {
    console.log(catId, 'catid');

    const id = Number(catId);
    this.doc_cat_select_id = id;
    const found = this.docCategories().find(
      (c) => (c.document_category_id ?? (c as any).DocumentCategoryId) === id,
    );
    if (found) {
      this.doc_cat_select_name =
        found.document_category_name || (found as any).DocumentCategoryName || '';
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

  processFile(file: File): void {
    if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') {
      Swal.fire('Invalid File Type', 'Please upload a PDF file (.pdf)', 'warning');
      return;
    }
    let sizeStr = '';
    if (file.size < 1024 * 1024) {
      sizeStr = `${(file.size / 1024).toFixed(1)} KB`;
    } else {
      sizeStr = `${(file.size / (1024 * 1024)).toFixed(2)} MB`;
    }
    this.selectedFileObject = file;
    this.selectedFileName.set(file.name);
    this.selectedFileSize.set(sizeStr);
    this.doc_size = sizeStr;

    // Send form data in file key to endpoint /api/Images/UploadLFile
    const formData = new FormData();
    formData.append('file', file);

    this.isUploadingFile.set(true);
    this.cdr.detectChanges();

    this.offeringsService.UploadLFileAPI(formData).subscribe({
      next: (res: any) => {
        try {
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

          if (!uploadedPath || typeof uploadedPath !== 'string') {
            uploadedPath = `assets/pdfs/${file.name}`;
          }

          this.doc_link_path = uploadedPath;
          this.doc_link_type = 'file';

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
          this.doc_link_path = `assets/pdfs/${file.name}`;
          this.doc_link_type = 'file';
          this.cdr.detectChanges();
        }
      },
      error: (err: any) => {
        this.isUploadingFile.set(false);
        this.doc_link_path = `assets/pdfs/${file.name}`;
        this.doc_link_type = 'file';
        Swal.fire({
          icon: 'info',
          title: 'File Attached',
          text: `"${file.name}" attached as local reference.`,
          timer: 1500,
          showConfirmButton: false,
        });
        this.cdr.detectChanges();
      },
    });
  }

  removeFile(fileInput?: HTMLInputElement): void {
    this.selectedFileObject = null;
    this.selectedFileName.set('');
    this.selectedFileSize.set('');
    this.doc_size = '';
    this.doc_link_path = '';
    if (fileInput) {
      fileInput.value = '';
    }
    this.cdr.detectChanges();
  }

  getPDFUrl(path?: string): string {
    const targetPath = (path || this.doc_link_path || '').trim();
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
    const targetPath = (path || this.doc_link_path || '').trim();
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

  saveDocument(): void {
    if (!this.doc_id.trim() || !this.doc_title.trim()) {
      Swal.fire('Validation Error', 'Document ID and Title are required!', 'warning');
      return;
    }

    if (this.doc_link_type === 'file' || this.doc_link_type === 'File') {
      if (!this.doc_link_path.trim() && !this.selectedFileName()) {
        Swal.fire('Validation Error', 'Please upload a PDF file!', 'warning');
        return;
      }
    } else {
      if (!this.doc_link_path.trim()) {
        Swal.fire('Validation Error', 'Link / Path URL is required!', 'warning');
        return;
      }
    }

    const user = this.authService.getCurrentUser();
    const userId =
      Number(user?.userautoid ?? user?.userautoId ?? user?.id ?? user?.userId ?? 1) || 1;

    const payload: DocumentRecord = {
      document_autoid: this.doc_autoid,
      document_id: this.doc_id.trim(),
      document_category_id: Number(this.doc_cat_select_id),
      document_category_name: this.doc_cat_select_name,
      document_title: this.doc_title.trim(),
      document_description: this.doc_desc.trim(),
      publish_date: this.doc_publish_date
        ? new Date(this.doc_publish_date).toISOString()
        : new Date().toISOString(),
      expiry_date: this.doc_expiry_date ? new Date(this.doc_expiry_date).toISOString() : null,
      link_type: this.doc_link_type,
      link_path: this.doc_link_path.trim(),
      added_by: this.doc_autoid === 0 ? userId || 1 : this.doc_added_by || userId || 1,
      updated_by: this.doc_autoid === 0 ? 0 : userId || 1,
      isactive: this.doc_isactive,
    };
    console.log(payload, 'document payload');

    const encPayload = CryptoHelper.encrypt(JSON.stringify(payload));

    this.offeringsService.AddUpdateDocumentsAPI(JSON.stringify(encPayload)).subscribe({
      next: () => {
        try {
          Swal.fire({
            icon: 'success',
            title: this.doc_autoid === 0 ? 'Document Added' : 'Document Updated',
            text: `Document "${payload.document_title}" saved successfully!`,
            timer: 1600,
            showConfirmButton: false,
          });
          this.closeModal();
          this.loadDocuments();
        } catch (error) {
          console.error('Error handling save document response:', error);
          this.closeModal();
          this.loadDocuments();
        }
      },
      error: (err: any) => {
        Swal.fire('Error', this.getCleanErrorMessage(err, 'Failed to save Document. Please try again.'), 'error');
      },
    });
  }

  deleteDocument(doc: DocumentRecord): void {
    const autoid = doc.document_autoid ?? (doc as any).DocumentAutoId ?? (doc as any).id;
    const title = doc.document_title || (doc as any).DocumentTitle || 'Document';

    Swal.fire({
      title: 'Delete Document?',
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
        this.offeringsService.InactiveDocumentAPI(autoid, JSON.stringify(encPayload)).subscribe({
          next: () => {
            try {
              Swal.fire('Deleted!', 'Document removed.', 'success');
              this.loadDocuments();
            } catch (error) {
              console.error('Error handling delete document response:', error);
              this.loadDocuments();
            }
          },
          error: (err: any) => {
            Swal.fire('Error', this.getCleanErrorMessage(err, 'Failed to delete Document. Please try again.'), 'error');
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
