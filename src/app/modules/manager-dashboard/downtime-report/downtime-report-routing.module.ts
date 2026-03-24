import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DowntimeReportComponent } from './downtime-report.component';  // Make sure to import the component

const routes: Routes = [
  {
    path: '',  // Empty path means this will be the default route for this module
    component: DowntimeReportComponent,
  },
  // You can add more routes here if this module has nested routes
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DowntimeReportRoutingModule { }
