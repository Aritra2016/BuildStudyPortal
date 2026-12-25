import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <section class="auth-wrap">
      <div class="auth-card card">
        <span class="badge badge-green">Free Student Account</span>
        <h1>Join MathSutra</h1>
        <p class="sub">Start tracking your Class V – XII chapter progress, bookmarks &amp; MCQ scores.</p>

        <form (ngSubmit)="submit()">
          <div class="form-field">
            <label for="reg-name">Full Name</label>
            <input id="reg-name" [(ngModel)]="fullName" name="fullName" required placeholder="e.g. Aarav Sen" />
          </div>
          <div class="form-field">
            <label for="reg-email">Email Address</label>
            <input id="reg-email" type="email" [(ngModel)]="email" name="email" required placeholder="aarav@example.com" />
          </div>
          <div class="form-field">
            <label for="reg-class">Target Class</label>
            <select id="reg-class" [(ngModel)]="targetClassCode" name="targetClassCode">
              <option value="class-5">Class V</option>
              <option value="class-6">Class VI</option>
              <option value="class-7">Class VII</option>
              <option value="class-8">Class VIII</option>
              <option value="class-9">Class IX</option>
              <option value="class-10">Class X</option>
              <option value="class-11">Class XI</option>
              <option value="class-12">Class XII</option>
            </select>
          </div>
          <div class="form-field">
            <label for="reg-phone">Phone (optional)</label>
            <input id="reg-phone" [(ngModel)]="phone" name="phone" placeholder="+91 98765 43210" />
          </div>
          <div class="form-field">
            <label for="reg-password">Password (min 6 chars)</label>
            <input id="reg-password" type="password" [(ngModel)]="password" name="password" required minlength="6" placeholder="Create password" />
          </div>

          @if (errorMsg()) {
            <p class="error-text" style="margin-bottom: 12px;">{{ errorMsg() }}</p>
          }

          <button type="submit" class="btn btn-primary btn-lg" style="width: 100%;" [disabled]="loading()">
            {{ loading() ? 'Creating account...' : 'Create Account' }}
          </button>
        </form>

        <p class="switch-link">
          Already registered? <a routerLink="/login">Sign in here</a>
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
      max-width: 460px;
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
export class RegisterComponent {
  fullName = '';
  email = '';
  targetClassCode = 'class-10';
  phone = '';
  password = '';
  readonly loading = signal(false);
  readonly errorMsg = signal('');

  constructor(
    private readonly auth: AuthService,
    private readonly router: Router,
    private readonly toast: ToastService
  ) { }

  submit(): void {
    this.errorMsg.set('');
    this.loading.set(true);
    this.auth.register({
      fullName: this.fullName,
      email: this.email,
      password: this.password,
      targetClassCode: this.targetClassCode,
      phone: this.phone
    }).subscribe({
      next: () => {
        this.loading.set(false);
        this.toast.success('Account created! Welcome to MathSutra.');
        this.router.navigate(['/dashboard']);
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
        this.errorMsg.set(err?.error?.message || 'Registration failed. Make sure the backend is running on port 8080.');
      }
    });
  }
}
