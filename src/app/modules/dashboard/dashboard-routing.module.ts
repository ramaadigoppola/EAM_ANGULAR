import { Component, NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DashboardComponent } from './dashboard.component';
import { DASHBOARD_CHILD_ROUTES } from '../../configs/dashboard-child-routes';
import { NavbarConstants } from '../../configs/navbar.constans';

const routes: Routes = [
  { 
    path: '', 
    component: DashboardComponent,
  },
  
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DashboardRoutingModule { }
