import { CUSTOM_ELEMENTS_SCHEMA, NgModule, NO_ERRORS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ReportsRoutingModule } from './reports-routing.module';
import { ReportsComponent } from './reports.component';
import { SharedModule } from '../../../shared/shared.module';
import { ManagerWorkOrdersListComponent } from './manager-work-orders-list/manager-work-orders-list.component';
import { ManagerWorkOrdersListModule } from './manager-work-orders-list/manager-work-orders-list.module';


@NgModule({
  declarations: [
    ReportsComponent,
  ],
  imports: [
    CommonModule,
    ReportsRoutingModule,
    ManagerWorkOrdersListModule,
    SharedModule
  ],
    schemas: [
      CUSTOM_ELEMENTS_SCHEMA,
      NO_ERRORS_SCHEMA
    ]
})
export class ReportsModule { }
