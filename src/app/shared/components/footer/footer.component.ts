import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink],
  template: `
    <footer class="site-footer no-print">
      <div class="container footer-grid">
        <div class="brand-col">
          <div class="foot-brand">
            <span class="foot-mark">MS</span>
            <strong>MathSutra</strong>
          </div>
          <p>
            India's trusted, structured mathematics coaching portal for Class V to Class XII —
            combining crisp LaTeX study notes, CBT-style MCQ tests, and bite-sized sample videos.
          </p>
        </div>

        <div>
          <h5>Foundation</h5>
          <a routerLink="/classes/class-5">Class V Mathematics</a>
          <a routerLink="/classes/class-6">Class VI Mathematics</a>
          <a routerLink="/classes/class-7">Class VII Mathematics</a>
          <a routerLink="/classes/class-8">Class VIII Mathematics</a>
        </div>

        <div>
          <h5>Board &amp; Senior</h5>
          <a routerLink="/classes/class-9">Class IX Mathematics</a>
          <a routerLink="/classes/class-10">Class X Board Prep</a>
          <a routerLink="/classes/class-11">Class XI Math &amp; JEE</a>
          <a routerLink="/classes/class-12">Class XII Board &amp; JEE</a>
        </div>

        <div>
          <h5>Resources</h5>
          <a routerLink="/notes">All Study Notes</a>
          <a routerLink="/videos">Sample Video Library</a>
          <a routerLink="/classes">Browse Chapters</a>
          <a routerLink="/register">Student Account</a>
        </div>
      </div>
      <div class="footer-bottom">
        <div class="container bottom-inner">
          <span>© 2026 MathSutra Coaching Portal. Built with Angular &amp; Spring Boot + MySQL 8.</span>
          <span>CBSE • ICSE • State Board Aligned</span>
        </div>
      </div>
    </footer>
  `,
  styles: [`
    .site-footer {
      background: #F6F5FC;
      border-top: 1px solid #E8E5F8;
      margin-top: 72px;
      padding-top: 52px;
    }
    .footer-grid {
      display: grid;
      grid-template-columns: 1.6fr 1fr 1fr 1fr;
      gap: 36px;
      padding-bottom: 42px;
      h5 {
        font-size: 14px;
        font-weight: 700;
        color: var(--pw-ink);
        margin-bottom: 14px;
      }
      a {
        display: block;
        font-size: 13.5px;
        color: var(--pw-slate);
        margin-bottom: 10px;
        &:hover { color: var(--pw-purple); }
      }
    }
    .foot-brand {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 14px;
      strong { font-family: 'Plus Jakarta Sans', sans-serif; font-size: 19px; }
    }
    .foot-mark {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: var(--pw-ink);
      color: #fff;
      display: grid;
      place-items: center;
      font-weight: 800;
      font-size: 13px;
    }
    .brand-col p {
      font-size: 13.5px;
      color: var(--pw-muted);
      max-width: 340px;
      margin: 0;
    }
    .footer-bottom {
      border-top: 1px solid #E6E3F4;
      padding: 16px 0;
      font-size: 12.5px;
      color: var(--pw-muted);
    }
    .bottom-inner {
      display: flex;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 10px;
    }
    @media (max-width: 820px) {
      .footer-grid { grid-template-columns: 1fr 1fr; }
    }
    @media (max-width: 520px) {
      .footer-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class FooterComponent {}
