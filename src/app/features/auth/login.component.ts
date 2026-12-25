import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <section class="auth-wrap">
      <div class="auth-card card">
        <span class="badge badge-purple">Welcome Back</span>
        <h1>Sign in to MathSutra</h1>
        <p class="sub">Access your saved notes, MCQ quiz history, and accuracy dashboard.</p>

        <form (ngSubmit)="submit()">
          <div class="form-field">
            <label for="login-email">Email Address</label>
            <input id="login-email" type="email" [(ngModel)]="email" name="email" required placeholder="student@example.com" />
          </div>
          <div class="form-field">
            <label for="login-password">Password</label>
            <input id="login-password" type="password" [(ngModel)]="password" name="password" required placeholder="Enter password" />
          </div>

          @if (errorMsg()) {
            <p class="error-text" style="margin-bottom: 12px;">{{ errorMsg() }}</p>
          }

          <button type="submit" class="btn btn-primary btn-lg" style="width: 100%;" [disabled]="loading()">
            {{ loading() ? 'Signing in...' : 'Sign In' }}
          </button>
        </form>

        <p class="switch-link">
          New to MathSutra? <a routerLink="/register">Create a free student account</a>
        </p>
      </div>
    </section>
  `,
  styles: [`
    .auth-wrap {
      min-height: calc(100vh - 200px);
      display: grid;
      place-items: center;
      padding: 48px 20px;
      background: linear-gradient(180deg, #F6F4FF 0%, #FFFFFF 100%);
    }
    .auth-card {
      width: 100%;
      max-width: 440px;
      padding: 36px 32px;
      h1 { font-size: 26px; margin: 10px 0 6px; }
      .sub { margin: 0 0 22px; color: var(--pw-muted); font-size: 14px; }
    }
    .switch-link {
      text-align: center;
      font-size: 13.5px;
      color: var(--pw-muted);
      margin: 20px 0 0;
      a { color: var(--pw-purple); font-weight: 700; }
    }
  `]
})
export class LoginComponent {
  email = '';
  password = '';
  readonly loading = signal(false);
  readonly errorMsg = signal('');

  constructor(
    private readonly auth: AuthService,
    private readonly router: Router,
    private readonly toast: ToastService
  ) {}

  submit(): void {
    this.errorMsg.set('');
    this.loading.set(true);
    this.auth.login({ email: this.email, password: this.password }).subscribe({
      next: res => {
        this.loading.set(false);
        this.toast.success(`Welcome back, ${res.data.user.fullName}!`);
        this.router.navigate([res.data.user.role === 'ADMIN' ? '/admin' : '/dashboard']);
      },
      error: err => {
        this.loading.set(false);
        const fieldErrors = err?.error?.data;
        if (fieldErrors && typeof fieldErrors === 'object') {
          const first = Object.values(fieldErrors)[0];
          if (typeof first === 'string' && first) {
            this.errorMsg.set(first);
            return;
          }
        }
        this.errorMsg.set(err?.error?.message || 'Invalid email or password.');
      }
    });
  }
}
