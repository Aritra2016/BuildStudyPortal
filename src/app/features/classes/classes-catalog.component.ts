import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CatalogService } from '../../core/services/catalog.service';
import { ClassLevel } from '../../core/models/portal.models';

@Component({
  selector: 'app-classes-catalog',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="page-hero">
      <div class="container">
        <span class="badge badge-purple">Class V to Class XII</span>
        <h1>All Mathematics Classes</h1>
        <p>Pick your class to access chapter-wise study notes, formula sheets, MCQ tests, and sample videos.</p>
      </div>
    </section>

    <section class="container" style="padding: 36px 20px;">
      @if (loading()) {
        <div class="grid-4">
          @for (i of [1,2,3,4,5,6,7,8]; track i) {
            <div class="skeleton" style="height: 190px;"></div>
          }
        </div>
      } @else {
        <div class="grid-4">
          @for (cls of classes(); track cls.code) {
            <a [routerLink]="['/classes', cls.code]" class="cls-card card card-hover">
              <div class="top-row">
                <span class="roman" [style.background]="cls.accentColor">{{ cls.romanLabel }}</span>
                <span class="grp">{{ cls.gradeGroup }}</span>
              </div>
              <h3>{{ cls.label }} Math</h3>
              <p>{{ cls.tagline }}</p>
              <div class="counts">
                <span><strong>{{ cls.chapterCount }}</strong> Chapters</span>
                <span><strong>{{ cls.noteCount }}</strong> Notes</span>
                <span><strong>{{ cls.mcqCount }}</strong> MCQs</span>
                <span><strong>{{ cls.videoCount }}</strong> Videos</span>
              </div>
              <div class="go">Open Class →</div>
            </a>
          }
        </div>
      }
    </section>
  `,
  styles: [`
    .page-hero {
      background: linear-gradient(180deg, #F6F4FF 0%, #FFFFFF 100%);
      border-bottom: 1px solid #ECEAF7;
      padding: 44px 0 34px;
      h1 { font-size: clamp(28px, 3.6vw, 38px); margin: 10px 0 8px; }
      p { margin: 0; color: var(--pw-muted); max-width: 620px; }
    }
    .grid-4 {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(265px, 1fr));
      gap: 20px;
    }
    .cls-card {
      padding: 22px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      .top-row { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
      .roman { color: #fff; font-weight: 700; font-size: 12px; padding: 5px 11px; border-radius: 8px; }
      .grp { font-size: 11px; color: var(--pw-muted); font-weight: 600; }
      h3 { font-size: 20px; }
      p { font-size: 13.5px; color: var(--pw-muted); margin: 0; flex: 1; }
      .counts { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; font-size: 12px; color: var(--pw-slate); }
      .go { font-weight: 700; color: var(--pw-purple); padding-top: 10px; border-top: 1px solid #F1F1F5; font-size: 13.5px; }
    }
  `]
})
export class ClassesCatalogComponent implements OnInit {
  readonly classes = signal<ClassLevel[]>([]);
  readonly loading = signal(true);

  constructor(private readonly catalog: CatalogService) {}

  ngOnInit(): void {
    this.catalog.getClasses().subscribe({
      next: list => {
        this.classes.set(list);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }
}
