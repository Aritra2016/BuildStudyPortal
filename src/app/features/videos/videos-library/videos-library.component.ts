import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CatalogService } from '../../../core/services/catalog.service';
import { ClassLevel, VideoLesson } from '../../../core/models/portal.models';
import { VideoModalComponent } from '../../../shared/components/video-modal/video-modal.component';

@Component({
  selector: 'app-videos-library',
  standalone: true,
  imports: [CommonModule, VideoModalComponent],
  templateUrl: './videos-library.component.html',
  styleUrl: './videos-library.component.css'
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
