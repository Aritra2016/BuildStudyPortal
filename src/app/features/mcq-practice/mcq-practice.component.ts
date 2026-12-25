import { Component, OnDestroy, OnInit, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { QuizService } from '../../core/services/quiz.service';
import { ToastService } from '../../core/services/toast.service';
import { McqQuestion, QuizResult } from '../../core/models/portal.models';
import { MathTextComponent } from '../../shared/components/math-text/math-text.component';

@Component({
  selector: 'app-mcq-practice',
  standalone: true,
  imports: [CommonModule, RouterLink, MathTextComponent],
  templateUrl: './mcq-practice.component.html',
  styleUrl: './mcq-practice.component.css'
})
export class McqPracticeComponent implements OnInit, OnDestroy {
  readonly questions = signal<McqQuestion[]>([]);
  readonly currentIndex = signal(0);
  readonly answers = signal<Record<number, string>>({});
  readonly markedForReview = signal<Set<number>>(new Set());
  readonly elapsedSeconds = signal(0);
  readonly loading = signal(true);
  readonly submitting = signal(false);
  readonly result = signal<QuizResult | null>(null);

  private chapterId = 0;
  private timer: ReturnType<typeof setInterval> | null = null;

  readonly currentQuestion = computed(() => this.questions()[this.currentIndex()]);
  readonly answeredCount = computed(() => Object.keys(this.answers()).length);
  readonly optionList = computed(() => {
    const q = this.currentQuestion();
    if (!q) return [];
    return [
      { key: 'A', label: q.optionA },
      { key: 'B', label: q.optionB },
      { key: 'C', label: q.optionC },
      { key: 'D', label: q.optionD }
    ];
  });

  constructor(
    private readonly route: ActivatedRoute,
    private readonly quizService: QuizService,
    private readonly toast: ToastService
  ) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      this.chapterId = Number(params.get('chapterId'));
      this.loadQuiz();
    });
  }

  ngOnDestroy(): void {
    this.stopTimer();
  }

  selectOption(key: string): void {
    const qId = this.currentQuestion().id;
    this.answers.update(map => ({ ...map, [qId]: key }));
  }

  toggleReview(): void {
    const qId = this.currentQuestion().id;
    this.markedForReview.update(set => {
      const next = new Set(set);
      next.has(qId) ? next.delete(qId) : next.add(qId);
      return next;
    });
  }

  prev(): void {
    if (this.currentIndex() > 0) this.currentIndex.update(i => i - 1);
  }

  next(): void {
    if (this.currentIndex() < this.questions().length - 1) this.currentIndex.update(i => i + 1);
  }

  submit(): void {
    this.submitting.set(true);
    this.stopTimer();
    const payload = {
      chapterId: this.chapterId,
      answers: this.questions().map(q => ({
        questionId: q.id,
        selectedOption: this.answers()[q.id] || null
      })),
      timeSpentSeconds: this.elapsedSeconds()
    };
    this.quizService.submitQuiz(payload).subscribe({
      next: res => {
        this.result.set(res);
        this.submitting.set(false);
        this.toast.success(`Quiz evaluated! You scored ${res.scorePercent}%`);
      },
      error: () => {
        this.submitting.set(false);
        this.toast.error('Could not submit quiz.');
      }
    });
  }

  retake(): void {
    this.result.set(null);
    this.answers.set({});
    this.markedForReview.set(new Set());
    this.currentIndex.set(0);
    this.elapsedSeconds.set(0);
    this.startTimer();
  }

  formatTime(secs: number): string {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }

  private loadQuiz(): void {
    this.loading.set(true);
    this.quizService.getMcqsByChapter(this.chapterId).subscribe({
      next: list => {
        this.questions.set(list);
        this.loading.set(false);
        if (list.length) this.startTimer();
      },
      error: () => this.loading.set(false)
    });
  }

  private startTimer(): void {
    this.stopTimer();
    this.timer = setInterval(() => this.elapsedSeconds.update(s => s + 1), 1000);
  }

  private stopTimer(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }
}
