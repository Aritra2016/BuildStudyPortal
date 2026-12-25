import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CatalogService } from '../../../core/services/catalog.service';
import { ChapterSummary, ClassLevel, StudyNoteSummary, VideoLesson } from '../../../core/models/portal.models';
import { VideoModalComponent } from '../../../shared/components/video-modal/video-modal.component';

@Component({
  selector: 'app-class-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, VideoModalComponent],
  templateUrl: './class-detail.component.html',
  styleUrl: './class-detail.component.css'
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
  ) { }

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
