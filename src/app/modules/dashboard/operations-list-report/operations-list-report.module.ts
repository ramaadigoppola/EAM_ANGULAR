import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { OperationsListReportRoutingModule } from './operations-list-report-routing.module';
import { OperationsListReportComponent } from './operations-list-report.component';
import { SharedModule } from '../../../shared/shared.module';


@NgModule({
  declarations: [
    OperationsListReportComponent
  ],
  imports: [
    CommonModule,
    SharedModule,
    OperationsListReportRoutingModule
  ]
})
export class OperationsListReportModule { }
