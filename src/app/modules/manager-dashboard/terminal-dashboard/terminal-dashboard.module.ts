import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { TerminalDashboardRoutingModule } from './terminal-dashboard-routing.module';
import { TerminalDashboardComponent } from './terminal-dashboard.component';
import { SharedModule } from '../../../shared/shared.module';


@NgModule({
  declarations: [
    TerminalDashboardComponent
  ],
  imports: [
    CommonModule,
    TerminalDashboardRoutingModule,
    SharedModule
  ]
})
export class TerminalDashboardModule { }
