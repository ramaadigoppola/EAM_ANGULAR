import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ManagerRoutingModule } from './manager-routing.module';
import { InspectionDashboardComponent } from './inspection-dashboard/inspection-dashboard.component';
import { SharedModule } from '../../shared/shared.module';
import { EquipmentsListComponent } from './equipments-list/equipments-list.component';
import { RouterModule } from '@angular/router';


@NgModule({
  declarations: [
    InspectionDashboardComponent,
    EquipmentsListComponent
  ],
  imports: [
    CommonModule,
    SharedModule,
    ManagerRoutingModule
  ],
  schemas: [
    CUSTOM_ELEMENTS_SCHEMA,
    NO_ERRORS_SCHEMA
  ]
})
export class ManagerModule { }
