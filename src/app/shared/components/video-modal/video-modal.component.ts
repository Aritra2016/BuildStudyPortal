import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { VideoLesson } from '../../../core/models/portal.models';

@Component({
  selector: 'app-video-modal',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (video) {
      <div class="modal-backdrop" (click)="close.emit()">
        <div class="modal-card" (click)="$event.stopPropagation()">
          <div class="modal-head">
            <div>
              <span class="badge badge-purple">{{ video.classLabel }} • Sample Lecture</span>
              <h3>{{ video.title }}</h3>
            </div>
            <button type="button" class="close-btn" (click)="close.emit()" aria-label="Close">×</button>
          </div>
          <div class="player-wrap">
            @if (isMp4) {
              <video controls autoplay [src]="video.videoUrl"></video>
            } @else {
              <iframe
                [src]="safeEmbedUrl"
                title="Sample video player"
                frameborder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowfullscreen>
              </iframe>
            }
          </div>
          <div class="modal-foot">
            <div>
              <p class="instructor">Faculty: <strong>{{ video.instructorName }}</strong> • {{ video.durationMinutes }} mins</p>
              <p class="desc">{{ video.description }}</p>
            </div>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .modal-backdrop {
      position: fixed;
      inset: 0;
      z-index: 1100;
      background: rgba(20, 22, 30, 0.72);
      backdrop-filter: blur(4px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }
    .modal-card {
      width: 100%;
      max-width: 860px;
      background: #FFFFFF;
      border-radius: 18px;
      overflow: hidden;
      box-shadow: 0 24px 60px rgba(0,0,0,0.3);
    }
    .modal-head {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 16px;
      padding: 18px 22px;
      border-bottom: 1px solid var(--pw-border);
      h3 {
        font-size: 18px;
        margin-top: 6px;
      }
    }
    .close-btn {
      width: 34px;
      height: 34px;
      border-radius: 999px;
      border: 1px solid var(--pw-border);
      background: #F8FAFC;
      font-size: 20px;
      cursor: pointer;
      color: var(--pw-ink);
      &:hover { background: var(--pw-purple-soft); color: var(--pw-purple); }
    }
    .player-wrap {
      position: relative;
      width: 100%;
      aspect-ratio: 16 / 9;
      background: #0F172A;
      iframe, video {
        width: 100%;
        height: 100%;
        display: block;
      }
    }
    .modal-foot {
      padding: 16px 22px;
      .instructor { margin: 0 0 4px; font-size: 13px; color: var(--pw-slate); }
      .desc { margin: 0; font-size: 13.5px; color: var(--pw-muted); }
    }
  `]
})
export class VideoModalComponent implements OnChanges {
  @Input() video: VideoLesson | null = null;
  @Output() close = new EventEmitter<void>();

  safeEmbedUrl: SafeResourceUrl | null = null;
  isMp4 = false;

  constructor(private readonly sanitizer: DomSanitizer) {}

  ngOnChanges(): void {
    if (!this.video) return;
    this.isMp4 = /\.mp4(\?|$)/i.test(this.video.videoUrl);
    if (!this.isMp4) {
      const normalized = this.toEmbedUrl(this.video.videoUrl);
      this.safeEmbedUrl = this.sanitizer.bypassSecurityTrustResourceUrl(normalized);
    }
  }

  private toEmbedUrl(url: string): string {
    const watchMatch = url.match(/[?&]v=([^&]+)/);
    if (watchMatch) {
      return `https://www.youtube.com/embed/${watchMatch[1]}?autoplay=1`;
    }
    const shortMatch = url.match(/youtu\.be\/([^?]+)/);
    if (shortMatch) {
      return `https://www.youtube.com/embed/${shortMatch[1]}?autoplay=1`;
    }
    return url;
  }
}
