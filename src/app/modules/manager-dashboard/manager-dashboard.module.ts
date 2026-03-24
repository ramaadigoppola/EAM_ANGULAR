import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ManagerDashboardRoutingModule } from './manager-dashboard-routing.module';
import { ManagerDashboardComponent } from './manager-dashboard.component';
import { SharedModule } from '../../shared/shared.module';
import { TerminalDashboardModule } from './terminal-dashboard/terminal-dashboard.module';
import { DowntimeReportModule } from './downtime-report/downtime-report.module';
import { ReportsModule } from './reports/reports.module';


@NgModule({
  declarations: [
    ManagerDashboardComponent,
  ],
  imports: [
    CommonModule,
    SharedModule,
    ManagerDashboardRoutingModule,
    TerminalDashboardModule,
    DowntimeReportModule,
    ReportsModule
  ]
})
export class ManagerDashboardModule { }
