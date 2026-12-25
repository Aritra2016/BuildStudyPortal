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
  templateUrl: './note-reader.component.html',
  styleUrl: './note-reader.component.css'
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
