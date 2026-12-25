import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  ApiResponse,
  ChapterSummary,
  ClassLevel,
  HeroBanner,
  SearchResults,
  StudyNoteDetail,
  StudyNoteSummary,
  VideoLesson
} from '../models/portal.models';

@Injectable({ providedIn: 'root' })
export class CatalogService {
  private readonly baseUrl = environment.apiBaseUrl;

  constructor(private readonly http: HttpClient) {}

  getBanners(): Observable<HeroBanner[]> {
    return this.http.get<ApiResponse<HeroBanner[]>>(`${this.baseUrl}/banners`).pipe(map(r => r.data));
  }

  getClasses(): Observable<ClassLevel[]> {
    return this.http.get<ApiResponse<ClassLevel[]>>(`${this.baseUrl}/classes`).pipe(map(r => r.data));
  }

  getClassByCode(code: string): Observable<ClassLevel> {
    return this.http.get<ApiResponse<ClassLevel>>(`${this.baseUrl}/classes/${code}`).pipe(map(r => r.data));
  }

  getChapters(classCode?: string): Observable<ChapterSummary[]> {
    let params = new HttpParams();
    if (classCode) params = params.set('classCode', classCode);
    return this.http.get<ApiResponse<ChapterSummary[]>>(`${this.baseUrl}/chapters`, { params }).pipe(map(r => r.data));
  }

  getNotes(classCode?: string): Observable<StudyNoteSummary[]> {
    let params = new HttpParams();
    if (classCode) params = params.set('classCode', classCode);
    return this.http.get<ApiResponse<StudyNoteSummary[]>>(`${this.baseUrl}/notes`, { params }).pipe(map(r => r.data));
  }

  getNotesByChapter(chapterId: number): Observable<StudyNoteSummary[]> {
    return this.http.get<ApiResponse<StudyNoteSummary[]>>(`${this.baseUrl}/chapters/${chapterId}/notes`).pipe(map(r => r.data));
  }

  getNoteBySlug(slug: string): Observable<StudyNoteDetail> {
    return this.http.get<ApiResponse<StudyNoteDetail>>(`${this.baseUrl}/notes/${slug}`).pipe(map(r => r.data));
  }

  getVideos(classCode?: string, sampleOnly = false): Observable<VideoLesson[]> {
    let params = new HttpParams().set('sampleOnly', sampleOnly);
    if (classCode) params = params.set('classCode', classCode);
    return this.http.get<ApiResponse<VideoLesson[]>>(`${this.baseUrl}/videos`, { params }).pipe(map(r => r.data));
  }

  getVideosByChapter(chapterId: number): Observable<VideoLesson[]> {
    return this.http.get<ApiResponse<VideoLesson[]>>(`${this.baseUrl}/chapters/${chapterId}/videos`).pipe(map(r => r.data));
  }

  search(q: string): Observable<SearchResults> {
    const params = new HttpParams().set('q', q);
    return this.http.get<ApiResponse<SearchResults>>(`${this.baseUrl}/search`, { params }).pipe(map(r => r.data));
  }
}
