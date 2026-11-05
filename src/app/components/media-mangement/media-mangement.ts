import { Component, OnInit, ChangeDetectorRef, inject, signal, computed } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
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
  MediaManagementService,
  PhotoGalleryItem,
  PhotoGalleryImageItem,
  VideoGalleryItem,
} from '../../services/media/media-mangement';
import { CryptoHelper } from '../../helpers/crypto-helper';

ModuleRegistry.registerModules([AllCommunityModule]);

@Component({
  selector: 'app-media-mangement',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterLink, AgGridAngular],
  templateUrl: './media-mangement.html',
  styleUrl: './media-mangement.css',
})
export class MediaMangement implements OnInit {
  private readonly mediaService = inject(MediaManagementService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly sanitizer = inject(DomSanitizer);

  readonly Math = Math;

  // Active Tab: 'photos' or 'videos'
  readonly activeTab = signal<'photos' | 'videos'>('photos');

  // =========================================================================
  // PHOTO GALLERY STATE
  // =========================================================================
  private photoGridApi?: GridApi;
  readonly photoGalleries = signal<PhotoGalleryItem[]>([]);
  readonly photoSearchText = signal<string>('');
  readonly photoStatusFilter = signal<string>('All');
  readonly photoPageSize = signal<number>(10);
  readonly photoCurrentPage = signal<number>(1);
  readonly photoTotalRecords = signal<number>(0);
  readonly photoIsLoading = signal<boolean>(false);

  // Photo Modal
  readonly showPhotoModal = signal<boolean>(false);
  readonly isEditingPhoto = signal<boolean>(false);
  readonly isSavingPhoto = signal<boolean>(false);
  readonly isUploadingCover = signal<boolean>(false);

  // View Photos Lightbox Modal
  readonly showViewPhotosModal = signal<boolean>(false);
  readonly viewingGallery = signal<PhotoGalleryItem | null>(null);

  // Photo Form Fields
  photo_autoid = 0;
  photo_title = '';
  photo_main_image = '';
  photo_status = true;
  photo_gallery_images: Array<{
    image_title: string;
    image_path: string;
    isUploading?: boolean;
  }> = [];

  // =========================================================================
  // VIDEO GALLERY STATE
  // =========================================================================
  private videoGridApi?: GridApi;
  readonly videoGalleries = signal<VideoGalleryItem[]>([]);
  readonly videoSearchText = signal<string>('');
  readonly videoSourceFilter = signal<string>('All');
  readonly videoStatusFilter = signal<string>('All');
  readonly videoPageSize = signal<number>(10);
  readonly videoCurrentPage = signal<number>(1);
  readonly videoTotalRecords = signal<number>(0);
  readonly videoIsLoading = signal<boolean>(false);

  // Video Modal
  readonly showVideoModal = signal<boolean>(false);
  readonly isEditingVideo = signal<boolean>(false);
  readonly isSavingVideo = signal<boolean>(false);
  readonly isUploadingVideo = signal<boolean>(false);

  // Video Preview Modal
  readonly showVideoPreviewModal = signal<boolean>(false);
  readonly previewingVideo = signal<VideoGalleryItem | null>(null);

  getMediaUrl(path: string): string {
    return this.mediaService.getMediaUrl(path);
  }

  getEmbedUrl(link: string): string {
    if (!link) return '';
    if (link.includes('youtube.com/watch?v=')) {
      const videoId = link.split('v=')[1]?.split('&')[0];
      return `https://www.youtube.com/embed/${videoId}`;
    }
    if (link.includes('youtu.be/')) {
      const videoId = link.split('youtu.be/')[1]?.split('?')[0];
      return `https://www.youtube.com/embed/${videoId}`;
    }
    return link;
  }

  getSafeEmbedUrl(link: string): SafeResourceUrl {
    const raw = this.getEmbedUrl(link);
    return this.sanitizer.bypassSecurityTrustResourceUrl(raw);
  }

  readonly previewVideoUrl = computed(() => {
    const v = this.previewingVideo();
    if (!v || !v.video_link) return '';
    return this.getMediaUrl(v.video_link);
  });

  readonly isYouTubePreview = computed(() => {
    const v = this.previewingVideo();
    if (!v || !v.video_link) return false;
    return this.getEmbedUrl(v.video_link).includes('youtube.com/embed/');
  });

  readonly safeYouTubeEmbedUrl = computed(() => {
    const v = this.previewingVideo();
    if (!v || !v.video_link) return '';
    return this.getSafeEmbedUrl(v.video_link);
  });

  // Video Form Fields
  video_autoid = 0;
  video_title = '';
  video_source_type = 1; // 1 = YouTube/Link, 2 = Uploaded Video
  video_link = '';
  video_status = true;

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

  // =========================================================================
  // GRID COLUMN DEFINITIONS
  // =========================================================================

  readonly photoColDefs: ColDef<PhotoGalleryItem>[] = [
    {
      headerName: 'SR. NO.',
      width: 80,
      maxWidth: 90,
      flex: 0,
      valueGetter: (params) => {
        const index = params.node?.rowIndex ?? 0;
        return (this.photoCurrentPage() - 1) * this.photoPageSize() + index + 1;
      },
      cellStyle: { display: 'flex', alignItems: 'center', justifyContent: 'center' },
    },
    {
      headerName: 'COVER IMAGE',
      width: 110,
      flex: 0,
      cellRenderer: (params: ICellRendererParams<PhotoGalleryItem>) => {
        const imgUrl = params.data?.main_image || params.data?.MainImage;
        if (!imgUrl) return '<span style="color:#94a3b8; font-size:11px;">No Cover</span>';
        const fullUrl = this.getMediaUrl(imgUrl);
        return `
          <div style="display:flex; align-items:center; height:100%;">
            <img src="${fullUrl}" alt="cover" style="width:40px; height:32px; object-fit:cover; border-radius:4px; border:1px solid #cbd5e1; cursor:pointer;" onerror="this.src='assets/images/default-image.png'" />
          </div>
        `;
      },
    },
    {
      headerName: 'GALLERY TITLE',
      field: 'gallery_title',
      valueGetter: (params) =>
        params.data?.gallery_title || params.data?.GalleryTitle || '-',
      minWidth: 200,
      flex: 2,
      cellRenderer: (params: ICellRendererParams<PhotoGalleryItem>) => {
        return `<span style="font-weight:600; color:#1e293b;">${params.value || '-'}</span>`;
      },
    },
    {
      headerName: 'IMAGES',
      width: 130,
      flex: 0,
      cellRenderer: (params: ICellRendererParams<PhotoGalleryItem>) => {
        const rawImgs =
          params.data?.gallery_images || params.data?.GalleryImages;
        const count = Array.isArray(rawImgs) ? rawImgs.length : 0;
        return `
          <button type="button" class="view-photos-btn" data-action="view-photos" style="background:#e0f2fe; color:#0369a1; border:none; padding:3px 10px; border-radius:12px; font-size:11px; font-weight:700; cursor:pointer;">
            📷 ${count} Photos
          </button>
        `;
      },
    },
    {
      headerName: 'STATUS',
      field: 'status',
      width: 120,
      flex: 0,
      valueGetter: (params) =>
        params.data?.status !== undefined
          ? params.data.status
          : params.data?.Status !== undefined
            ? params.data.Status
            : true,
      cellRenderer: (params: ICellRendererParams<PhotoGalleryItem>) => {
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
      width: 140,
      maxWidth: 160,
      flex: 0,
      sortable: false,
      filter: false,
      cellRenderer: () => {
        return `
          <div style="display:flex; align-items:center; gap:8px; height:100%;">
            <button type="button" data-action="edit" title="Edit Gallery" style="background:#f1f5f9; border:1px solid #cbd5e1; border-radius:4px; padding:3px 8px; cursor:pointer; font-size:12px;">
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

  readonly videoColDefs: ColDef<VideoGalleryItem>[] = [
    {
      headerName: 'SR. NO.',
      width: 80,
      maxWidth: 90,
      flex: 0,
      valueGetter: (params) => {
        const index = params.node?.rowIndex ?? 0;
        return (this.videoCurrentPage() - 1) * this.videoPageSize() + index + 1;
      },
      cellStyle: { display: 'flex', alignItems: 'center', justifyContent: 'center' },
    },
    {
      headerName: 'VIDEO TITLE',
      field: 'video_title',
      valueGetter: (params) =>
        params.data?.video_title || params.data?.VideoTitle || '-',
      minWidth: 220,
      flex: 2,
      cellRenderer: (params: ICellRendererParams<VideoGalleryItem>) => {
        return `<span style="font-weight:600; color:#1e293b;">${params.value || '-'}</span>`;
      },
    },
    {
      headerName: 'SOURCE TYPE',
      field: 'video_source_type',
      width: 160,
      flex: 0,
      valueGetter: (params) =>
        Number(
          params.data?.video_source_type ??
            params.data?.VideoSourceType ??
            1,
        ),
      cellRenderer: (params: ICellRendererParams<VideoGalleryItem>) => {
        const type = Number(params.value);
        if (type === 1) {
          return `<span style="background:#fef3c7; color:#b45309; padding:3px 8px; border-radius:10px; font-size:11px; font-weight:700;">▶ YouTube / URL</span>`;
        }
        return `<span style="background:#e0e7ff; color:#4338ca; padding:3px 8px; border-radius:10px; font-size:11px; font-weight:700;">📁 Uploaded Video</span>`;
      },
    },
    {
      headerName: 'VIDEO LINK / PREVIEW',
      field: 'video_link',
      minWidth: 200,
      flex: 1,
      valueGetter: (params) =>
        params.data?.video_link || params.data?.VideoLink || '',
      cellRenderer: (params: ICellRendererParams<VideoGalleryItem>) => {
        const link = params.value;
        if (!link) return '<span style="color:#94a3b8; font-size:11px;">No Link</span>';
        return `
          <button type="button" data-action="preview-video" style="background:#f8fafc; border:1px solid #cbd5e1; border-radius:4px; padding:3px 10px; font-size:11px; font-weight:600; color:#0f766e; cursor:pointer;">
            🎬 Watch Video
          </button>
        `;
      },
    },
    {
      headerName: 'STATUS',
      field: 'status',
      width: 120,
      flex: 0,
      valueGetter: (params) =>
        params.data?.status !== undefined
          ? params.data.status
          : params.data?.Status !== undefined
            ? params.data.Status
            : true,
      cellRenderer: (params: ICellRendererParams<VideoGalleryItem>) => {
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
      width: 140,
      maxWidth: 160,
      flex: 0,
      sortable: false,
      filter: false,
      cellRenderer: () => {
        return `
          <div style="display:flex; align-items:center; gap:8px; height:100%;">
            <button type="button" data-action="edit" title="Edit Video" style="background:#f1f5f9; border:1px solid #cbd5e1; border-radius:4px; padding:3px 8px; cursor:pointer; font-size:12px;">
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

  // Filtered Computed Lists for client-side quick filter
  readonly filteredPhotoGalleries = computed(() => {
    let list = this.photoGalleries();
    const query = this.photoSearchText().toLowerCase().trim();
    const status = this.photoStatusFilter();

    if (query) {
      list = list.filter((item) => item.gallery_title?.toLowerCase().includes(query));
    }
    if (status !== 'All') {
      const active = status === 'Active';
      list = list.filter((item) => Boolean(item.status) === active);
    }
    return list;
  });

  readonly filteredVideoGalleries = computed(() => {
    let list = this.videoGalleries();
    const query = this.videoSearchText().toLowerCase().trim();
    const sourceType = this.videoSourceFilter();
    const status = this.videoStatusFilter();

    if (query) {
      list = list.filter((item) => item.video_title?.toLowerCase().includes(query));
    }
    if (sourceType !== 'All') {
      const typeNum = Number(sourceType);
      list = list.filter((item) => Number(item.video_source_type) === typeNum);
    }
    if (status !== 'All') {
      const active = status === 'Active';
      list = list.filter((item) => Boolean(item.status) === active);
    }
    return list;
  });

  ngOnInit(): void {
    this.loadPhotoGalleries();
    this.loadVideoGalleries();
  }

  setTab(tab: 'photos' | 'videos'): void {
    this.activeTab.set(tab);
    if (tab === 'photos') {
      setTimeout(() => this.photoGridApi?.sizeColumnsToFit(), 100);
    } else {
      setTimeout(() => this.videoGridApi?.sizeColumnsToFit(), 100);
    }
  }

  // =========================================================================
  // PHOTO GALLERY OPERATIONS
  // =========================================================================

  onPhotoGridReady(params: GridReadyEvent): void {
    this.photoGridApi = params.api;
    params.api.sizeColumnsToFit();
  }

  loadPhotoGalleries(): void {
    this.photoIsLoading.set(true);
    this.mediaService.getPhotoGalleryList(this.photoCurrentPage(), this.photoPageSize()).subscribe({
      next: (res) => {
        this.photoIsLoading.set(false);
        const records = res?.records || [];
        this.photoGalleries.set(records);
        this.photoTotalRecords.set(res?.totalRecords || records.length);
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.photoIsLoading.set(false);
        console.error('[MediaComponent] Error loading photo galleries:', err);
        this.cdr.detectChanges();
      },
    });
  }

  onPhotoCellClicked(event: CellClickedEvent<PhotoGalleryItem>): void {
    const action = (event.event?.target as HTMLElement)?.getAttribute('data-action');
    if (!action || !event.data) return;

    if (action === 'edit') {
      this.openEditPhotoModal(event.data);
    } else if (action === 'delete' || action === 'toggle-status') {
      this.togglePhotoStatus(event.data);
    } else if (action === 'view-photos') {
      this.viewingGallery.set(event.data);
      this.showViewPhotosModal.set(true);
    }
  }

  openAddPhotoModal(): void {
    this.photo_autoid = 0;
    this.photo_title = '';
    this.photo_main_image = '';
    this.photo_status = true;
    this.photo_gallery_images = [];
    this.isEditingPhoto.set(false);
    this.showPhotoModal.set(true);
  }

  openEditPhotoModal(item: PhotoGalleryItem): void {
    const autoid = Number(item.gallery_autoid ?? item.GalleryAutoId ?? 0);
    this.photoIsLoading.set(true);
    this.mediaService.getPhotoGalleryByAutoId(autoid).subscribe({
      next: (fullItem) => {
        this.photoIsLoading.set(false);
        const data = fullItem || item;
        this.photo_autoid = Number(data.gallery_autoid ?? data.GalleryAutoId ?? autoid);
        this.photo_title = data.gallery_title ?? data.GalleryTitle ?? '';
        this.photo_main_image = data.main_image ?? data.MainImage ?? '';
        this.photo_status =
          data.status !== undefined
            ? Boolean(data.status)
            : data.Status !== undefined
              ? Boolean(data.Status)
              : true;
        const rawImgs = data.gallery_images || data.GalleryImages;
        this.photo_gallery_images = Array.isArray(rawImgs)
          ? rawImgs.map((img: any) => ({
              image_title: img.image_title ?? img.ImageTitle ?? '',
              image_path: img.image_path ?? img.ImagePath ?? '',
            }))
          : [];
        this.isEditingPhoto.set(true);
        this.showPhotoModal.set(true);
        this.cdr.detectChanges();
      },
      error: () => {
        this.photoIsLoading.set(false);
        this.photo_autoid = autoid;
        this.photo_title = item.gallery_title ?? item.GalleryTitle ?? '';
        this.photo_main_image = item.main_image ?? item.MainImage ?? '';
        this.photo_status =
          item.status !== undefined
            ? Boolean(item.status)
            : item.Status !== undefined
              ? Boolean(item.Status)
              : true;
        const rawImgs = item.gallery_images || item.GalleryImages;
        this.photo_gallery_images = Array.isArray(rawImgs)
          ? rawImgs.map((img: any) => ({
              image_title: img.image_title ?? img.ImageTitle ?? '',
              image_path: img.image_path ?? img.ImagePath ?? '',
            }))
          : [];
        this.isEditingPhoto.set(true);
        this.showPhotoModal.set(true);
        this.cdr.detectChanges();
      },
    });
  }

  closePhotoModal(): void {
    this.showPhotoModal.set(false);
  }

  closeViewPhotosModal(): void {
    this.showViewPhotosModal.set(false);
    this.viewingGallery.set(null);
  }

  addGalleryImageSlot(): void {
    this.photo_gallery_images.push({
      image_title: '',
      image_path: '',
    });
  }

  removeGalleryImageSlot(index: number): void {
    this.photo_gallery_images.splice(index, 1);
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
      return raw?.filePath ?? raw?.filepath ?? raw?.url ?? raw?.link_path ?? raw?.path ?? fallback;
    }
    return fallback;
  }

  onCoverImageSelected(event: any): void {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      Swal.fire(
        'Invalid File',
        'Please select a valid image file (.jpg, .jpeg, .png, .webp)',
        'warning',
      );
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    this.isUploadingCover.set(true);
    this.mediaService.UploadLFileAPI(formData).subscribe({
      next: (res: any) => {
        this.isUploadingCover.set(false);
        const path = this.extractUploadedPath(res, `assets/images/${file.name}`);
        if (path) {
          this.photo_main_image = path;
          Swal.fire({
            icon: 'success',
            title: 'Uploaded!',
            text: 'Cover image uploaded successfully.',
            timer: 1500,
            showConfirmButton: false,
          });
        }
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.isUploadingCover.set(false);
        console.error('Failed to upload cover image:', err);
        Swal.fire('Upload Failed', 'Could not upload cover image to server.', 'error');
        this.cdr.detectChanges();
      },
    });
  }

  onSubImageSelected(event: any, index: number): void {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      Swal.fire('Invalid File', 'Please select an image file', 'warning');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    this.photo_gallery_images[index].isUploading = true;
    this.mediaService.UploadLFileAPI(formData).subscribe({
      next: (res: any) => {
        this.photo_gallery_images[index].isUploading = false;
        const path = this.extractUploadedPath(res, `assets/images/${file.name}`);
        if (path) {
          this.photo_gallery_images[index].image_path = path;
          if (!this.photo_gallery_images[index].image_title) {
            this.photo_gallery_images[index].image_title = file.name.replace(/\.[^/.]+$/, '');
          }
        }
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.photo_gallery_images[index].isUploading = false;
        console.error('Failed to upload gallery image:', err);
        Swal.fire('Upload Failed', 'Could not upload image.', 'error');
        this.cdr.detectChanges();
      },
    });
  }

  savePhotoGallery(): void {
    if (!this.photo_title.trim()) {
      Swal.fire('Validation Error', 'Please enter a gallery title', 'warning');
      return;
    }

    const payload: PhotoGalleryItem = {
      gallery_autoid: this.photo_autoid,
      gallery_title: this.photo_title.trim(),
      main_image: this.photo_main_image.trim(),
      status: this.photo_status,
      gallery_images: this.photo_gallery_images.map((img) => ({
        image_title: img.image_title.trim(),
        image_path: img.image_path.trim(),
      })),
    };

    this.isSavingPhoto.set(true);
    this.mediaService.addUpdatePhotoGallery(payload).subscribe({
      next: () => {
        this.isSavingPhoto.set(false);
        this.closePhotoModal();
        Swal.fire({
          icon: 'success',
          title: 'Success!',
          text: this.isEditingPhoto()
            ? 'Photo Gallery updated successfully.'
            : 'Photo Gallery added successfully.',
          timer: 1800,
          showConfirmButton: false,
        });
        this.loadPhotoGalleries();
      },
      error: (err) => {
        this.isSavingPhoto.set(false);
        console.error('Save photo gallery error:', err);
        Swal.fire('Error', 'Failed to save photo gallery.', 'error');
      },
    });
  }

  togglePhotoStatus(item: PhotoGalleryItem): void {
    const currentStatus =
      item.status !== undefined
        ? Boolean(item.status)
        : item.Status !== undefined
          ? Boolean(item.Status)
          : true;
    const newStatus = !currentStatus;
    const title =
      item.gallery_title ?? item.GalleryTitle ?? 'this gallery';
    Swal.fire({
      title: 'Update Status?',
      text: `Are you sure you want to mark "${title}" as ${newStatus ? 'Active' : 'Inactive'}?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Yes, update',
      confirmButtonColor: '#18181b',
    }).then((result) => {
      if (result.isConfirmed) {
        const payload: Partial<PhotoGalleryItem> = {
          gallery_autoid: Number(
            item.gallery_autoid ?? item.GalleryAutoId ?? 0,
          ),
          gallery_title: item.gallery_title ?? item.GalleryTitle,
          main_image: item.main_image ?? item.MainImage,
          status: newStatus,
          gallery_images: item.gallery_images ?? item.GalleryImages ?? [],
        };
        this.mediaService.addUpdatePhotoGallery(payload).subscribe({
          next: () => {
            Swal.fire({
              icon: 'success',
              title: 'Status Updated',
              timer: 1500,
              showConfirmButton: false,
            });
            this.loadPhotoGalleries();
          },
          error: (err) => {
            console.error('Toggle status error:', err);
            Swal.fire('Error', 'Failed to update status.', 'error');
          },
        });
      }
    });
  }

  onPhotoPageChange(newPage: number): void {
    if (newPage < 1) return;
    this.photoCurrentPage.set(newPage);
    this.loadPhotoGalleries();
  }

  prevPhotoPage(): void {
    if (this.photoCurrentPage() > 1) {
      this.onPhotoPageChange(this.photoCurrentPage() - 1);
    }
  }

  nextPhotoPage(): void {
    this.onPhotoPageChange(this.photoCurrentPage() + 1);
  }

  onPhotoPageSizeChange(newSize: number): void {
    this.photoPageSize.set(Number(newSize));
    this.photoCurrentPage.set(1);
    this.loadPhotoGalleries();
  }

  // =========================================================================
  // VIDEO GALLERY OPERATIONS
  // =========================================================================

  onVideoGridReady(params: GridReadyEvent): void {
    this.videoGridApi = params.api;
    params.api.sizeColumnsToFit();
  }

  loadVideoGalleries(): void {
    this.videoIsLoading.set(true);
    this.mediaService.getVideoGalleryList(this.videoCurrentPage(), this.videoPageSize()).subscribe({
      next: (res) => {
        this.videoIsLoading.set(false);
        const records = res?.records || [];
        this.videoGalleries.set(records);
        this.videoTotalRecords.set(res?.totalRecords || records.length);
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.videoIsLoading.set(false);
        console.error('[MediaComponent] Error loading video galleries:', err);
        this.cdr.detectChanges();
      },
    });
  }

  onVideoCellClicked(event: CellClickedEvent<VideoGalleryItem>): void {
    const action = (event.event?.target as HTMLElement)?.getAttribute('data-action');
    if (!action || !event.data) return;

    if (action === 'edit') {
      this.openEditVideoModal(event.data);
    } else if (action === 'delete' || action === 'toggle-status') {
      this.toggleVideoStatus(event.data);
    } else if (action === 'preview-video') {
      this.openVideoPreview(event.data);
    }
  }

  openAddVideoModal(): void {
    this.video_autoid = 0;
    this.video_title = '';
    this.video_source_type = 1;
    this.video_link = '';
    this.video_status = true;
    this.isEditingVideo.set(false);
    this.showVideoModal.set(true);
  }

  openEditVideoModal(item: VideoGalleryItem): void {
    const autoid = item.video_gallery_autoid;
    this.videoIsLoading.set(true);
    this.mediaService.getVideoGalleryByAutoId(autoid).subscribe({
      next: (fullItem) => {
        this.videoIsLoading.set(false);
        const data = fullItem || item;
        this.video_autoid = data.video_gallery_autoid;
        this.video_title = data.video_title || '';
        this.video_source_type = Number(data.video_source_type || 1);
        this.video_link = data.video_link || '';
        this.video_status = Boolean(data.status);
        this.isEditingVideo.set(true);
        this.showVideoModal.set(true);
        this.cdr.detectChanges();
      },
      error: () => {
        this.videoIsLoading.set(false);
        this.video_autoid = item.video_gallery_autoid;
        this.video_title = item.video_title || '';
        this.video_source_type = Number(item.video_source_type || 1);
        this.video_link = item.video_link || '';
        this.video_status = Boolean(item.status);
        this.isEditingVideo.set(true);
        this.showVideoModal.set(true);
        this.cdr.detectChanges();
      },
    });
  }

  closeVideoModal(): void {
    this.showVideoModal.set(false);
  }

  openVideoPreview(item: VideoGalleryItem): void {
    this.previewingVideo.set(item);
    this.showVideoPreviewModal.set(true);
  }

  closeVideoPreviewModal(): void {
    this.showVideoPreviewModal.set(false);
    this.previewingVideo.set(null);
  }

  onVideoFileSelected(event: any): void {
    const file = event.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    this.isUploadingVideo.set(true);
    this.mediaService.UploadLFileAPI(formData).subscribe({
      next: (res: any) => {
        this.isUploadingVideo.set(false);
        const path = this.extractUploadedPath(res, `uploads/videos/${file.name}`);
        if (path) {
          this.video_link = path;
          Swal.fire({
            icon: 'success',
            title: 'Uploaded!',
            text: 'Video file uploaded successfully.',
            timer: 1500,
            showConfirmButton: false,
          });
        }
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.isUploadingVideo.set(false);
        console.error('Failed to upload video:', err);
        Swal.fire('Upload Failed', 'Could not upload video file to server.', 'error');
        this.cdr.detectChanges();
      },
    });
  }

  saveVideoGallery(): void {
    if (!this.video_title.trim()) {
      Swal.fire('Validation Error', 'Please enter a video title', 'warning');
      return;
    }
    if (!this.video_link.trim()) {
      Swal.fire('Validation Error', 'Please enter or upload a video link', 'warning');
      return;
    }

    const payload: VideoGalleryItem = {
      video_gallery_autoid: this.video_autoid,
      video_title: this.video_title.trim(),
      video_source_type: Number(this.video_source_type),
      video_link: this.video_link.trim(),
      status: this.video_status,
    };

    this.isSavingVideo.set(true);
    this.mediaService.addUpdateVideoGallery(payload).subscribe({
      next: () => {
        this.isSavingVideo.set(false);
        this.closeVideoModal();
        Swal.fire({
          icon: 'success',
          title: 'Success!',
          text: this.isEditingVideo()
            ? 'Video Gallery updated successfully.'
            : 'Video Gallery added successfully.',
          timer: 1800,
          showConfirmButton: false,
        });
        this.loadVideoGalleries();
      },
      error: (err) => {
        this.isSavingVideo.set(false);
        console.error('Save video gallery error:', err);
        Swal.fire('Error', 'Failed to save video gallery.', 'error');
      },
    });
  }

  toggleVideoStatus(item: VideoGalleryItem): void {
    const newStatus = !item.status;
    Swal.fire({
      title: 'Update Status?',
      text: `Are you sure you want to mark this video as ${newStatus ? 'Active' : 'Inactive'}?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Yes, update',
      confirmButtonColor: '#18181b',
    }).then((result) => {
      if (result.isConfirmed) {
        const payload: VideoGalleryItem = {
          ...item,
          status: newStatus,
        };
        this.mediaService.addUpdateVideoGallery(payload).subscribe({
          next: () => {
            Swal.fire({
              icon: 'success',
              title: 'Status Updated',
              timer: 1500,
              showConfirmButton: false,
            });
            this.loadVideoGalleries();
          },
          error: (err) => {
            console.error('Toggle status error:', err);
            Swal.fire('Error', 'Failed to update status.', 'error');
          },
        });
      }
    });
  }

  onVideoPageChange(newPage: number): void {
    if (newPage < 1) return;
    this.videoCurrentPage.set(newPage);
    this.loadVideoGalleries();
  }

  prevVideoPage(): void {
    if (this.videoCurrentPage() > 1) {
      this.onVideoPageChange(this.videoCurrentPage() - 1);
    }
  }

  nextVideoPage(): void {
    this.onVideoPageChange(this.videoCurrentPage() + 1);
  }

  onVideoPageSizeChange(newSize: number): void {
    this.videoPageSize.set(Number(newSize));
    this.videoCurrentPage.set(1);
    this.loadVideoGalleries();
  }
}

export { MediaMangement as MediaMangementComponent };
