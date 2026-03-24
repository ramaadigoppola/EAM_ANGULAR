import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { InspectionWORoutingModule } from './inspection-wo-routing.module';
import { InspectionWorkOrdersComponent } from './inspection-work-orders.component';
import { SharedModule } from '../../../shared/shared.module';


@NgModule({
  declarations: [
    InspectionWorkOrdersComponent
  ],
  imports: [
    CommonModule,
    SharedModule,
    InspectionWORoutingModule
  ]
})
export class InspectionWOModule { }
