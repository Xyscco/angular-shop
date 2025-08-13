import { Routes } from '@angular/router';

export const routes: Routes = [
    { path: 'products/new', loadComponent: () => import('./products/form/form.component').then(c => c.ProductFormComponent) },
    { path: 'products', loadComponent: () => import('./products/list/list.component').then(c => c.ListComponent) },
    { path: '', redirectTo: 'products', pathMatch: 'full' }
];
