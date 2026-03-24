import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { InspectionDashboardComponent } from './inspection-dashboard/inspection-dashboard.component';

const routes: Routes = [
  {path: '', component: InspectionDashboardComponent}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ManagerRoutingModule { }
