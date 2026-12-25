import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/home/home.component').then(m => m.HomeComponent)
  },
  {
    path: 'classes',
    loadComponent: () => import('./features/classes/classes-catalog.component').then(m => m.ClassesCatalogComponent)
  },
  {
    path: 'classes/:code',
    loadComponent: () => import('./features/classes/class-detail.component').then(m => m.ClassDetailComponent)
  },
  {
    path: 'notes',
    loadComponent: () => import('./features/classes/notes-library.component').then(m => m.NotesLibraryComponent)
  },
  {
    path: 'notes/:slug',
    loadComponent: () => import('./features/note-reader/note-reader.component').then(m => m.NoteReaderComponent)
  },
  {
    path: 'quiz/:chapterId',
    loadComponent: () => import('./features/mcq-practice/mcq-practice.component').then(m => m.McqPracticeComponent)
  },
  {
    path: 'videos',
    loadComponent: () => import('./features/videos/videos-library.component').then(m => m.VideosLibraryComponent)
  },
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'register',
    loadComponent: () => import('./features/auth/register.component').then(m => m.RegisterComponent)
  },
  {
    path: 'dashboard',
    canActivate: [authGuard],
    loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent)
  },
  {
    path: 'admin',
    canActivate: [authGuard, adminGuard],
    loadComponent: () => import('./features/admin/admin-dashboard.component').then(m => m.AdminDashboardComponent)
  },
  {
    path: '**',
    redirectTo: ''
  }
];
