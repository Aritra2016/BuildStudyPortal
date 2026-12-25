import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CatalogService } from '../../core/services/catalog.service';
import { ClassLevel, VideoLesson } from '../../core/models/portal.models';
import { VideoModalComponent } from '../../shared/components/video-modal/video-modal.component';

@Component({
  selector: 'app-videos-library',
  standalone: true,
  imports: [CommonModule, VideoModalComponent],
  template: `
    <section class="page-hero">
      <div class="container">
        <span class="badge badge-amber">Free Concept Lectures</span>
        <h1>Sample Video Library (Class V – XII)</h1>
        <p>Watch bite-sized concept explanations and one-shot board revision lectures from our math faculty.</p>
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
        <div class="skeleton" style="height: 220px;"></div>
      } @else if (!videos().length) {
        <div class="empty-state"><h3>No sample videos found</h3><p>Try another class filter.</p></div>
      } @else {
        <div class="vid-grid">
          @for (v of videos(); track v.id) {
            <article class="v-card card card-hover" (click)="playingVideo.set(v)">
              <div class="v-thumb">
                <span class="v-cls">{{ v.classLabel }}</span>
                <span class="v-dur">{{ v.durationMinutes }} min</span>
                <div class="play-ring">▶</div>
              </div>
              <div class="v-body">
                <span class="ch-tag">{{ v.chapterTitle }}</span>
                <h3>{{ v.title }}</h3>
                <p>{{ v.description }}</p>
                <div class="v-foot">
                  <strong>{{ v.instructorName }}</strong>
                  <span>Watch Now →</span>
                </div>
              </div>
            </article>
          }
        </div>
      }
    </section>

    <app-video-modal [video]="playingVideo()" (close)="playingVideo.set(null)" />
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
      display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 24px;
      button {
        padding: 8px 14px; border-radius: 999px; border: 1.5px solid var(--pw-border);
        background: #fff; font-size: 13px; font-weight: 600; color: var(--pw-slate); cursor: pointer;
        &.active { background: var(--pw-purple); border-color: var(--pw-purple); color: #fff; }
      }
    }
    .vid-grid {
      display: grid; grid-template-columns: repeat(auto-fill, minmax(290px, 1fr)); gap: 20px;
    }
    .v-card { overflow: hidden; cursor: pointer; display: flex; flex-direction: column; }
    .v-thumb {
      aspect-ratio: 16/9;
      background: linear-gradient(135deg, #1E1B4B 0%, #5A4BDA 100%);
      position: relative; display: grid; place-items: center;
      .v-cls { position: absolute; top: 10px; left: 10px; background: rgba(255,255,255,0.92); color: var(--pw-purple-dark); padding: 3px 9px; border-radius: 6px; font-size: 11px; font-weight: 700; }
      .v-dur { position: absolute; bottom: 10px; right: 10px; background: rgba(0,0,0,0.7); color: #fff; padding: 2px 8px; border-radius: 6px; font-size: 11px; font-weight: 600; }
      .play-ring { width: 52px; height: 52px; border-radius: 50%; background: #fff; color: var(--pw-purple); display: grid; place-items: center; font-size: 18px; }
    }
    .v-body {
      padding: 16px; display: flex; flex-direction: column; gap: 6px; flex: 1;
      .ch-tag { font-size: 11px; font-weight: 700; color: var(--pw-purple); text-transform: uppercase; }
      h3 { font-size: 16px; }
      p { margin: 0; color: var(--pw-muted); font-size: 13px; flex: 1; }
      .v-foot { display: flex; justify-content: space-between; align-items: center; padding-top: 10px; border-top: 1px solid #F1F1F5; font-size: 12.5px; span { color: var(--pw-purple); font-weight: 700; } }
    }
  `]
})
export class VideosLibraryComponent implements OnInit {
  readonly classes = signal<ClassLevel[]>([]);
  readonly videos = signal<VideoLesson[]>([]);
  readonly selectedClass = signal('');
  readonly loading = signal(true);
  readonly playingVideo = signal<VideoLesson | null>(null);

  constructor(private readonly catalog: CatalogService) {}

  ngOnInit(): void {
    this.catalog.getClasses().subscribe({ next: c => this.classes.set(c) });
    this.loadVideos('');
  }

  selectClass(code: string): void {
    this.selectedClass.set(code);
    this.loadVideos(code);
  }

  private loadVideos(code: string): void {
    this.loading.set(true);
    this.catalog.getVideos(code || undefined, false).subscribe({
      next: list => {
        this.videos.set(list);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }
}
