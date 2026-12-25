import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';

export const routes: Routes = [
  // Public Landing
  {
    path: '',
    loadComponent: () => import('./features/home/home.component').then(m => m.HomeComponent)
  },

  // Classes & Study Notes
  {
    path: 'classes',
    loadComponent: () =>
      import('./features/classes/classes-catalog/classes-catalog.component').then(m => m.ClassesCatalogComponent)
  },
  {
    path: 'classes/:code',
    loadComponent: () =>
      import('./features/classes/class-detail/class-detail.component').then(m => m.ClassDetailComponent)
  },
  {
    path: 'notes',
    loadComponent: () =>
      import('./features/classes/notes-library/notes-library.component').then(m => m.NotesLibraryComponent)
  },
  {
    path: 'notes/:slug',
    loadComponent: () =>
      import('./features/note-reader/note-reader.component').then(m => m.NoteReaderComponent)
  },

  // Practice & Videos
  {
    path: 'quiz/:chapterId',
    loadComponent: () =>
      import('./features/mcq-practice/mcq-practice.component').then(m => m.McqPracticeComponent)
  },
  {
    path: 'videos',
    loadComponent: () =>
      import('./features/videos/videos-library/videos-library.component').then(m => m.VideosLibraryComponent)
  },

  // Authentication
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'register',
    loadComponent: () => import('./features/auth/register/register.component').then(m => m.RegisterComponent)
  },

  // Student & Admin Portals
  {
    path: 'dashboard',
    canActivate: [authGuard],
    loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent)
  },
  {
    path: 'admin',
    canActivate: [authGuard, adminGuard],
    loadComponent: () =>
      import('./features/admin/admin-dashboard/admin-dashboard.component').then(m => m.AdminDashboardComponent)
  },

  // Fallback
  {
    path: '**',
    redirectTo: ''
  }
];
