import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { DowntimeReportRoutingModule } from './downtime-report-routing.module';
import { DowntimeReportComponent } from './downtime-report.component';
import { SharedModule } from '../../../shared/shared.module';


@NgModule({
  declarations: [
    DowntimeReportComponent
  ],
  imports: [
    CommonModule,
    DowntimeReportRoutingModule,
    SharedModule
  ]
})
export class DowntimeReportModule { }
