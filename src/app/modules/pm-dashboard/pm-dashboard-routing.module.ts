import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';;
import { PmDashboardListComponent } from './pm-dashboard-list/pm-dashboard-list.component';
import { PmPlannerComponent } from './pm-planner/pm-planner.component';

const routes: Routes = [
  { path: '', component: PmDashboardListComponent},
  { path: 'tracker', component: PmDashboardListComponent},
  { path: 'planner', component: PmPlannerComponent},
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PMDashboardRoutingModule { }