import { Component, OnInit, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CatalogService } from '../../core/services/catalog.service';
import { ClassLevel, StudyNoteSummary } from '../../core/models/portal.models';

@Component({
  selector: 'app-notes-library',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="page-hero">
      <div class="container">
        <span class="badge badge-green">Free PDF &amp; LaTeX Notes</span>
        <h1>Study Notes Library (Class V – XII)</h1>
        <p>Filter revision notes and formula sheets by class. Open any note for distraction-free reading and printing.</p>
      </div>
    </section>

    <section class="container" style="padding: 32px 20px;">
      <div class="filter-bar">
        <button type="button" [class.active]="selectedClass() === ''" (click)="selectClass('')">All Classes</button>
        @for (cls of classes(); track cls.code) {
          <button type="button" [class.active]="selectedClass() === cls.code" (click)="selectClass(cls.code)">
            {{ cls.romanLabel }}
          </button>
        }
      </div>

      @if (loading()) {
        <div class="skeleton" style="height: 200px;"></div>
      } @else if (!notes().length) {
        <div class="empty-state"><h3>No notes found</h3><p>Try selecting another class.</p></div>
      } @else {
        <div class="notes-grid">
          @for (note of notes(); track note.id) {
            <a [routerLink]="['/notes', note.slug]" class="note-card card card-hover">
              <div class="nc-top">
                <span class="badge badge-purple">{{ note.classLabel }}</span>
                <small>{{ note.readTimeMinutes }} min read</small>
              </div>
              <h3>{{ note.title }}</h3>
              <p>{{ note.summary }}</p>
              <div class="nc-foot">
                <span>{{ note.chapterTitle }}</span>
                <strong>Open Note →</strong>
              </div>
            </a>
          }
        </div>
      }
    </section>
  `,
  styles: [`
    .page-hero {
      background: linear-gradient(180deg, #F6F4FF 0%, #FFFFFF 100%);
      border-bottom: 1px solid #ECEAF7;
      padding: 40px 0 30px;
      h1 { font-size: clamp(28px, 3.6vw, 38px); margin: 10px 0 8px; }
      p { margin: 0; color: var(--pw-muted); }
    }
    .filter-bar {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
      margin-bottom: 24px;
      button {
        padding: 8px 14px;
        border-radius: 999px;
        border: 1.5px solid var(--pw-border);
        background: #fff;
        font-size: 13px;
        font-weight: 600;
        color: var(--pw-slate);
        cursor: pointer;
        &.active { background: var(--pw-purple); border-color: var(--pw-purple); color: #fff; }
      }
    }
    .notes-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 18px;
    }
    .note-card {
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      .nc-top { display: flex; justify-content: space-between; align-items: center; }
      small { color: var(--pw-muted); font-size: 12px; }
      h3 { font-size: 17px; }
      p { margin: 0; color: var(--pw-muted); font-size: 13.5px; flex: 1; }
      .nc-foot {
        display: flex; justify-content: space-between; align-items: center;
        padding-top: 10px; border-top: 1px solid #F1F1F5; font-size: 12.5px;
        strong { color: var(--pw-purple); }
      }
    }
  `]
})
export class NotesLibraryComponent implements OnInit {
  readonly classes = signal<ClassLevel[]>([]);
  readonly notes = signal<StudyNoteSummary[]>([]);
  readonly selectedClass = signal('');
  readonly loading = signal(true);

  constructor(private readonly catalog: CatalogService) {}

  ngOnInit(): void {
    this.catalog.getClasses().subscribe({ next: c => this.classes.set(c) });
    this.loadNotes('');
  }

  selectClass(code: string): void {
    this.selectedClass.set(code);
    this.loadNotes(code);
  }

  private loadNotes(code: string): void {
    this.loading.set(true);
    this.catalog.getNotes(code || undefined).subscribe({
      next: list => {
        this.notes.set(list);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }
}
