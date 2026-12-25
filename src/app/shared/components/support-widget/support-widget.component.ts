import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { ProgressService } from '../../../core/services/progress.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-support-widget',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './support-widget.component.html',
  styleUrl: './support-widget.component.css'
})
export class SupportWidgetComponent {
  readonly open = signal(false);
  readonly submitting = signal(false);

  studentName = '';
  phone = '';
  classCode = 'class-10';
  message = '';

  constructor(
    private readonly progressService: ProgressService,
    private readonly toast: ToastService
  ) { }

  submit(event: SubmitEvent, form: NgForm): void {
    event.preventDefault();
    if (form.invalid || !this.studentName.trim() || !this.phone.trim()) {
      form.control.markAllAsTouched();
      this.toast.error('Please enter your name and phone number.');
      return;
    }
    this.submitting.set(true);
    this.progressService.submitInquiry({
      studentName: this.studentName.trim(),
      phone: this.phone.trim(),
      classCode: this.classCode,
      message: this.message.trim()
    }).subscribe({
      next: () => {
        this.toast.success('Request received! Our math mentor will contact you.');
        this.studentName = '';
        this.phone = '';
        this.message = '';
        this.submitting.set(false);
        this.open.set(false);
      },
      error: (err) => {
        this.toast.error(err?.error?.message || 'Could not submit inquiry. Please check MySQL/backend.');
        this.submitting.set(false);
      }
    });
  }
}
