import { Routes } from '@angular/router';
import { Activeusers } from './activeusers/activeusers';

export const routes: Routes = [

  {
    path: '',
    redirectTo: 'activeusers',
    pathMatch: 'full'
  },
  {
    path: 'activeusers',
    component: Activeusers,
  },
  {
    path: 'inactiveusers',
    component: Activeusers,
   
  },
  {
    path: '**',
    redirectTo: 'activeusers'
  }
];