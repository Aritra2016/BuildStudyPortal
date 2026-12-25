import { Component, OnDestroy, OnInit, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CatalogService } from '../../core/services/catalog.service';
import {
  ClassLevel,
  HeroBanner,
  SearchResults,
  StudyNoteSummary,
  VideoLesson
} from '../../core/models/portal.models';
import { VideoModalComponent } from '../../shared/components/video-modal/video-modal.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, VideoModalComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent implements OnInit, OnDestroy {
  readonly banners = signal<HeroBanner[]>([]);
  readonly activeSlide = signal(0);
  readonly classes = signal<ClassLevel[]>([]);
  readonly selectedGroup = signal<'ALL' | 'Foundation' | 'Board' | 'Senior'>('ALL');
  readonly featuredNotes = signal<StudyNoteSummary[]>([]);
  readonly sampleVideos = signal<VideoLesson[]>([]);
  readonly playingVideo = signal<VideoLesson | null>(null);
  readonly loading = signal(true);

  searchQuery = '';
  readonly searchResults = signal<SearchResults | null>(null);
  readonly searching = signal(false);

  private slideTimer: ReturnType<typeof setInterval> | null = null;

  readonly filteredClasses = computed(() => {
    const grp = this.selectedGroup();
    if (grp === 'ALL') return this.classes();
    return this.classes().filter(c => c.gradeGroup.startsWith(grp));
  });

  readonly currentBanner = computed(() => {
    const list = this.banners();
    if (!list.length) return null;
    return list[this.activeSlide() % list.length];
  });

  constructor(private readonly catalog: CatalogService) { }

  ngOnInit(): void {
    this.catalog.getBanners().subscribe({
      next: list => {
        this.banners.set(list);
        this.startCarousel();
      },
      error: () => this.banners.set([])
    });

    this.catalog.getClasses().subscribe({
      next: list => {
        this.classes.set(list);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });

    this.catalog.getNotes().subscribe({
      next: notes => this.featuredNotes.set(notes.slice(0, 6)),
      error: () => this.featuredNotes.set([])
    });

    this.catalog.getVideos(undefined, true).subscribe({
      next: videos => this.sampleVideos.set(videos.slice(0, 4)),
      error: () => this.sampleVideos.set([])
    });
  }

  ngOnDestroy(): void {
    if (this.slideTimer) clearInterval(this.slideTimer);
  }

  setSlide(idx: number): void {
    this.activeSlide.set(idx);
    this.startCarousel();
  }

  prevSlide(): void {
    const n = this.banners().length;
    if (!n) return;
    this.setSlide((this.activeSlide() - 1 + n) % n);
  }

  nextSlide(): void {
    const n = this.banners().length;
    if (!n) return;
    this.setSlide((this.activeSlide() + 1) % n);
  }

  runSearch(event: SubmitEvent): void {
    event.preventDefault();
    const q = this.searchQuery.trim();
    if (q.length < 2) {
      this.searchResults.set(null);
      return;
    }
    this.searching.set(true);
    this.catalog.search(q).subscribe({
      next: res => {
        this.searchResults.set(res);
        this.searching.set(false);
      },
      error: () => this.searching.set(false)
    });
  }

  clearSearch(): void {
    this.searchQuery = '';
    this.searchResults.set(null);
  }

  private startCarousel(): void {
    if (this.slideTimer) clearInterval(this.slideTimer);
    if (this.banners().length <= 1) return;
    this.slideTimer = setInterval(() => {
      const n = this.banners().length;
      this.activeSlide.update(i => (i + 1) % n);
    }, 5500);
  }
}
