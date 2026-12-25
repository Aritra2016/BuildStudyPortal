import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ProgressService } from '../../core/services/progress.service';
import { DashboardData } from '../../core/models/portal.models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="dash-hero">
      <div class="container hero-inner">
        <div>
          <span class="badge badge-purple">Student Dashboard</span>
          <h1>Hello, {{ auth.currentUser()?.fullName }}</h1>
          <p>Target Class: <strong>{{ (auth.currentUser()?.targetClassCode || 'class-10').toUpperCase() }}</strong></p>
        </div>
        <a [routerLink]="['/classes', auth.currentUser()?.targetClassCode || 'class-10']" class="btn btn-primary">
          Open My Class →
        </a>
      </div>
    </section>

    <div class="container" style="padding: 32px 20px;">
      @if (loading()) {
        <div class="skeleton" style="height: 240px;"></div>
      } @else {
        @if (data(); as d) {
        <div class="kpi-row">
          <div class="kpi card"><span>Quizzes Attempted</span><strong>{{ d.totalAttempts }}</strong></div>
          <div class="kpi card"><span>Average Accuracy</span><strong style="color: var(--pw-purple)">{{ d.averageAccuracy }}%</strong></div>
          <div class="kpi card"><span>Saved Bookmarks</span><strong>{{ d.bookmarkCount }}</strong></div>
        </div>

        <div class="dash-grid">
          <section class="card panel">
            <h2>Recent Quiz Attempts</h2>
            @if (!d.recentAttempts.length) {
              <p class="muted">You haven't attempted any MCQ test yet. <a routerLink="/classes/class-10">Take your first test →</a></p>
            } @else {
              <div class="attempt-list">
                @for (a of d.recentAttempts; track a.id) {
                  <div class="attempt-row">
                    <div>
                      <strong>{{ a.chapterTitle }}</strong>
                      <small>{{ a.classCode.toUpperCase() }} • {{ a.correctCount }}/{{ a.totalQuestions }} correct</small>
                    </div>
                    <span class="badge" [class]="a.scorePercent >= 70 ? 'badge-green' : 'badge-amber'">{{ a.scorePercent }}%</span>
                  </div>
                }
              </div>
            }
          </section>

          <section class="card panel">
            <h2>Bookmarked Notes &amp; Videos</h2>
            @if (!d.bookmarks.length) {
              <p class="muted">Bookmark any study note while reading to keep it handy for revision.</p>
            } @else {
              <div class="attempt-list">
                @for (b of d.bookmarks; track b.id) {
                  <a [routerLink]="b.itemLink" class="attempt-row link-row">
                    <div>
                      <strong>{{ b.itemTitle }}</strong>
                      <small>{{ b.itemSubtitle }}</small>
                    </div>
                    <span class="badge badge-purple">{{ b.itemType }}</span>
                  </a>
                }
              </div>
            }
          </section>
        </div>
        }
      }
    </div>
  `,
  styles: [`
    .dash-hero {
      background: linear-gradient(180deg, #F5F2FF 0%, #FFFFFF 100%);
      border-bottom: 1px solid #EAE6FA;
      padding: 36px 0 28px;
    }
    .hero-inner {
      display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap;
      h1 { font-size: 30px; margin: 8px 0 4px; }
      p { margin: 0; color: var(--pw-muted); }
    }
    .kpi-row {
      display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; margin-bottom: 24px;
    }
    .kpi {
      padding: 22px;
      span { display: block; font-size: 13px; color: var(--pw-muted); }
      strong { font-size: 28px; font-family: 'Plus Jakarta Sans', sans-serif; }
    }
    .dash-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
    .panel {
      padding: 22px;
      h2 { font-size: 18px; margin-bottom: 14px; }
    }
    .attempt-list { display: flex; flex-direction: column; gap: 10px; }
    .attempt-row {
      display: flex; justify-content: space-between; align-items: center; gap: 12px;
      padding: 12px 14px; border-radius: 10px; border: 1px solid var(--pw-border); background: #FAF9FF;
      strong { display: block; font-size: 14px; }
      small { color: var(--pw-muted); font-size: 12px; }
    }
    .link-row:hover { border-color: var(--pw-purple); }
    .muted { color: var(--pw-muted); font-size: 14px; a { color: var(--pw-purple); font-weight: 600; } }
    @media (max-width: 820px) {
      .kpi-row, .dash-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class DashboardComponent implements OnInit {
  readonly data = signal<DashboardData | null>(null);
  readonly loading = signal(true);

  constructor(
    public readonly auth: AuthService,
    private readonly progress: ProgressService
  ) {}

  ngOnInit(): void {
    this.progress.getDashboard().subscribe({
      next: d => {
        this.data.set(d);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }
}
