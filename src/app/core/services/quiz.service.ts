import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, McqQuestion, QuizResult, QuizSubmissionRequest } from '../models/portal.models';

@Injectable({ providedIn: 'root' })
export class QuizService {
  private readonly baseUrl = environment.apiBaseUrl;

  constructor(private readonly http: HttpClient) {}

  getMcqsByChapter(chapterId: number): Observable<McqQuestion[]> {
    return this.http.get<ApiResponse<McqQuestion[]>>(`${this.baseUrl}/mcqs/chapter/${chapterId}`).pipe(map(r => r.data));
  }

  getMcqsByClass(classCode: string): Observable<McqQuestion[]> {
    return this.http.get<ApiResponse<McqQuestion[]>>(`${this.baseUrl}/mcqs/class/${classCode}`).pipe(map(r => r.data));
  }

  submitQuiz(payload: QuizSubmissionRequest): Observable<QuizResult> {
    return this.http.post<ApiResponse<QuizResult>>(`${this.baseUrl}/quizzes/submit`, payload).pipe(map(r => r.data));
  }
}
