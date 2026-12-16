import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'tabs/dashboard',
    pathMatch: 'full',
  },
  {
    path: 'tabs',
    loadChildren: () => import('./tabs/tabs.routes').then((m) => m.routes),
  },
  {
    path: 'produk/tambah',
    loadComponent: () => import('./pages/produk-form/produk-form.page').then((m) => m.ProdukFormPage),
  },
  {
    path: 'produk/edit/:id',
    loadComponent: () => import('./pages/produk-form/produk-form.page').then((m) => m.ProdukFormPage),
  },
  {
    path: 'produk/:id',
    loadComponent: () => import('./pages/produk-detail/produk-detail.page').then((m) => m.ProdukDetailPage),
  },
  {
    path: 'tentang',
    loadComponent: () => import('./pages/tentang/tentang.page').then((m) => m.TentangPage),
  },
  {
    path: 'riwayat',
    loadComponent: () => import('./pages/riwayat/riwayat.page').then((m) => m.RiwayatPage),
  },
  {
    path: 'riwayat/:id',
    loadComponent: () => import('./pages/riwayat-detail/riwayat-detail.page').then((m) => m.RiwayatDetailPage),
  },
  {
    path: 'cabang',
    loadComponent: () => import('./pages/cabang/cabang.page').then((m) => m.CabangPage),
  },
  {
    path: 'offline',
    loadComponent: () => import('./pages/offline/offline.page').then((m) => m.OfflinePage),
  },
];
