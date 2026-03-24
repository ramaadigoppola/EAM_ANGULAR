import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CraneOverrideReportRoutingModule } from './crane-override-report-routing.module';
import { CreaneOverrideReportComponent } from './crane-override-report.component';
import { SharedModule } from '../../shared/shared.module';

@NgModule({
  declarations: [
    CreaneOverrideReportComponent
  ],
  imports: [
    CommonModule,
    SharedModule,
    CraneOverrideReportRoutingModule
  ]
})
export class CraneOverrideReportModule { }
