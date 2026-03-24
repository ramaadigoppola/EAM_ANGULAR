import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CreaneOverrideReportComponent } from './crane-override-report.component';

const routes: Routes = [
  {path: '', component: CreaneOverrideReportComponent}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CraneOverrideReportRoutingModule { }
