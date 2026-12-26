import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'Planejador de Feriados',
    loadComponent: () =>
      import('./pages/planner-page/planner-page').then((m) => m.PlannerPageComponent),
  },
  { path: '**', redirectTo: '' },
];
