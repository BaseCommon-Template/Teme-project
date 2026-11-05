import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, map, throwError } from 'rxjs';
import { CryptoHelper } from '../../helpers/crypto-helper';
import { environment } from '../../../environments/environment';

export interface VideoGalleryItem {
  _id?: string;
  Id?: string;
  id?: string;
  video_gallery_autoid: number;
  VideoGalleryAutoId?: number;
  video_title: string;
  VideoTitle?: string;
  video_source_type: number; // 1 = YouTube/External URL, 2 = Uploaded Video File
  VideoSourceType?: number;
  video_link: string;
  VideoLink?: string;
  status: boolean;
  Status?: boolean;
  created_date?: string;
  CreatedDate?: string;
  updated_date?: string;
  UpdatedDate?: string;
}

export interface PhotoGalleryImageItem {
  image_autoid?: number;
  ImageAutoId?: number;
  image_title: string;
  ImageTitle?: string;
  image_path: string;
  ImagePath?: string;
  isUploading?: boolean;
}

export interface PhotoGalleryItem {
  _id?: string;
  Id?: string;
  id?: string;
  gallery_autoid: number;
  GalleryAutoId?: number;
  gallery_title: string;
  GalleryTitle?: string;
  main_image: string;
  MainImage?: string;
  cover_image?: string;
  CoverImage?: string;
  status: boolean;
  Status?: boolean;
  gallery_images: PhotoGalleryImageItem[];
  GalleryImages?: PhotoGalleryImageItem[];
  created_date?: string;
  CreatedDate?: string;
  updated_date?: string;
  UpdatedDate?: string;
}

export interface MediaPaginationParams {
  page_number: number;
  record_per_page: number;
  [key: string]: any;
}

export function normalizePhotoGalleryItem(item: any): PhotoGalleryItem {
  if (!item) return {} as PhotoGalleryItem;
  const rawImages = item.gallery_images || item.GalleryImages || item.images || item.Images || [];
  const normalizedImages: PhotoGalleryImageItem[] = Array.isArray(rawImages)
    ? rawImages.map((img: any) => {
        const title = img.image_title ?? img.ImageTitle ?? img.title ?? img.Title ?? '';
        const path =
          img.image_path ?? img.ImagePath ?? img.path ?? img.Path ?? img.url ?? img.Url ?? '';
        return {
          image_autoid: img.image_autoid ?? img.ImageAutoId ?? 0,
          image_title: title,
          image_path: path,
          ImageTitle: title,
          ImagePath: path,
        };
      })
    : [];

  const autoId = Number(
    item.gallery_autoid ?? item.GalleryAutoId ?? item.auto_id ?? item.id ?? item.Id ?? 0,
  );
  const title = (item.gallery_title ?? item.GalleryTitle ?? item.title ?? item.Title ?? '').trim();
  const cover = (
    item.main_image ??
    item.MainImage ??
    item.cover_image ??
    item.CoverImage ??
    ''
  ).trim();
  const status =
    item.status !== undefined
      ? Boolean(item.status)
      : item.Status !== undefined
        ? Boolean(item.Status)
        : true;
  const id = item.Id || item.id || item._id || '';

  return {
    _id: id,
    Id: id,
    gallery_autoid: autoId,
    GalleryAutoId: autoId,
    gallery_title: title,
    GalleryTitle: title,
    main_image: cover,
    MainImage: cover,
    status: status,
    Status: status,
    gallery_images: normalizedImages,
    GalleryImages: normalizedImages,
    created_date: item.created_date || item.CreatedDate || '',
    updated_date: item.updated_date || item.UpdatedDate || '',
  };
}

export function normalizeVideoGalleryItem(item: any): VideoGalleryItem {
  if (!item) return {} as VideoGalleryItem;
  const autoId = Number(
    item.video_gallery_autoid ?? item.VideoGalleryAutoId ?? item.auto_id ?? item.id ?? item.Id ?? 0,
  );
  const title = (item.video_title ?? item.VideoTitle ?? item.title ?? item.Title ?? '').trim();
  const sourceType = Number(
    item.video_source_type ?? item.VideoSourceType ?? item.source_type ?? item.SourceType ?? 1,
  );
  const link = (
    item.video_link ??
    item.VideoLink ??
    item.link ??
    item.Link ??
    item.url ??
    ''
  ).trim();
  const status =
    item.status !== undefined
      ? Boolean(item.status)
      : item.Status !== undefined
        ? Boolean(item.Status)
        : true;
  const id = item.Id || item.id || item._id || '';

  return {
    _id: id,
    Id: id,
    video_gallery_autoid: autoId,
    VideoGalleryAutoId: autoId,
    video_title: title,
    VideoTitle: title,
    video_source_type: sourceType,
    VideoSourceType: sourceType,
    video_link: link,
    VideoLink: link,
    status: status,
    Status: status,
    created_date: item.created_date || item.CreatedDate || '',
    updated_date: item.updated_date || item.UpdatedDate || '',
  };
}

@Injectable({
  providedIn: 'root',
})
export class MediaManagementService {
  private readonly http = inject(HttpClient);

  // =========================================================================
  // 1. VIDEO GALLERY APIS
  // =========================================================================

  /**
   * POST /api/VideoGallery/AddUpdateVideoGallery
   */
  addUpdateVideoGallery(payload: Partial<VideoGalleryItem>): Observable<any> {
    const formattedPayload: VideoGalleryItem = {
      video_gallery_autoid: Number(payload.video_gallery_autoid ?? 0),
      video_title: (payload.video_title ?? '').trim(),
      video_source_type: Number(payload.video_source_type ?? 1),
      video_link: (payload.video_link ?? '').trim(),
      status: payload.status !== undefined ? Boolean(payload.status) : true,
    };
    const encryptedData = CryptoHelper.encrypt(JSON.stringify(formattedPayload));

    return this.http
      .post<any>('VideoGallery/AddUpdateVideoGallery', JSON.stringify(encryptedData))
      .pipe(
        map((res) => this.unwrapResponse(res)),
        catchError((err) => {
          console.error('[MediaService] addUpdateVideoGallery error:', err);
          return throwError(() => err);
        }),
      );
  }

  /**
   * POST /api/VideoGallery/GetVideoGalleryByVideoGalleryAutoId
   */
  getVideoGalleryByAutoId(autoId: number): Observable<VideoGalleryItem | null> {
    const payload = { video_gallery_autoid: Number(autoId) };
    const encryptedData = CryptoHelper.encrypt(JSON.stringify(payload));
    return this.http
      .post<any>('VideoGallery/GetVideoGalleryByVideoGalleryAutoId', JSON.stringify(encryptedData))
      .pipe(
        map((res) => {
          const unwrapped = this.unwrapResponse(res);
          let item = unwrapped;
          if (Array.isArray(unwrapped)) {
            item = unwrapped[0] || null;
          } else if (unwrapped && typeof unwrapped === 'object' && Array.isArray(unwrapped.data)) {
            item = unwrapped.data[0] || null;
          }
          return item ? normalizeVideoGalleryItem(item) : null;
        }),
        catchError((err) => {
          console.error('[MediaService] getVideoGalleryByAutoId error:', err);
          return throwError(() => err);
        }),
      );
  }

  /**
   * POST /api/VideoGallery/GetVideoGalleryList
   */
  getVideoGalleryList(
    pageNumber: number = 1,
    recordPerPage: number = 10,
  ): Observable<{
    records: VideoGalleryItem[];
    totalRecords: number;
    totalPages?: number;
    pageNumber?: number;
    recordPerPage?: number;
  }> {
    const payload: MediaPaginationParams = {
      page_number: Number(pageNumber),
      record_per_page: Number(recordPerPage),
    };
    const encryptedData = CryptoHelper.encrypt(JSON.stringify(payload));
    return this.http
      .post<any>('VideoGallery/GetVideoGalleryList', JSON.stringify(encryptedData))
      .pipe(
        map((res) => {
          const listRes = this.unwrapListResponse<any>(res);
          return {
            records: (listRes.records || []).map((it) => normalizeVideoGalleryItem(it)),
            totalRecords: listRes.totalRecords,
            totalPages: listRes.totalPages,
            pageNumber: listRes.pageNumber,
            recordPerPage: listRes.recordPerPage,
          };
        }),
        catchError((err) => {
          console.error('[MediaService] getVideoGalleryList error:', err);
          return throwError(() => err);
        }),
      );
  }

  // =========================================================================
  // 2. PHOTO GALLERY APIS
  // =========================================================================

  /**
   * POST /api/PhotoGallery/AddUpdatePhotoGallery
   */
  addUpdatePhotoGallery(payload: Partial<PhotoGalleryItem>): Observable<any> {
    const rawImages = payload.gallery_images || payload.GalleryImages;
    const formattedImages: PhotoGalleryImageItem[] = Array.isArray(rawImages)
      ? rawImages.map((img: any) => ({
          image_title: (img.image_title ?? img.ImageTitle ?? img.title ?? '').trim(),
          image_path: (img.image_path ?? img.ImagePath ?? img.path ?? '').trim(),
        }))
      : [];

    const formattedPayload: PhotoGalleryItem = {
      gallery_autoid: Number(payload.gallery_autoid ?? payload.GalleryAutoId ?? 0),
      gallery_title: (payload.gallery_title ?? payload.GalleryTitle ?? '').trim(),
      main_image: (payload.main_image ?? payload.MainImage ?? '').trim(),
      status:
        payload.status !== undefined
          ? Boolean(payload.status)
          : payload.Status !== undefined
            ? Boolean(payload.Status)
            : true,
      gallery_images: formattedImages,
    };
    const encryptedData = CryptoHelper.encrypt(JSON.stringify(formattedPayload));

    return this.http
      .post<any>('PhotoGallery/AddUpdatePhotoGallery', JSON.stringify(encryptedData))
      .pipe(
        map((res) => this.unwrapResponse(res)),
        catchError((err) => {
          console.error('[MediaService] addUpdatePhotoGallery error:', err);
          return throwError(() => err);
        }),
      );
  }

  /**
   * POST /api/PhotoGallery/GetPhotoGalleryByGalleryAutoId
   */
  getPhotoGalleryByAutoId(autoId: number): Observable<PhotoGalleryItem | null> {
    const payload = { gallery_autoid: Number(autoId) };
    const encryptedData = CryptoHelper.encrypt(JSON.stringify(payload));
    return this.http
      .post<any>('PhotoGallery/GetPhotoGalleryByGalleryAutoId', JSON.stringify(encryptedData))
      .pipe(
        map((res) => {
          const unwrapped = this.unwrapResponse(res);
          let item = unwrapped;
          if (Array.isArray(unwrapped)) {
            item = unwrapped[0] || null;
          } else if (unwrapped && typeof unwrapped === 'object' && Array.isArray(unwrapped.data)) {
            item = unwrapped.data[0] || null;
          }
          return item ? normalizePhotoGalleryItem(item) : null;
        }),
        catchError((err) => {
          console.error('[MediaService] getPhotoGalleryByAutoId error:', err);
          return throwError(() => err);
        }),
      );
  }

  /**
   * POST /api/PhotoGallery/GetPhotoGalleryList
   */
  getPhotoGalleryList(
    pageNumber: number = 1,
    recordPerPage: number = 10,
  ): Observable<{
    records: PhotoGalleryItem[];
    totalRecords: number;
    totalPages?: number;
    pageNumber?: number;
    recordPerPage?: number;
  }> {
    const payload: MediaPaginationParams = {
      page_number: Number(pageNumber),
      record_per_page: Number(recordPerPage),
    };
    const encryptedData = CryptoHelper.encrypt(JSON.stringify(payload));
    return this.http
      .post<any>('PhotoGallery/GetPhotoGalleryList', JSON.stringify(encryptedData))
      .pipe(
        map((res) => {
          const listRes = this.unwrapListResponse<any>(res);
          return {
            records: (listRes.records || []).map((it) => normalizePhotoGalleryItem(it)),
            totalRecords: listRes.totalRecords,
            totalPages: listRes.totalPages,
            pageNumber: listRes.pageNumber,
            recordPerPage: listRes.recordPerPage,
          };
        }),
        catchError((err) => {
          console.error('[MediaService] getPhotoGalleryList error:', err);
          return throwError(() => err);
        }),
      );
  }

  // =========================================================================
  // 3. FILE / VIDEO / IMAGE UPLOAD & ALBUM APIS
  // =========================================================================

  /**
   * POST /api/Images/UploadLFile (Used for uploading images, videos, and PDFs)
   */
  UploadLFileAPI(formData: FormData): Observable<any> {
    return this.http.post<any>('Images/UploadLFile', formData);
  }

  /**
   * POST /api/Images/GetAlbumFile
   */
  GetAlbumFileAPI(param: any): Observable<any> {
    const encryptedData = CryptoHelper.encrypt(JSON.stringify(param));
    return this.http.post<any>('Images/GetAlbumFile', JSON.stringify(encryptedData));
  }

  /**
   * uploadVideo - Uses Images/UploadLFile
   */
  uploadVideo(formData: FormData): Observable<any> {
    return this.UploadLFileAPI(formData).pipe(
      map((res) => this.unwrapResponse(res)),
      catchError((err) => {
        console.error('[MediaService] uploadVideo error:', err);
        return throwError(() => err);
      }),
    );
  }

  /**
   * uploadImage - Uses Images/UploadLFile
   */
  uploadImage(formData: FormData): Observable<any> {
    return this.UploadLFileAPI(formData).pipe(
      map((res) => this.unwrapResponse(res)),
      catchError((err) => {
        console.error('[MediaService] uploadImage error:', err);
        return throwError(() => err);
      }),
    );
  }

  // =========================================================================
  // 4. RESPONSE DECRYPT & UNWRAP HELPERS
  // =========================================================================

  unwrapResponse(res: any): any {
    if (!res) return null;
    let data = res?.data ?? res?.Data ?? res?.result ?? res?.Result ?? res;

    // Check if data is encrypted string
    if (typeof data === 'string') {
      try {
        const decrypted = CryptoHelper.decrypt(data);
        data = typeof decrypted === 'string' ? JSON.parse(decrypted) : decrypted;
      } catch {
        try {
          data = JSON.parse(data);
        } catch {
          // Keep string as is
        }
      }
    }

    // Check nested structures like data.Data or data.data
    if (data && typeof data === 'object' && !Array.isArray(data)) {
      if (data.Data && typeof data.Data === 'object') {
        data = data.Data;
      }

      // Check if data.data is an encrypted string
      if (typeof data.data === 'string') {
        try {
          const dec = CryptoHelper.decrypt(data.data);
          data.data = typeof dec === 'string' ? JSON.parse(dec) : dec;
        } catch {}
      }

      // If it's a paginated wrapper containing total_records / page_number, preserve container
      if (
        data.total_records !== undefined ||
        data.totalRecords !== undefined ||
        data.total_pages !== undefined ||
        data.totalPages !== undefined
      ) {
        return data;
      }

      // If object has only a data property, unwrap it
      if (data.data !== undefined && Object.keys(data).length === 1) {
        return data.data;
      }
    }

    return data;
  }

  unwrapListResponse<T>(res: any): {
    records: T[];
    totalRecords: number;
    totalPages?: number;
    pageNumber?: number;
    recordPerPage?: number;
  } {
    if (!res) return { records: [], totalRecords: 0 };
    const unwrapped = this.unwrapResponse(res);

    let list: T[] = [];
    let total = 0;
    let totalPages = 1;
    let pageNumber = 1;
    let recordPerPage = 10;

    if (Array.isArray(unwrapped)) {
      list = unwrapped;
      total = list.length;
    } else if (unwrapped && typeof unwrapped === 'object') {
      const candidateList =
        unwrapped.data ||
        unwrapped.Data ||
        unwrapped.records ||
        unwrapped.Records ||
        unwrapped.list ||
        unwrapped.items ||
        [];
      list = Array.isArray(candidateList) ? candidateList : [];
      total = Number(
        unwrapped.total_records ??
          unwrapped.totalRecords ??
          unwrapped.TotalRecords ??
          unwrapped.total_count ??
          unwrapped.totalCount ??
          unwrapped.count ??
          list.length,
      );
      totalPages = Number(
        (unwrapped.total_pages ??
          unwrapped.totalPages ??
          unwrapped.TotalPages ??
          Math.ceil(total / (unwrapped.record_per_page || 10))) ||
          1,
      );
      pageNumber = Number(unwrapped.page_number ?? unwrapped.pageNumber ?? 1);
      recordPerPage = Number(unwrapped.record_per_page ?? unwrapped.recordPerPage ?? 10);
    }

    return {
      records: list,
      totalRecords: total,
      totalPages,
      pageNumber,
      recordPerPage,
    };
  }

  /**
   * Helper to resolve full asset URL using environment.photoPath
   */
  getMediaUrl(filePath: string): string {
    if (!filePath) return '';
    let trimmed = String(filePath).trim();
    if (!trimmed) return '';

    // Remove surrounding quotes if any
    trimmed = trimmed.replace(/^["']|["']$/g, '');

    // Always prefix with environment.photoPath
    const base = (environment.photoPath || '').trim().replace(/\/+$/, '');
    return base ? `${base}/${trimmed}` : `/${trimmed}`;
  }
}

export { MediaManagementService as MediaMangement };
