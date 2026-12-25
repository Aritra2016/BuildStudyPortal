import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CatalogService } from '../../../core/services/catalog.service';
import { ClassLevel, StudyNoteSummary } from '../../../core/models/portal.models';

@Component({
  selector: 'app-notes-library',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './notes-library.component.html',
  styleUrl: './notes-library.component.css'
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
