import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './shared/components/navbar/navbar.component';
import { FooterComponent } from './shared/components/footer/footer.component';
import { ToastComponent } from './shared/components/toast/toast.component';
import { SupportWidgetComponent } from './shared/components/support-widget/support-widget.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent, FooterComponent, ToastComponent, SupportWidgetComponent],
  template: `
    <app-navbar />
    <app-toast />
    <main class="page-main">
      <router-outlet />
    </main>
    <app-footer />
    <app-support-widget />
  `,
  styles: [`
    .page-main {
      min-height: calc(100vh - 280px);
    }
  `]
})
export class AppComponent {}
