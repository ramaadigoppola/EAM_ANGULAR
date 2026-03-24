import { CUSTOM_ELEMENTS_SCHEMA, NgModule, NO_ERRORS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '../../shared/shared.module';
import { PMDashboardRoutingModule } from './pm-dashboard-routing.module';
import { PmPlannerComponent } from './pm-planner/pm-planner.component';
import { PmDashboardListComponent } from './pm-dashboard-list/pm-dashboard-list.component';
import { PmCalendarComponent } from './pm-calender/pm-calendar.component';

@NgModule({
  declarations: [
    PmDashboardListComponent,
    PmPlannerComponent,
    PmCalendarComponent
  ],
  imports: [
    CommonModule,
    SharedModule,
    PMDashboardRoutingModule
  ],
  schemas: [
    CUSTOM_ELEMENTS_SCHEMA,
    NO_ERRORS_SCHEMA
  ]
})
export class PmDashboardModule { } 
