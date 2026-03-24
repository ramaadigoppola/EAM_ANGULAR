import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { PartsReportRoutingModule } from './parts-report-routing.module';
import { PartsReportComponent } from './parts-report.component';
import { SharedModule } from '../../../shared/shared.module';


@NgModule({
  declarations: [
    PartsReportComponent
  ],
  imports: [
    CommonModule,
SharedModule,
    PartsReportRoutingModule
  ]
})
export class PartsReportModule { }
