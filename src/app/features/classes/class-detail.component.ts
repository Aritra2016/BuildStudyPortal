import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CatalogService } from '../../core/services/catalog.service';
import { ChapterSummary, ClassLevel, StudyNoteSummary, VideoLesson } from '../../core/models/portal.models';
import { VideoModalComponent } from '../../shared/components/video-modal/video-modal.component';

@Component({
  selector: 'app-class-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, VideoModalComponent],
  template: `
    @if (classInfo(); as cls) {
      <section class="cls-hero">
        <div class="container">
          <div class="crumb"><a routerLink="/">Home</a> / <a routerLink="/classes">Classes</a> / <span>{{ cls.label }}</span></div>
          <div class="hero-row">
            <div>
              <span class="badge badge-purple">{{ cls.gradeGroup }}</span>
              <h1>{{ cls.label }} Mathematics</h1>
              <p>{{ cls.tagline }}</p>
            </div>
            <div class="hero-kpis">
              <div><strong>{{ cls.chapterCount }}</strong><span>Chapters</span></div>
              <div><strong>{{ cls.noteCount }}</strong><span>Notes</span></div>
              <div><strong>{{ cls.mcqCount }}</strong><span>MCQs</span></div>
              <div><strong>{{ cls.videoCount }}</strong><span>Videos</span></div>
            </div>
          </div>
        </div>
      </section>
    }

    <section class="container" style="padding: 32px 20px;">
      <div class="tabs">
        <button type="button" [class.active]="tab() === 'chapters'" (click)="tab.set('chapters')">Chapters ({{ chapters().length }})</button>
        <button type="button" [class.active]="tab() === 'notes'" (click)="tab.set('notes')">Study Notes ({{ notes().length }})</button>
        <button type="button" [class.active]="tab() === 'videos'" (click)="tab.set('videos')">Sample Videos ({{ videos().length }})</button>
      </div>

      @if (loading()) {
        <div class="skeleton" style="height: 220px;"></div>
      } @else if (tab() === 'chapters') {
        <div class="chapter-list">
          @for (ch of chapters(); track ch.id) {
            <article class="chapter-card card">
              <div class="ch-num">CH {{ ch.chapterNumber < 10 ? '0' + ch.chapterNumber : ch.chapterNumber }}</div>
              <div class="ch-body">
                <div class="ch-top">
                  <span class="badge badge-purple">{{ ch.boardTag }}</span>
                  @if (ch.featured) {
                    <span class="badge badge-amber">High Weightage</span>
                  }
                </div>
                <h3>{{ ch.title }}</h3>
                <p>{{ ch.summary }}</p>
                <div class="ch-actions">
                  @if (firstNoteForChapter(ch.id); as note) {
                    <a [routerLink]="['/notes', note.slug]" class="btn btn-primary btn-sm">Read Study Notes</a>
                  }
                  @if (ch.mcqCount > 0) {
                    <a [routerLink]="['/quiz', ch.id]" class="btn btn-outline-purple btn-sm">Practice {{ ch.mcqCount }} MCQs</a>
                  }
                  @if (firstVideoForChapter(ch.id); as vid) {
                    <button type="button" class="btn btn-ghost btn-sm" (click)="playingVideo.set(vid)">▶ Watch Sample Video</button>
                  }
                </div>
              </div>
            </article>
          }
        </div>
      } @else if (tab() === 'notes') {
        @if (!notes().length) {
          <div class="empty-state"><h3>No notes published yet</h3><p>Add notes for this class from the Admin CMS.</p></div>
        } @else {
          <div class="notes-grid">
            @for (n of notes(); track n.id) {
              <a [routerLink]="['/notes', n.slug]" class="n-card card card-hover">
                <span class="badge badge-green">{{ n.chapterTitle }}</span>
                <h3>{{ n.title }}</h3>
                <p>{{ n.summary }}</p>
                <small>{{ n.readTimeMinutes }} min read • Open Reader →</small>
              </a>
            }
          </div>
        }
      } @else {
        @if (!videos().length) {
          <div class="empty-state"><h3>No videos uploaded yet</h3><p>Add sample video lectures for this class from the Admin CMS.</p></div>
        } @else {
          <div class="notes-grid">
            @for (v of videos(); track v.id) {
              <article class="v-card card card-hover" (click)="playingVideo.set(v)">
                <div class="v-banner">
                  <span class="badge badge-purple">{{ v.durationMinutes }} min</span>
                  <div class="play-btn">▶</div>
                </div>
                <div class="v-info">
                  <h3>{{ v.title }}</h3>
                  <p>{{ v.description }}</p>
                  <small>Faculty: {{ v.instructorName }}</small>
                </div>
              </article>
            }
          </div>
        }
      }
    </section>

    <app-video-modal [video]="playingVideo()" (close)="playingVideo.set(null)" />
  `,
  styles: [`
    .cls-hero {
      background: linear-gradient(180deg, #F5F2FF 0%, #FFFFFF 100%);
      border-bottom: 1px solid #EAE6FA;
      padding: 28px 0 36px;
    }
    .crumb {
      font-size: 13px;
      color: var(--pw-muted);
      margin-bottom: 14px;
      a:hover { color: var(--pw-purple); }
    }
    .hero-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 24px;
      flex-wrap: wrap;
      h1 { font-size: clamp(28px, 3.6vw, 40px); margin: 8px 0; }
      p { margin: 0; color: var(--pw-slate); max-width: 580px; }
    }
    .hero-kpis {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
      div {
        background: #FFFFFF;
        border: 1px solid var(--pw-border-purple);
        border-radius: 12px;
        padding: 12px 18px;
        text-align: center;
        min-width: 84px;
        strong { display: block; font-size: 20px; color: var(--pw-purple); }
        span { font-size: 12px; color: var(--pw-muted); }
      }
    }
    .tabs {
      display: flex;
      gap: 8px;
      border-bottom: 1.5px solid #ECEEF2;
      margin-bottom: 24px;
      overflow-x: auto;
      button {
        border: 0;
        background: transparent;
        padding: 12px 18px;
        font-size: 14px;
        font-weight: 700;
        color: var(--pw-muted);
        border-bottom: 2.5px solid transparent;
        cursor: pointer;
        white-space: nowrap;
        &.active { color: var(--pw-purple); border-bottom-color: var(--pw-purple); }
      }
    }
    .chapter-list { display: flex; flex-direction: column; gap: 16px; }
    .chapter-card {
      padding: 22px;
      display: flex;
      gap: 20px;
      align-items: flex-start;
    }
    .ch-num {
      background: var(--pw-purple-soft);
      color: var(--pw-purple);
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-weight: 800;
      font-size: 13px;
      padding: 10px 14px;
      border-radius: 12px;
      white-space: nowrap;
    }
    .ch-body {
      flex: 1;
      .ch-top { display: flex; gap: 8px; margin-bottom: 8px; }
      h3 { font-size: 19px; margin-bottom: 6px; }
      p { margin: 0 0 14px; color: var(--pw-muted); font-size: 14px; }
    }
    .ch-actions { display: flex; gap: 10px; flex-wrap: wrap; }
    .notes-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
      gap: 18px;
    }
    .n-card {
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      h3 { font-size: 17px; }
      p { margin: 0; font-size: 13.5px; color: var(--pw-muted); flex: 1; }
      small { font-weight: 700; color: var(--pw-purple); }
    }
    .v-card { overflow: hidden; cursor: pointer; }
    .v-banner {
      aspect-ratio: 16/9;
      background: linear-gradient(135deg, #211B52, #5A4BDA);
      position: relative;
      display: grid;
      place-items: center;
      .badge { position: absolute; top: 10px; right: 10px; background: rgba(255,255,255,0.92); }
      .play-btn {
        width: 48px; height: 48px; border-radius: 50%;
        background: #fff; color: var(--pw-purple);
        display: grid; place-items: center; font-size: 18px;
      }
    }
    .v-info {
      padding: 16px;
      h3 { font-size: 16px; margin-bottom: 6px; }
      p { font-size: 13px; color: var(--pw-muted); margin: 0 0 8px; }
      small { color: var(--pw-purple); font-weight: 600; }
    }
    @media (max-width: 640px) {
      .chapter-card { flex-direction: column; gap: 12px; }
    }
  `]
})
export class ClassDetailComponent implements OnInit {
  readonly classInfo = signal<ClassLevel | null>(null);
  readonly chapters = signal<ChapterSummary[]>([]);
  readonly notes = signal<StudyNoteSummary[]>([]);
  readonly videos = signal<VideoLesson[]>([]);
  readonly tab = signal<'chapters' | 'notes' | 'videos'>('chapters');
  readonly loading = signal(true);
  readonly playingVideo = signal<VideoLesson | null>(null);

  constructor(
    private readonly route: ActivatedRoute,
    private readonly catalog: CatalogService
  ) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const code = params.get('code') || 'class-10';
      this.loading.set(true);
      this.catalog.getClassByCode(code).subscribe({ next: c => this.classInfo.set(c) });
      this.catalog.getChapters(code).subscribe({
        next: list => {
          this.chapters.set(list);
          this.loading.set(false);
        },
        error: () => this.loading.set(false)
      });
      this.catalog.getNotes(code).subscribe({ next: n => this.notes.set(n) });
      this.catalog.getVideos(code, false).subscribe({ next: v => this.videos.set(v) });
    });
  }

  firstNoteForChapter(chapterId: number): StudyNoteSummary | undefined {
    return this.notes().find(n => n.chapterId === chapterId);
  }

  firstVideoForChapter(chapterId: number): VideoLesson | undefined {
    return this.videos().find(v => v.chapterId === chapterId);
  }
}
