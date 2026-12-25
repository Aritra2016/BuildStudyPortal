import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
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

  submit(event: SubmitEvent, form: NgForm): void {
    event.preventDefault();
    this.errorMsg.set('');
    if (form.invalid) {
      form.control.markAllAsTouched();
      this.errorMsg.set('Please enter a valid email and password.');
      return;
    }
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
