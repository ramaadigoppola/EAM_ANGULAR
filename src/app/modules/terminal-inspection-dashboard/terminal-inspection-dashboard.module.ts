import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { TerminalInspectionRoutingModule } from './terminal-inspection-dashboard-routing.module';
import { TerminalInspectionDashboardComponent } from './terminal-inspection-dashboard.component';
import { SharedModule } from '../../shared/shared.module';


@NgModule({
  declarations: [
    TerminalInspectionDashboardComponent
  ],
  imports: [
    CommonModule,
    SharedModule,
    TerminalInspectionRoutingModule
  ],
  schemas: [
    CUSTOM_ELEMENTS_SCHEMA,
    NO_ERRORS_SCHEMA
  ]
})
export class TerminalInspectionDashboardModule { }
