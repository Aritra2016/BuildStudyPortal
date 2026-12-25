import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CatalogService } from '../../core/services/catalog.service';
import { ProgressService } from '../../core/services/progress.service';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { StudyNoteDetail } from '../../core/models/portal.models';
import { MathTextComponent } from '../../shared/components/math-text/math-text.component';

@Component({
  selector: 'app-note-reader',
  standalone: true,
  imports: [CommonModule, RouterLink, MathTextComponent],
  template: `
    @if (loading()) {
      <div class="container" style="padding: 40px 20px;">
        <div class="skeleton" style="height: 420px;"></div>
      </div>
    } @else {
      @if (note(); as n) {
      <section class="reader-top no-print">
        <div class="container top-inner">
          <div>
            <div class="crumb">
              <a routerLink="/">Home</a> / <a [routerLink]="['/classes', n.classCode]">{{ n.classLabel }}</a> / <span>{{ n.chapterTitle }}</span>
            </div>
            <h1>{{ n.title }}</h1>
            <div class="meta-row">
              <span class="badge badge-purple">{{ n.classLabel }}</span>
              <span>{{ n.readTimeMinutes }} min read</span>
              <span>{{ n.viewCount }} views</span>
            </div>
          </div>
          <div class="top-actions">
            <button type="button" class="btn btn-outline-purple btn-sm" (click)="toggleBookmark(n)">
              {{ bookmarked() ? '★ Bookmarked' : '☆ Bookmark' }}
            </button>
            <button type="button" class="btn btn-ghost btn-sm" (click)="printNote()">Print / Save PDF</button>
            <a [routerLink]="['/quiz', n.chapterId]" class="btn btn-primary btn-sm">Practice MCQs →</a>
          </div>
        </div>
      </section>

      <div class="container reader-grid">
        <article class="note-sheet card">
          <p class="lead">{{ n.summary }}</p>
          <app-math-text [content]="n.contentMd" />
        </article>

        <aside class="side-rail no-print">
          @if (n.formulaSheetMd) {
            <div class="formula-box card">
              <span class="badge badge-amber">Quick Revision</span>
              <h3>Key Formula Sheet</h3>
              <app-math-text [content]="n.formulaSheetMd" />
            </div>
          }

          <div class="cta-side card">
            <h4>Ready to test this chapter?</h4>
            <p>Attempt chapter-wise MCQs with instant explanations and accuracy tracking.</p>
            <a [routerLink]="['/quiz', n.chapterId]" class="btn btn-primary" style="width: 100%;">Start MCQ Test</a>
            <a [routerLink]="['/classes', n.classCode]" class="btn btn-ghost" style="width: 100%; margin-top: 8px;">Back to {{ n.classLabel }}</a>
          </div>
        </aside>
      </div>
      } @else {
      <div class="container" style="padding: 60px 20px;">
        <div class="empty-state">
          <h3>Study note not found</h3>
          <a routerLink="/notes" class="btn btn-primary">Browse All Notes</a>
        </div>
      </div>
      }
    }
  `,
  styles: [`
    .reader-top {
      background: linear-gradient(180deg, #F5F2FF 0%, #FFFFFF 100%);
      border-bottom: 1px solid #EAE6FA;
      padding: 28px 0 24px;
    }
    .top-inner {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 20px;
      flex-wrap: wrap;
      h1 { font-size: clamp(24px, 3vw, 34px); margin: 8px 0 10px; max-width: 760px; }
    }
    .crumb { font-size: 13px; color: var(--pw-muted); a:hover { color: var(--pw-purple); } }
    .meta-row {
      display: flex;
      align-items: center;
      gap: 12px;
      font-size: 13px;
      color: var(--pw-muted);
      font-weight: 500;
    }
    .top-actions { display: flex; gap: 10px; flex-wrap: wrap; }
    .reader-grid {
      display: grid;
      grid-template-columns: minmax(0, 1fr) 330px;
      gap: 24px;
      padding: 32px 20px;
      align-items: start;
    }
    .note-sheet {
      padding: 34px 36px;
      .lead {
        font-size: 16px;
        color: var(--pw-slate);
        background: #FAF9FF;
        padding: 14px 18px;
        border-radius: 12px;
        border: 1px solid #EAE6FA;
        margin: 0 0 20px;
      }
    }
    .side-rail {
      display: flex;
      flex-direction: column;
      gap: 18px;
      position: sticky;
      top: 94px;
    }
    .formula-box {
      padding: 20px;
      border-color: var(--pw-border-purple);
      h3 { font-size: 17px; margin: 10px 0 12px; }
    }
    .cta-side {
      padding: 20px;
      background: linear-gradient(135deg, #F6F4FF, #FFFFFF);
      h4 { font-size: 16px; margin-bottom: 6px; }
      p { margin: 0 0 14px; font-size: 13px; color: var(--pw-muted); }
    }
    @media (max-width: 960px) {
      .reader-grid { grid-template-columns: 1fr; }
      .side-rail { position: static; }
      .note-sheet { padding: 24px 20px; }
    }
  `]
})
export class NoteReaderComponent implements OnInit {
  readonly note = signal<StudyNoteDetail | null>(null);
  readonly loading = signal(true);
  readonly bookmarked = signal(false);

  constructor(
    private readonly route: ActivatedRoute,
    private readonly catalog: CatalogService,
    private readonly progress: ProgressService,
    private readonly auth: AuthService,
    private readonly toast: ToastService
  ) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const slug = params.get('slug') || '';
      this.loading.set(true);
      this.catalog.getNoteBySlug(slug).subscribe({
        next: data => {
          this.note.set(data);
          this.loading.set(false);
        },
        error: () => {
          this.note.set(null);
          this.loading.set(false);
        }
      });
    });
  }

  toggleBookmark(n: StudyNoteDetail): void {
    if (!this.auth.isLoggedIn()) {
      this.toast.info('Please sign in to bookmark study notes.');
      return;
    }
    this.progress.toggleBookmark({
      itemType: 'NOTE',
      itemId: n.id,
      itemTitle: n.title,
      itemSubtitle: `${n.classLabel} • ${n.chapterTitle}`,
      itemLink: `/notes/${n.slug}`
    }).subscribe({
      next: res => {
        this.bookmarked.set(res.data !== null);
        this.toast.success(res.message);
      },
      error: () => this.toast.error('Could not update bookmark.')
    });
  }

  printNote(): void {
    window.print();
  }
}
