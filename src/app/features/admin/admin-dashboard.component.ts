import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../core/services/admin.service';
import { CatalogService } from '../../core/services/catalog.service';
import { ToastService } from '../../core/services/toast.service';
import { AdminStats, ChapterSummary, Inquiry, StudyNoteSummary, VideoLesson } from '../../core/models/portal.models';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="admin-hero">
      <div class="container">
        <span class="badge badge-purple">Protected CMS</span>
        <h1>MathSutra Admin Console</h1>
        <p>Manage Class V – XII chapters, LaTeX study notes, MCQs, sample videos, and student callback inquiries.</p>
      </div>
    </section>

    <div class="container" style="padding: 28px 20px 56px;">
      @if (stats(); as s) {
        <div class="stats-grid">
          <div class="st card"><span>Students</span><strong>{{ s.totalStudents }}</strong></div>
          <div class="st card"><span>Chapters</span><strong>{{ s.totalChapters }}</strong></div>
          <div class="st card"><span>Notes</span><strong>{{ s.totalNotes }}</strong></div>
          <div class="st card"><span>MCQs</span><strong>{{ s.totalMcqs }}</strong></div>
          <div class="st card"><span>Videos</span><strong>{{ s.totalVideos }}</strong></div>
          <div class="st card"><span>Inquiries</span><strong>{{ s.openInquiries }}</strong></div>
        </div>
      }

      <div class="tabs">
        <button type="button" [class.active]="tab() === 'chapter'" (click)="tab.set('chapter')">Chapters</button>
        <button type="button" [class.active]="tab() === 'note'" (click)="tab.set('note')">Study Notes</button>
        <button type="button" [class.active]="tab() === 'mcq'" (click)="tab.set('mcq')">MCQs</button>
        <button type="button" [class.active]="tab() === 'video'" (click)="tab.set('video')">Sample Videos</button>
        <button type="button" [class.active]="tab() === 'inquiry'" (click)="tab.set('inquiry')">Inquiries ({{ inquiries().length }})</button>
      </div>

      @if (tab() === 'chapter') {
        <div class="admin-split">
          <form class="card form-panel" (ngSubmit)="addChapter()">
            <h3>Add Chapter</h3>
            <div class="form-field">
              <label>Class</label>
              <select [(ngModel)]="chapterForm.classCode" name="chClass">
                <option value="class-5">Class V</option><option value="class-6">Class VI</option>
                <option value="class-7">Class VII</option><option value="class-8">Class VIII</option>
                <option value="class-9">Class IX</option><option value="class-10">Class X</option>
                <option value="class-11">Class XI</option><option value="class-12">Class XII</option>
              </select>
            </div>
            <div class="form-field"><label>Title</label><input [(ngModel)]="chapterForm.title" name="chTitle" required /></div>
            <div class="form-field"><label>Summary</label><textarea [(ngModel)]="chapterForm.summary" name="chSummary" required></textarea></div>
            <div class="form-row-2">
              <div class="form-field"><label>Chapter #</label><input type="number" [(ngModel)]="chapterForm.chapterNumber" name="chNum" min="1" /></div>
              <div class="form-field"><label>Board Tag</label><input [(ngModel)]="chapterForm.boardTag" name="chBoard" /></div>
            </div>
            <button type="submit" class="btn btn-primary" style="width:100%">Create Chapter</button>
          </form>

          <div class="card list-panel">
            <h3>Existing Chapters ({{ chapters().length }})</h3>
            @for (ch of chapters(); track ch.id) {
              <div class="item-row">
                <div><strong>{{ ch.classLabel }} — {{ ch.title }}</strong><small>{{ ch.noteCount }} notes • {{ ch.mcqCount }} MCQs</small></div>
                <button type="button" class="btn btn-ghost btn-sm" (click)="deleteChapter(ch.id)">Delete</button>
              </div>
            }
          </div>
        </div>
      }

      @if (tab() === 'note') {
        <div class="admin-split">
          <form class="card form-panel" (ngSubmit)="addNote()">
            <h3>Publish Study Note (Markdown + LaTeX)</h3>
            <div class="form-field">
              <label>Chapter</label>
              <select [(ngModel)]="noteForm.chapterId" name="nCh">
                @for (ch of chapters(); track ch.id) {
                  <option [ngValue]="ch.id">{{ ch.classLabel }} — {{ ch.title }}</option>
                }
              </select>
            </div>
            <div class="form-field"><label>Title</label><input [(ngModel)]="noteForm.title" name="nTitle" required /></div>
            <div class="form-field"><label>Summary</label><input [(ngModel)]="noteForm.summary" name="nSum" required /></div>
            <div class="form-field"><label>Content (use $...$ or $$...$$ for LaTeX)</label><textarea [(ngModel)]="noteForm.contentMd" name="nMd" required style="min-height:130px"></textarea></div>
            <div class="form-field"><label>Formula Sheet (optional)</label><textarea [(ngModel)]="noteForm.formulaSheetMd" name="nFormula"></textarea></div>
            <button type="submit" class="btn btn-primary" style="width:100%">Publish Note</button>
          </form>

          <div class="card list-panel">
            <h3>Published Notes ({{ notes().length }})</h3>
            @for (n of notes(); track n.id) {
              <div class="item-row">
                <div><strong>{{ n.title }}</strong><small>{{ n.classLabel }} • {{ n.chapterTitle }}</small></div>
                <button type="button" class="btn btn-ghost btn-sm" (click)="deleteNote(n.id)">Delete</button>
              </div>
            }
          </div>
        </div>
      }

      @if (tab() === 'mcq') {
        <form class="card form-panel" style="max-width: 740px;" (ngSubmit)="addMcq()">
          <h3>Add MCQ Question</h3>
          <div class="form-field">
            <label>Chapter</label>
            <select [(ngModel)]="mcqForm.chapterId" name="mCh">
              @for (ch of chapters(); track ch.id) {
                <option [ngValue]="ch.id">{{ ch.classLabel }} — {{ ch.title }}</option>
              }
            </select>
          </div>
          <div class="form-field"><label>Question (supports LaTeX)</label><textarea [(ngModel)]="mcqForm.questionText" name="mQ" required></textarea></div>
          <div class="form-row-2">
            <div class="form-field"><label>Option A</label><input [(ngModel)]="mcqForm.optionA" name="mA" required /></div>
            <div class="form-field"><label>Option B</label><input [(ngModel)]="mcqForm.optionB" name="mB" required /></div>
            <div class="form-field"><label>Option C</label><input [(ngModel)]="mcqForm.optionC" name="mC" required /></div>
            <div class="form-field"><label>Option D</label><input [(ngModel)]="mcqForm.optionD" name="mD" required /></div>
          </div>
          <div class="form-row-2">
            <div class="form-field">
              <label>Correct Option</label>
              <select [(ngModel)]="mcqForm.correctOption" name="mCor">
                <option value="A">A</option><option value="B">B</option><option value="C">C</option><option value="D">D</option>
              </select>
            </div>
            <div class="form-field">
              <label>Difficulty</label>
              <select [(ngModel)]="mcqForm.difficulty" name="mDiff">
                <option value="EASY">Easy</option><option value="MEDIUM">Medium</option><option value="HARD">Hard</option>
              </select>
            </div>
          </div>
          <div class="form-field"><label>Step-by-step Explanation</label><textarea [(ngModel)]="mcqForm.explanation" name="mExp" required></textarea></div>
          <button type="submit" class="btn btn-primary">Save MCQ</button>
        </form>
      }

      @if (tab() === 'video') {
        <div class="admin-split">
          <form class="card form-panel" (ngSubmit)="addVideo()">
            <h3>Add Sample Video Lecture</h3>
            <div class="form-field">
              <label>Chapter</label>
              <select [(ngModel)]="videoForm.chapterId" name="vCh">
                @for (ch of chapters(); track ch.id) {
                  <option [ngValue]="ch.id">{{ ch.classLabel }} — {{ ch.title }}</option>
                }
              </select>
            </div>
            <div class="form-field"><label>Title</label><input [(ngModel)]="videoForm.title" name="vTitle" required /></div>
            <div class="form-field"><label>Instructor</label><input [(ngModel)]="videoForm.instructorName" name="vInst" required /></div>
            <div class="form-field"><label>YouTube Embed / MP4 URL</label><input [(ngModel)]="videoForm.videoUrl" name="vUrl" required placeholder="https://www.youtube.com/embed/..." /></div>
            <div class="form-field"><label>Duration (minutes)</label><input type="number" [(ngModel)]="videoForm.durationMinutes" name="vDur" min="1" /></div>
            <div class="form-field"><label>Description</label><textarea [(ngModel)]="videoForm.description" name="vDesc" required></textarea></div>
            <button type="submit" class="btn btn-primary" style="width:100%">Add Video</button>
          </form>

          <div class="card list-panel">
            <h3>Uploaded Videos ({{ videos().length }})</h3>
            @for (v of videos(); track v.id) {
              <div class="item-row">
                <div><strong>{{ v.title }}</strong><small>{{ v.classLabel }} • {{ v.instructorName }}</small></div>
                <button type="button" class="btn btn-ghost btn-sm" (click)="deleteVideo(v.id)">Delete</button>
              </div>
            }
          </div>
        </div>
      }

      @if (tab() === 'inquiry') {
        <div class="card list-panel">
          <h3>Student Callback Inquiries</h3>
          @if (!inquiries().length) {
            <p style="color: var(--pw-muted);">No inquiries submitted yet.</p>
          } @else {
            @for (inq of inquiries(); track inq.id) {
              <div class="item-row">
                <div>
                  <strong>{{ inq.studentName }} ({{ inq.classCode.toUpperCase() }})</strong>
                  <small>{{ inq.phone }} — {{ inq.message || 'Callback requested' }}</small>
                </div>
                <span class="badge badge-purple">{{ inq.status }}</span>
              </div>
            }
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .admin-hero {
      background: linear-gradient(180deg, #F5F2FF 0%, #FFFFFF 100%);
      border-bottom: 1px solid #EAE6FA;
      padding: 34px 0 24px;
      h1 { font-size: 30px; margin: 8px 0 6px; }
      p { margin: 0; color: var(--pw-muted); }
    }
    .stats-grid {
      display: grid; grid-template-columns: repeat(6, 1fr); gap: 14px; margin-bottom: 24px;
    }
    .st {
      padding: 16px;
      span { display: block; font-size: 12px; color: var(--pw-muted); }
      strong { font-size: 24px; font-family: 'Plus Jakarta Sans', sans-serif; color: var(--pw-purple-dark); }
    }
    .tabs {
      display: flex; gap: 8px; border-bottom: 1.5px solid #ECEEF2; margin-bottom: 22px; overflow-x: auto;
      button {
        border: 0; background: transparent; padding: 11px 18px; font-weight: 700; color: var(--pw-muted);
        border-bottom: 2.5px solid transparent; cursor: pointer; white-space: nowrap;
        &.active { color: var(--pw-purple); border-bottom-color: var(--pw-purple); }
      }
    }
    .admin-split { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; align-items: start; }
    .form-panel, .list-panel {
      padding: 22px;
      h3 { font-size: 17px; margin-bottom: 16px; }
    }
    .form-row-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .item-row {
      display: flex; justify-content: space-between; align-items: center; gap: 12px;
      padding: 12px 0; border-bottom: 1px solid #F1F1F5;
      &:last-child { border-bottom: 0; }
      strong { display: block; font-size: 14px; }
      small { color: var(--pw-muted); font-size: 12px; }
    }
    @media (max-width: 960px) {
      .stats-grid { grid-template-columns: repeat(3, 1fr); }
      .admin-split { grid-template-columns: 1fr; }
    }
  `]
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

  addChapter(): void {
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

  addNote(): void {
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

  addMcq(): void {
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

  addVideo(): void {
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
