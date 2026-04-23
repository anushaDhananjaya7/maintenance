import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./features/landing/landing.component').then(m => m.LandingComponent) },
  { path: 'dashboard', loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent) },
  { path: 'tenant', loadComponent: () => import('./features/tenant/tenant.component').then(m => m.TenantComponent) },
  { path: 'predictions', loadComponent: () => import('./features/predictions/predictions.component').then(m => m.PredictionsComponent) },
];
