import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TerminalDashboardComponent } from './terminal-dashboard.component';

const routes: Routes = [
  {
    path: '',
    component: TerminalDashboardComponent
  }
];
@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class TerminalDashboardRoutingModule { }
