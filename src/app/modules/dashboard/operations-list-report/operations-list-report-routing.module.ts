import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { OperationsListReportComponent } from './operations-list-report.component';

const routes: Routes = [
  { path: '', component: OperationsListReportComponent}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class OperationsListReportRoutingModule { }
