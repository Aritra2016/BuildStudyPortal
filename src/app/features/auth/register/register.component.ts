import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css'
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
  ) {}

  submit(event: SubmitEvent, form: NgForm): void {
    event.preventDefault();
    this.errorMsg.set('');
    if (form.invalid) {
      form.control.markAllAsTouched();
      this.errorMsg.set('Please fill in all required fields with valid values.');
      return;
    }
    this.loading.set(true);
    this.auth.register({
      fullName: this.fullName,
      email: this.email,
      password: this.password,
      targetClassCode: this.targetClassCode,
      phone: this.phone
    }).subscribe({ next: () => {
        this.loading.set(false);
        this.toast.success('Account created! Welcome to MathSutra.');
        this.router.navigate(['/dashboard']);},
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
