import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter, Routes } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { AppComponent } from './app/app.component';

const routes: Routes = [
  { path: '', loadComponent: () => import('./app/pages/apps.component').then(m => m.AppsComponent) },
  { path: 'apps/:id', loadComponent: () => import('./app/pages/app-detail.component').then(m => m.AppDetailComponent) },
  { path: 'debug', loadComponent: () => import('./app/pages/debug.component').then(m => m.DebugComponent) },
  { path: 'docs', loadComponent: () => import('./app/pages/docs.component').then(m => m.DocsComponent) },
  { path: 'stats', loadComponent: () => import('./app/pages/stats.component').then(m => m.StatsComponent) },
];

bootstrapApplication(AppComponent, {
  providers: [provideRouter(routes), provideHttpClient()],
}).catch(err => console.error(err));
