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
  template: `
    <div class="container quiz-wrap">
      @if (loading()) {
        <div class="skeleton" style="height: 360px;"></div>
      } @else if (!questions().length) {
        <div class="empty-state">
          <h3>No MCQs available for this chapter yet</h3>
          <a routerLink="/classes" class="btn btn-primary">Explore Other Classes</a>
        </div>
      } @else {
        @if (result(); as res) {
        <!-- Score & Solutions Report -->
        <section class="result-hero card">
          <div>
            <span class="badge badge-purple">{{ res.classCode.toUpperCase() }} • Test Complete</span>
            <h1>{{ res.chapterTitle }}</h1>
            <p>
              @if (res.savedToAccount) {
                Score saved to your student dashboard!
              } @else {
                Sign in to save future test scores to your dashboard.
              }
            </p>
          </div>
          <div class="score-ring" [class.great]="res.scorePercent >= 75" [class.mid]="res.scorePercent >= 40 && res.scorePercent < 75">
            <strong>{{ res.scorePercent }}%</strong>
            <span>{{ res.correctCount }}/{{ res.totalQuestions }}</span>
          </div>
        </section>

        <div class="result-meta">
          <div class="mini-kpi card"><span>Time Taken</span><strong>{{ formatTime(res.timeSpentSeconds) }}</strong></div>
          <div class="mini-kpi card"><span>Correct</span><strong style="color: var(--pw-success)">{{ res.correctCount }}</strong></div>
          <div class="mini-kpi card"><span>Incorrect / Skipped</span><strong style="color: var(--pw-danger)">{{ res.totalQuestions - res.correctCount }}</strong></div>
          <div class="result-btns">
            <button type="button" class="btn btn-primary" (click)="retake()">Retake Quiz</button>
            <a [routerLink]="['/classes', res.classCode]" class="btn btn-outline-purple">Back to Class</a>
          </div>
        </div>

        <h2 class="sol-heading">Step-by-Step Solutions</h2>
        <div class="review-list">
          @for (rev of res.reviews; track rev.questionId; let i = $index) {
            <article class="review-card card" [class.ok]="rev.correct" [class.wrong]="!rev.correct">
              <div class="rev-head">
                <strong>Q{{ i + 1 }}</strong>
                <span class="badge" [class]="rev.correct ? 'badge-green' : 'badge-red'">
                  {{ rev.correct ? 'Correct' : (rev.selectedOption ? 'Incorrect' : 'Skipped') }}
                </span>
              </div>
              <app-math-text [content]="rev.questionText" [inline]="true" />
              <div class="rev-ans">
                <span>Your answer: <strong>{{ rev.selectedOption || '—' }}</strong></span>
                <span>Correct option: <strong style="color: var(--pw-success)">{{ rev.correctOption }}</strong></span>
              </div>
              <div class="rev-exp">
                <strong>Explanation:</strong>
                <app-math-text [content]="rev.explanation" [inline]="true" />
              </div>
            </article>
          }
        </div>
      } @else {
        <!-- Active CBT-Style Quiz Engine -->
        <div class="quiz-topbar card">
          <div>
            <span class="badge badge-purple">{{ currentQuestion().classCode.toUpperCase() }} • MCQ Practice</span>
            <h1>{{ currentQuestion().chapterTitle }}</h1>
          </div>
          <div class="timer-pill">
            <span>⏱</span> {{ formatTime(elapsedSeconds()) }}
          </div>
        </div>

        <div class="quiz-layout">
          <div class="q-panel card">
            <div class="q-meta">
              <span class="q-num">Question {{ currentIndex() + 1 }} of {{ questions().length }}</span>
              <div class="q-tags">
                <span class="badge badge-amber">{{ currentQuestion().difficulty }}</span>
                <span class="badge badge-purple">{{ currentQuestion().marks }} Mark</span>
              </div>
            </div>

            <div class="q-text">
              <app-math-text [content]="currentQuestion().questionText" [inline]="true" />
            </div>

            <div class="options-grid">
              @for (opt of optionList(); track opt.key) {
                <button
                  type="button"
                  class="option-btn"
                  [class.selected]="answers()[currentQuestion().id] === opt.key"
                  (click)="selectOption(opt.key)"
                >
                  <span class="opt-key">{{ opt.key }}</span>
                  <span class="opt-val"><app-math-text [content]="opt.label" [inline]="true" /></span>
                </button>
              }
            </div>

            <div class="q-nav">
              <div class="q-nav-left">
                <button type="button" class="btn btn-ghost btn-sm" (click)="prev()" [disabled]="currentIndex() === 0">← Previous</button>
                <button type="button" class="btn btn-outline-purple btn-sm" (click)="toggleReview()">
                  {{ markedForReview().has(currentQuestion().id) ? 'Unmark Review' : 'Mark for Review' }}
                </button>
              </div>
              <div class="q-nav-right">
                @if (currentIndex() < questions().length - 1) {
                  <button type="button" class="btn btn-primary btn-sm" (click)="next()">Save &amp; Next →</button>
                } @else {
                  <button type="button" class="btn btn-coral btn-sm" (click)="submit()" [disabled]="submitting()">
                    {{ submitting() ? 'Evaluating...' : 'Submit Test' }}
                  </button>
                }
              </div>
            </div>
          </div>

          <aside class="palette card">
            <h3>Question Palette</h3>
            <div class="palette-grid">
              @for (q of questions(); track q.id; let i = $index) {
                <button
                  type="button"
                  [class.current]="i === currentIndex()"
                  [class.answered]="!!answers()[q.id]"
                  [class.review]="markedForReview().has(q.id)"
                  (click)="currentIndex.set(i)"
                >
                  {{ i + 1 }}
                </button>
              }
            </div>
            <div class="legend">
              <span><i class="lg-ans"></i> Answered ({{ answeredCount() }})</span>
              <span><i class="lg-rev"></i> Marked Review</span>
              <span><i class="lg-un"></i> Unanswered</span>
            </div>
            <button type="button" class="btn btn-coral" style="width: 100%; margin-top: 16px;" (click)="submit()" [disabled]="submitting()">
              {{ submitting() ? 'Evaluating...' : 'Finish &amp; See Score' }}
            </button>
          </aside>
        </div>
        }
      }
    </div>
  `,
  styles: [`
    .quiz-wrap { padding: 30px 20px 48px; }
    .quiz-topbar {
      padding: 18px 24px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 16px;
      flex-wrap: wrap;
      margin-bottom: 20px;
      h1 { font-size: 22px; margin-top: 6px; }
    }
    .timer-pill {
      background: var(--pw-purple-soft);
      color: var(--pw-purple-dark);
      font-weight: 800;
      font-size: 16px;
      padding: 8px 16px;
      border-radius: 999px;
      font-variant-numeric: tabular-nums;
    }
    .quiz-layout {
      display: grid;
      grid-template-columns: minmax(0, 1fr) 290px;
      gap: 20px;
      align-items: start;
    }
    .q-panel { padding: 26px; }
    .q-meta {
      display: flex; justify-content: space-between; align-items: center;
      padding-bottom: 14px; border-bottom: 1px solid var(--pw-border);
      .q-num { font-weight: 700; color: var(--pw-ink); font-size: 14px; }
      .q-tags { display: flex; gap: 6px; }
    }
    .q-text {
      font-size: 18px;
      font-weight: 600;
      color: var(--pw-ink);
      margin: 22px 0;
      line-height: 1.6;
    }
    .options-grid {
      display: flex;
      flex-direction: column;
      gap: 12px;
      margin-bottom: 24px;
    }
    .option-btn {
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 14px 16px;
      border-radius: 12px;
      border: 1.5px solid var(--pw-border);
      background: #FFFFFF;
      text-align: left;
      cursor: pointer;
      transition: border-color 0.15s ease, background 0.15s ease;
      font-size: 15px;
      &:hover { border-color: var(--pw-purple); background: #FAF9FF; }
      &.selected { border-color: var(--pw-purple); background: var(--pw-purple-soft); }
    }
    .opt-key {
      width: 30px; height: 30px; border-radius: 8px;
      background: #F1F5F9; color: var(--pw-ink);
      display: grid; place-items: center; font-weight: 700; font-size: 13px; flex-shrink: 0;
    }
    .option-btn.selected .opt-key { background: var(--pw-purple); color: #fff; }
    .q-nav {
      display: flex; justify-content: space-between; align-items: center;
      gap: 12px; flex-wrap: wrap;
      padding-top: 16px; border-top: 1px solid var(--pw-border);
      .q-nav-left, .q-nav-right { display: flex; gap: 10px; }
    }
    .palette {
      padding: 20px;
      h3 { font-size: 16px; margin-bottom: 14px; }
    }
    .palette-grid {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 8px;
      margin-bottom: 16px;
      button {
        height: 40px;
        border-radius: 8px;
        border: 1.5px solid var(--pw-border);
        background: #fff;
        font-weight: 700;
        cursor: pointer;
        &.answered { background: #ECFDF3; border-color: var(--pw-success); color: var(--pw-success); }
        &.review { background: #FEF6E4; border-color: #D97706; color: #B45309; }
        &.current { box-shadow: 0 0 0 2.5px var(--pw-purple); }
      }
    }
    .legend {
      display: flex; flex-direction: column; gap: 6px; font-size: 12px; color: var(--pw-muted);
      i { display: inline-block; width: 10px; height: 10px; border-radius: 3px; margin-right: 6px; vertical-align: middle; }
      .lg-ans { background: var(--pw-success); }
      .lg-rev { background: #D97706; }
      .lg-un { background: #E5E7EB; }
    }
    .result-hero {
      padding: 28px 32px;
      display: flex; justify-content: space-between; align-items: center; gap: 20px; flex-wrap: wrap;
      background: linear-gradient(120deg, #F5F2FF 0%, #FFFFFF 100%);
      h1 { font-size: 28px; margin: 8px 0 4px; }
      p { margin: 0; color: var(--pw-muted); }
    }
    .score-ring {
      width: 112px; height: 112px; border-radius: 50%;
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      border: 6px solid var(--pw-danger);
      strong { font-size: 22px; }
      span { font-size: 12px; color: var(--pw-muted); font-weight: 600; }
      &.great { border-color: var(--pw-success); }
      &.mid { border-color: var(--pw-gold); }
    }
    .result-meta {
      display: grid; grid-template-columns: repeat(3, 1fr) auto; gap: 14px; margin: 18px 0 30px; align-items: center;
    }
    .mini-kpi {
      padding: 16px 20px;
      span { display: block; font-size: 12px; color: var(--pw-muted); }
      strong { font-size: 20px; }
    }
    .result-btns { display: flex; gap: 10px; flex-wrap: wrap; }
    .sol-heading { font-size: 22px; margin-bottom: 14px; }
    .review-list { display: flex; flex-direction: column; gap: 14px; }
    .review-card {
      padding: 20px; border-left: 4px solid var(--pw-border);
      &.ok { border-left-color: var(--pw-success); }
      &.wrong { border-left-color: var(--pw-danger); }
    }
    .rev-head { display: flex; justify-content: space-between; margin-bottom: 8px; }
    .rev-ans { display: flex; gap: 24px; margin: 12px 0; font-size: 13.5px; flex-wrap: wrap; }
    .rev-exp { background: #FAF9FF; padding: 12px 14px; border-radius: 10px; font-size: 13.5px; color: var(--pw-slate); }
    @media (max-width: 900px) {
      .quiz-layout { grid-template-columns: 1fr; }
      .result-meta { grid-template-columns: 1fr 1fr; }
    }
  `]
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
