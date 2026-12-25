import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="toast-stack no-print" aria-live="polite">
      @for (toast of toastService.toasts(); track toast.id) {
        <div class="toast-item" [class]="'toast-' + toast.type">
          <span>{{ toast.text }}</span>
          <button type="button" (click)="toastService.dismiss(toast.id)" aria-label="Dismiss">×</button>
        </div>
      }
    </div>
  `,
  styles: [`
    .toast-stack {
      position: fixed;
      top: 84px;
      right: 20px;
      z-index: 1200;
      display: flex;
      flex-direction: column;
      gap: 10px;
      max-width: 340px;
    }
    .toast-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 12px 16px;
      border-radius: 10px;
      font-size: 13.5px;
      font-weight: 500;
      color: #fff;
      box-shadow: 0 10px 28px rgba(0, 0, 0, 0.16);
      animation: slideIn 0.2s ease-out;
    }
    .toast-success { background: #0F9D58; }
    .toast-error { background: #D92D20; }
    .toast-info { background: #1B2124; }
    button {
      border: 0;
      background: transparent;
      color: rgba(255,255,255,0.85);
      font-size: 18px;
      line-height: 1;
      cursor: pointer;
    }
    @keyframes slideIn {
      from { transform: translateX(20px); opacity: 0; }
      to { transform: translateX(0); opacity: 1; }
    }
  `]
})
export class ToastComponent {
  constructor(public readonly toastService: ToastService) {}
}
