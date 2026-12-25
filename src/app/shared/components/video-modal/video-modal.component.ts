import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { VideoLesson } from '../../../core/models/portal.models';

@Component({
  selector: 'app-video-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './video-modal.component.html',
  styleUrl: './video-modal.component.css'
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
