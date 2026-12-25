import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { AdminService } from '../../../core/services/admin.service';
import { CatalogService } from '../../../core/services/catalog.service';
import { ToastService } from '../../../core/services/toast.service';
import { AdminStats, ChapterSummary, Inquiry, StudyNoteSummary, VideoLesson } from '../../../core/models/portal.models';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.css'
})
export class AdminDashboardComponent implements OnInit {
  readonly tab = signal<'chapter' | 'note' | 'mcq' | 'video' | 'inquiry'>('chapter');
  readonly stats = signal<AdminStats | null>(null);
  readonly chapters = signal<ChapterSummary[]>([]);
  readonly notes = signal<StudyNoteSummary[]>([]);
  readonly videos = signal<VideoLesson[]>([]);
  readonly inquiries = signal<Inquiry[]>([]);

  chapterForm = { classCode: 'class-10', title: '', summary: '', chapterNumber: 3, boardTag: 'CBSE / NCERT', featured: false };
  noteForm = { chapterId: 0, title: '', summary: '', contentMd: '', formulaSheetMd: '', readTimeMinutes: 10, published: true };
  mcqForm: {
    chapterId: number; questionText: string; optionA: string; optionB: string; optionC: string; optionD: string;
    correctOption: 'A' | 'B' | 'C' | 'D'; explanation: string; difficulty: 'EASY' | 'MEDIUM' | 'HARD'; marks: number;
  } = {
    chapterId: 0, questionText: '', optionA: '', optionB: '', optionC: '', optionD: '',
    correctOption: 'A', explanation: '', difficulty: 'MEDIUM', marks: 1
  };
  videoForm = { chapterId: 0, title: '', description: '', instructorName: '', videoUrl: '', durationMinutes: 20, sample: true };

  constructor(
    private readonly admin: AdminService,
    private readonly catalog: CatalogService,
    private readonly toast: ToastService
  ) {}

  ngOnInit(): void {
    this.refresh();
  }

  refresh(): void {
    this.admin.getStats().subscribe({ next: s => this.stats.set(s) });
    this.catalog.getChapters().subscribe({
      next: list => {
        this.chapters.set(list);
        if (list.length) {
          if (!this.noteForm.chapterId) this.noteForm.chapterId = list[0].id;
          if (!this.mcqForm.chapterId) this.mcqForm.chapterId = list[0].id;
          if (!this.videoForm.chapterId) this.videoForm.chapterId = list[0].id;
        }
      }
    });
    this.catalog.getNotes().subscribe({ next: n => this.notes.set(n) });
    this.catalog.getVideos().subscribe({ next: v => this.videos.set(v) });
    this.admin.getInquiries().subscribe({ next: i => this.inquiries.set(i) });
  }

  addChapter(event: SubmitEvent, form: NgForm): void {
    event.preventDefault();
    if (form.invalid) {
      form.control.markAllAsTouched();
      this.toast.error('Please fill all required chapter fields.');
      return;
    }
    this.admin.createChapter(this.chapterForm).subscribe({
      next: () => {
        this.toast.success('Chapter created.');
        this.chapterForm.title = '';
        this.chapterForm.summary = '';
        this.refresh();
      },
      error: e => this.toast.error(e?.error?.message || 'Could not create chapter.')
    });
  }

  deleteChapter(id: number): void {
    this.admin.deleteChapter(id).subscribe({ next: () => { this.toast.success('Chapter deleted.'); this.refresh(); } });
  }

  addNote(event: SubmitEvent, form: NgForm): void {
    event.preventDefault();
    if (form.invalid) {
      form.control.markAllAsTouched();
      this.toast.error('Please fill all required note fields.');
      return;
    }
    this.admin.createNote(this.noteForm).subscribe({
      next: () => {
        this.toast.success('Study note published.');
        this.noteForm.title = '';
        this.noteForm.summary = '';
        this.noteForm.contentMd = '';
        this.noteForm.formulaSheetMd = '';
        this.refresh();
      },
      error: e => this.toast.error(e?.error?.message || 'Could not publish note.')
    });
  }

  deleteNote(id: number): void {
    this.admin.deleteNote(id).subscribe({ next: () => { this.toast.success('Note deleted.'); this.refresh(); } });
  }

  addMcq(event: SubmitEvent, form: NgForm): void {
    event.preventDefault();
    if (form.invalid) {
      form.control.markAllAsTouched();
      this.toast.error('Please fill all required MCQ fields.');
      return;
    }
    this.admin.createMcq(this.mcqForm).subscribe({
      next: () => {
        this.toast.success('MCQ added.');
        this.mcqForm.questionText = '';
        this.mcqForm.optionA = '';
        this.mcqForm.optionB = '';
        this.mcqForm.optionC = '';
        this.mcqForm.optionD = '';
        this.mcqForm.explanation = '';
        this.refresh();
      },
      error: e => this.toast.error(e?.error?.message || 'Could not add MCQ.')
    });
  }

  addVideo(event: SubmitEvent, form: NgForm): void {
    event.preventDefault();
    if (form.invalid) {
      form.control.markAllAsTouched();
      this.toast.error('Please fill all required video fields.');
      return;
    }
    this.admin.createVideo(this.videoForm).subscribe({
      next: () => {
        this.toast.success('Sample video added.');
        this.videoForm.title = '';
        this.videoForm.description = '';
        this.videoForm.videoUrl = '';
        this.refresh();
      },
      error: e => this.toast.error(e?.error?.message || 'Could not add video.')
    });
  }

  deleteVideo(id: number): void {
    this.admin.deleteVideo(id).subscribe({ next: () => { this.toast.success('Video deleted.'); this.refresh(); } });
  }
}
