import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProgressService } from '../../../core/services/progress.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-support-widget',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="support-root no-print">
      @if (open()) {
        <div class="support-card card">
          <div class="card-top">
            <div>
              <h4>Ask a Math Mentor</h4>
              <p>Free callback for Class V – XII doubts</p>
            </div>
            <button type="button" class="close-x" (click)="open.set(false)" aria-label="Close">×</button>
          </div>
          <form (ngSubmit)="submit()">
            <div class="form-field">
              <label for="sup-name">Student Name</label>
              <input id="sup-name" [(ngModel)]="studentName" name="studentName" required placeholder="e.g. Riya Sharma" />
            </div>
            <div class="form-field">
              <label for="sup-phone">Phone Number</label>
              <input id="sup-phone" [(ngModel)]="phone" name="phone" required placeholder="+91 98765 43210" />
            </div>
            <div class="form-field">
              <label for="sup-class">Class</label>
              <select id="sup-class" [(ngModel)]="classCode" name="classCode">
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
              <label for="sup-msg">Chapter / Doubt (optional)</label>
              <textarea id="sup-msg" [(ngModel)]="message" name="message" placeholder="Quadratic Equations, Integrals, Fractions..."></textarea>
            </div>
            <button type="submit" class="btn btn-primary" style="width:100%" [disabled]="submitting()">
              {{ submitting() ? 'Submitting...' : 'Request Free Callback' }}
            </button>
          </form>
        </div>
      }

      <button type="button" class="support-fab" (click)="open.set(!open())" aria-label="Ask Math Mentor">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M3 18v-6a9 9 0 0 1 18 0v6"/>
          <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3z"/>
          <path d="M3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/>
        </svg>
      </button>
    </div>
  `,
  styles: [`
    .support-root {
      position: fixed;
      right: 22px;
      bottom: 22px;
      z-index: 950;
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 12px;
    }
    .support-fab {
      width: 56px;
      height: 56px;
      border-radius: 16px;
      border: 0;
      background: var(--pw-purple);
      color: #FFFFFF;
      display: grid;
      place-items: center;
      cursor: pointer;
      box-shadow: 0 12px 26px rgba(90, 75, 218, 0.42);
      transition: transform 0.16s ease, background 0.16s ease;
      &:hover { background: var(--pw-purple-dark); transform: translateY(-2px); }
    }
    .support-card {
      width: 330px;
      padding: 18px;
      box-shadow: var(--shadow-lg);
      border-color: var(--pw-border-purple);
    }
    .card-top {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 14px;
      h4 { font-size: 16px; }
      p { margin: 2px 0 0; font-size: 12px; color: var(--pw-muted); }
    }
    .close-x {
      border: 0;
      background: transparent;
      font-size: 20px;
      cursor: pointer;
      color: var(--pw-muted);
    }
    textarea { min-height: 68px !important; }
  `]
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
  ) {}

  submit(): void {
    if (!this.studentName.trim() || !this.phone.trim()) {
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
