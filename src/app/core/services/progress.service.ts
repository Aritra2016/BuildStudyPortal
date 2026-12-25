import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, Bookmark, DashboardData, Inquiry } from '../models/portal.models';

@Injectable({ providedIn: 'root' })
export class ProgressService {
  private readonly baseUrl = environment.apiBaseUrl;

  constructor(private readonly http: HttpClient) {}

  getDashboard(): Observable<DashboardData> {
    return this.http.get<ApiResponse<DashboardData>>(`${this.baseUrl}/progress/dashboard`).pipe(map(r => r.data));
  }

  getBookmarks(): Observable<Bookmark[]> {
    return this.http.get<ApiResponse<Bookmark[]>>(`${this.baseUrl}/progress/bookmarks`).pipe(map(r => r.data));
  }

  toggleBookmark(payload: {
    itemType: 'NOTE' | 'VIDEO';
    itemId: number;
    itemTitle: string;
    itemSubtitle?: string;
    itemLink: string;
  }): Observable<ApiResponse<Bookmark | null>> {
    return this.http.post<ApiResponse<Bookmark | null>>(`${this.baseUrl}/progress/bookmarks/toggle`, payload);
  }

  submitInquiry(payload: {
    studentName: string;
    phone: string;
    classCode: string;
    message?: string;
  }): Observable<ApiResponse<Inquiry>> {
    return this.http.post<ApiResponse<Inquiry>>(`${this.baseUrl}/inquiries`, payload);
  }
}
