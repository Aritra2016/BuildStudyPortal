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
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css'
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
