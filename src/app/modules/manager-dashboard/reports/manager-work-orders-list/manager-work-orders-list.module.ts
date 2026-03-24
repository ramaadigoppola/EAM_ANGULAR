import { CUSTOM_ELEMENTS_SCHEMA, NgModule, NO_ERRORS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ManagerWorkOrdersListRoutingModule } from './manager-work-orders-list-routing.module';
import { ManagerWorkOrdersListComponent } from './manager-work-orders-list.component';
import { SharedModule } from '../../../../shared/shared.module';


@NgModule({
  declarations: [
    ManagerWorkOrdersListComponent
  ],
  imports: [
    CommonModule,
    SharedModule
  ],
  exports: [ManagerWorkOrdersListComponent]
})
export class ManagerWorkOrdersListModule { }
