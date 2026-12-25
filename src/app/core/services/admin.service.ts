import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AdminStats, ApiResponse, ChapterSummary, Inquiry, McqAdmin, StudyNoteDetail, VideoLesson } from '../models/portal.models';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly baseUrl = `${environment.apiBaseUrl}/admin`;

  constructor(private readonly http: HttpClient) {}

  getStats(): Observable<AdminStats> {
    return this.http.get<ApiResponse<AdminStats>>(`${this.baseUrl}/stats`).pipe(map(r => r.data));
  }

  createChapter(payload: {
    classCode: string;
    title: string;
    summary: string;
    chapterNumber: number;
    boardTag: string;
    featured: boolean;
  }): Observable<ChapterSummary> {
    return this.http.post<ApiResponse<ChapterSummary>>(`${this.baseUrl}/chapters`, payload).pipe(map(r => r.data));
  }

  deleteChapter(id: number): Observable<void> {
    return this.http.delete<ApiResponse<void>>(`${this.baseUrl}/chapters/${id}`).pipe(map(() => undefined));
  }

  createNote(payload: {
    chapterId: number;
    title: string;
    summary: string;
    contentMd: string;
    formulaSheetMd?: string;
    pdfUrl?: string;
    readTimeMinutes: number;
    published: boolean;
  }): Observable<StudyNoteDetail> {
    return this.http.post<ApiResponse<StudyNoteDetail>>(`${this.baseUrl}/notes`, payload).pipe(map(r => r.data));
  }

  deleteNote(id: number): Observable<void> {
    return this.http.delete<ApiResponse<void>>(`${this.baseUrl}/notes/${id}`).pipe(map(() => undefined));
  }

  createVideo(payload: {
    chapterId: number;
    title: string;
    description: string;
    instructorName: string;
    videoUrl: string;
    durationMinutes: number;
    sample: boolean;
  }): Observable<VideoLesson> {
    return this.http.post<ApiResponse<VideoLesson>>(`${this.baseUrl}/videos`, payload).pipe(map(r => r.data));
  }

  deleteVideo(id: number): Observable<void> {
    return this.http.delete<ApiResponse<void>>(`${this.baseUrl}/videos/${id}`).pipe(map(() => undefined));
  }

  getMcqsByChapter(chapterId: number): Observable<McqAdmin[]> {
    return this.http.get<ApiResponse<McqAdmin[]>>(`${this.baseUrl}/mcqs/chapter/${chapterId}`).pipe(map(r => r.data));
  }

  createMcq(payload: {
    chapterId: number;
    questionText: string;
    optionA: string;
    optionB: string;
    optionC: string;
    optionD: string;
    correctOption: 'A' | 'B' | 'C' | 'D';
    explanation: string;
    difficulty: 'EASY' | 'MEDIUM' | 'HARD';
    marks: number;
  }): Observable<McqAdmin> {
    return this.http.post<ApiResponse<McqAdmin>>(`${this.baseUrl}/mcqs`, payload).pipe(map(r => r.data));
  }

  deleteMcq(id: number): Observable<void> {
    return this.http.delete<ApiResponse<void>>(`${this.baseUrl}/mcqs/${id}`).pipe(map(() => undefined));
  }

  getInquiries(): Observable<Inquiry[]> {
    return this.http.get<ApiResponse<Inquiry[]>>(`${this.baseUrl}/inquiries`).pipe(map(r => r.data));
  }
}
