import { Routes } from '@angular/router';
import { adminAuthGuard } from './core/guards/admin-auth.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/public/home.page').then((m) => m.HomePage),
  },
  {
    path: 'routes/:slug',
    loadComponent: () =>
      import('./features/public/route-timetable.page').then((m) => m.RouteTimetablePage),
  },
  {
    path: 'buses/:name',
    loadComponent: () =>
      import('./features/public/bus-trips.page').then((m) => m.BusTripsPage),
  },
  {
    path: 'posters',
    loadComponent: () =>
      import('./features/public/posters-archive.page').then((m) => m.PostersArchivePage),
  },
  {
    path: 'qr-poster',
    loadComponent: () =>
      import('./features/public/qr-poster.page').then((m) => m.QrPosterPage),
  },
  {
    path: 'about',
    loadComponent: () => import('./features/public/about.page').then((m) => m.AboutPage),
  },
  {
    path: 'admin/login',
    loadComponent: () => import('./features/admin/admin-login.page').then((m) => m.AdminLoginPage),
  },
  {
    path: 'admin/dashboard',
    canActivate: [adminAuthGuard],
    loadComponent: () =>
      import('./features/admin/admin-dashboard.page').then((m) => m.AdminDashboardPage),
  },
  {
    path: 'admin/verify',
    canActivate: [adminAuthGuard],
    loadComponent: () =>
      import('./features/admin/verification-queue.page').then((m) => m.VerificationQueuePage),
  },
  {
    path: 'admin/entries',
    canActivate: [adminAuthGuard],
    loadComponent: () =>
      import('./features/admin/entries-management.page').then((m) => m.EntriesManagementPage),
  },
  {
    path: 'admin/buses',
    canActivate: [adminAuthGuard],
    loadComponent: () =>
      import('./features/admin/bus-operators.page').then((m) => m.BusOperatorsPage),
  },
  {
    path: 'admin/audit-log',
    canActivate: [adminAuthGuard],
    loadComponent: () => import('./features/admin/audit-log.page').then((m) => m.AuditLogPage),
  },
  {
    path: 'admin',
    redirectTo: 'admin/dashboard',
    pathMatch: 'full',
  },
  {
    path: '**',
    redirectTo: '',
  },
];
