import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TerminalInspectionDashboardComponent } from './terminal-inspection-dashboard.component';

const routes: Routes = [
  {path: '', component: TerminalInspectionDashboardComponent}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class TerminalInspectionRoutingModule { }
