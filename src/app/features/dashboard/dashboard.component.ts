import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ProgressService } from '../../core/services/progress.service';
import { DashboardData } from '../../core/models/portal.models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit {
  readonly data = signal<DashboardData | null>(null);
  readonly loading = signal(true);

  constructor(
    public readonly auth: AuthService,
    private readonly progress: ProgressService
  ) {}

  ngOnInit(): void {
    this.progress.getDashboard().subscribe({
      next: d => {
        this.data.set(d);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }
}
