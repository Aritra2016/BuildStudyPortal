import { Component, HostListener, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { CatalogService } from '../../../core/services/catalog.service';
import { ClassLevel } from '../../../core/models/portal.models';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <header class="site-header no-print">
      <div class="container nav-inner">
        <a routerLink="/" class="brand" aria-label="MathSutra Home">
          <span class="brand-mark">MS</span>
        </a>

        <div class="dropdown-wrap">
          <button
            type="button"
            class="all-classes-btn"
            (click)="toggleDropdown($event)"
            [class.active]="dropdownOpen()"
          >
            All Classes
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4">
              <polyline points="6 9 12 15 18 9"/>
            </svg>
          </button>

          @if (dropdownOpen()) {
            <div class="mega-menu card" (click)="$event.stopPropagation()">
              <div class="mega-col">
                <div class="mega-heading">Foundation (V – VIII)</div>
                @for (cls of classesByGroup('Foundation'); track cls.code) {
                  <a [routerLink]="['/classes', cls.code]" (click)="dropdownOpen.set(false)" class="mega-item">
                    <span class="mega-pill" [style.background]="cls.accentColor">{{ cls.romanLabel.replace('Class ', '') }}</span>
                    <div>
                      <strong>{{ cls.label }} Math</strong>
                      <small>{{ cls.chapterCount }} chapters • {{ cls.noteCount }} notes</small>
                    </div>
                  </a>
                }
              </div>
              <div class="mega-col">
                <div class="mega-heading">Board Prep (IX – X)</div>
                @for (cls of classesByGroup('Board'); track cls.code) {
                  <a [routerLink]="['/classes', cls.code]" (click)="dropdownOpen.set(false)" class="mega-item">
                    <span class="mega-pill" [style.background]="cls.accentColor">{{ cls.romanLabel.replace('Class ', '') }}</span>
                    <div>
                      <strong>{{ cls.label }} Math</strong>
                      <small>{{ cls.chapterCount }} chapters • {{ cls.mcqCount }} MCQs</small>
                    </div>
                  </a>
                }
                <div class="mega-heading" style="margin-top: 12px;">Senior Secondary (XI – XII)</div>
                @for (cls of classesByGroup('Senior'); track cls.code) {
                  <a [routerLink]="['/classes', cls.code]" (click)="dropdownOpen.set(false)" class="mega-item">
                    <span class="mega-pill" [style.background]="cls.accentColor">{{ cls.romanLabel.replace('Class ', '') }}</span>
                    <div>
                      <strong>{{ cls.label }} Math</strong>
                      <small>{{ cls.chapterCount }} chapters • {{ cls.mcqCount }} MCQs</small>
                    </div>
                  </a>
                }
              </div>
            </div>
          }
        </div>

        <nav class="nav-links" [class.mobile-open]="mobileMenuOpen()">
          <a routerLink="/notes" routerLinkActive="is-active" (click)="closeAll()">Study Notes</a>
          <a routerLink="/classes/class-10" routerLinkActive="is-active" (click)="closeAll()">MCQ Tests</a>
          <a routerLink="/videos" routerLinkActive="is-active" (click)="closeAll()">Sample Videos</a>
          <a routerLink="/classes/class-5" (click)="closeAll()">Class V – VIII</a>
          <a routerLink="/classes/class-12" class="nav-highlight" (click)="closeAll()">Class XI – XII</a>
          <a routerLink="/classes" routerLinkActive="is-active" (click)="closeAll()">All Chapters</a>
        </nav>

        <div class="nav-actions">
          @if (auth.isLoggedIn()) {
            @if (auth.isAdmin()) {
              <a routerLink="/admin" class="btn btn-outline-purple btn-sm">Admin CMS</a>
            }
            <a routerLink="/dashboard" class="user-chip">
              <span class="avatar">{{ initial() }}</span>
              <span class="uname">{{ firstName() }}</span>
            </a>
            <button type="button" class="btn btn-ghost btn-sm" (click)="logout()">Logout</button>
          } @else {
            <a routerLink="/login" class="btn btn-dark">Login/Register</a>
          }

          <button type="button" class="mobile-toggle" (click)="mobileMenuOpen.set(!mobileMenuOpen())" aria-label="Toggle Menu">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
              <line x1="3" y1="6" x2="21" y2="6"/>
              <line x1="3" y1="12" x2="21" y2="12"/>
              <line x1="3" y1="18" x2="21" y2="18"/>
            </svg>
          </button>
        </div>
      </div>
    </header>
  `,
  styles: [`
    .site-header {
      position: sticky;
      top: 0;
      z-index: 900;
      background: #FFFFFF;
      border-bottom: 1px solid #ECEEF2;
      height: 74px;
      display: flex;
      align-items: center;
    }
    .nav-inner {
      display: flex;
      align-items: center;
      gap: 20px;
    }
    .brand {
      display: inline-flex;
      align-items: center;
      flex-shrink: 0;
    }
    .brand-mark {
      width: 44px;
      height: 44px;
      border-radius: 50%;
      background: #1B2124;
      color: #FFFFFF;
      display: grid;
      place-items: center;
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-weight: 800;
      font-size: 15px;
      letter-spacing: -0.04em;
      border: 2px solid #FFFFFF;
      box-shadow: 0 0 0 2px #1B2124;
    }
    .dropdown-wrap {
      position: relative;
      flex-shrink: 0;
    }
    .all-classes-btn {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 10px 18px;
      border-radius: 8px;
      border: 1.5px solid var(--pw-purple);
      background: #FFFFFF;
      color: var(--pw-purple);
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      transition: background 0.15s ease;
      &:hover, &.active {
        background: var(--pw-purple-soft);
      }
    }
    .mega-menu {
      position: absolute;
      top: calc(100% + 12px);
      left: 0;
      width: 520px;
      padding: 20px;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 18px;
      box-shadow: var(--shadow-lg);
      z-index: 999;
    }
    .mega-heading {
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--pw-muted);
      margin-bottom: 8px;
    }
    .mega-item {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 8px;
      border-radius: 10px;
      transition: background 0.14s ease;
      strong { display: block; font-size: 13.5px; color: var(--pw-ink); }
      small { display: block; font-size: 11.5px; color: var(--pw-muted); }
      &:hover { background: var(--pw-lavender); }
    }
    .mega-pill {
      width: 34px;
      height: 34px;
      border-radius: 9px;
      color: #FFFFFF;
      font-weight: 700;
      font-size: 12px;
      display: grid;
      place-items: center;
      flex-shrink: 0;
    }
    .nav-links {
      display: flex;
      align-items: center;
      gap: 4px;
      margin-right: auto;
      a {
        padding: 25px 13px;
        font-size: 14px;
        font-weight: 600;
        color: #1F2937;
        border-bottom: 2.5px solid transparent;
        transition: color 0.15s ease, background 0.15s ease;
        white-space: nowrap;
        &:hover {
          color: var(--pw-purple);
        }
        &.is-active {
          color: var(--pw-purple);
          border-bottom-color: var(--pw-purple);
        }
        &.nav-highlight {
          background: var(--pw-lavender);
          color: var(--pw-ink);
        }
      }
    }
    .nav-actions {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-left: auto;
    }
    .user-chip {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 5px 12px 5px 6px;
      border-radius: 999px;
      background: var(--pw-purple-soft);
      color: var(--pw-purple-dark);
      font-weight: 600;
      font-size: 13px;
    }
    .avatar {
      width: 28px;
      height: 28px;
      border-radius: 50%;
      background: var(--pw-purple);
      color: #fff;
      display: grid;
      place-items: center;
      font-size: 12px;
      font-weight: 700;
    }
    .mobile-toggle {
      display: none;
      border: 1px solid var(--pw-border);
      background: #fff;
      border-radius: 8px;
      padding: 7px;
      cursor: pointer;
    }
    @media (max-width: 1080px) {
      .nav-links {
        display: none;
        position: absolute;
        top: 74px;
        left: 0;
        right: 0;
        background: #FFFFFF;
        border-bottom: 1px solid var(--pw-border);
        flex-direction: column;
        align-items: stretch;
        padding: 12px 20px 18px;
        box-shadow: var(--shadow-md);
        a { padding: 12px 10px; border-bottom: 0; }
        &.mobile-open { display: flex; }
      }
      .mobile-toggle { display: inline-flex; }
      .mega-menu { width: min(92vw, 420px); grid-template-columns: 1fr; }
    }
    @media (max-width: 600px) {
      .uname { display: none; }
      .all-classes-btn { padding: 8px 12px; font-size: 13px; }
      .btn-dark { padding: 9px 14px; font-size: 13px; }
    }
  `]
})
export class NavbarComponent implements OnInit {
  readonly classes = signal<ClassLevel[]>([]);
  readonly dropdownOpen = signal(false);
  readonly mobileMenuOpen = signal(false);

  constructor(
    public readonly auth: AuthService,
    private readonly catalog: CatalogService,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    this.catalog.getClasses().subscribe({
      next: list => this.classes.set(list),
      error: () => this.classes.set([])
    });
  }

  @HostListener('document:click')
  onDocClick(): void {
    this.dropdownOpen.set(false);
  }

  toggleDropdown(event: MouseEvent): void {
    event.stopPropagation();
    this.dropdownOpen.set(!this.dropdownOpen());
  }

  closeAll(): void {
    this.dropdownOpen.set(false);
    this.mobileMenuOpen.set(false);
  }

  classesByGroup(prefix: string): ClassLevel[] {
    return this.classes().filter(c => c.gradeGroup.startsWith(prefix));
  }

  firstName(): string {
    return this.auth.currentUser()?.fullName?.split(' ')[0] || 'Student';
  }

  initial(): string {
    return (this.auth.currentUser()?.fullName || 'S').charAt(0).toUpperCase();
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/']);
  }
}
