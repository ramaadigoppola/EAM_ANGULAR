import { CUSTOM_ELEMENTS_SCHEMA, NgModule, NO_ERRORS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ViewWorkorderComponent } from './view-workorder/view-workorder.component';
import { WorkorderSummaryComponent } from './workorder-summary/workorder-summary.component';
import { WorkOrderRoutingModule } from './workorder-routing.module';
import { WorkplanComponent } from './workplan/workplan.component';
import { SharedModule } from '../../../shared/shared.module';
import { CreateWorkOrderComponent } from './create-work-order/create-work-order.component';
import { WorkOrderListComponent } from './work-order-list/work-order-list.component';
import { WorkOrderOperationComponent } from './work-order-operation/work-order-operation.component';
import { CreateDialyInspectionOrderComponent } from './create-dialy-inspection-order/create-dialy-inspection-order.component';
import { ViewNotificationComponent } from './workorder-summary/view-original-notification/view-notification.component';
import { InspectionCreateWorkOrderComponent } from './inspection-create-work-order/inspection-create-work-order.component';
import { ImagesListComponent } from './images-list/images-list.component';

@NgModule({
  declarations: [
    ViewWorkorderComponent,
    WorkorderSummaryComponent,
    WorkplanComponent,
    CreateWorkOrderComponent,
    WorkOrderListComponent,
    WorkOrderOperationComponent,
    CreateDialyInspectionOrderComponent,
    ViewNotificationComponent,
    InspectionCreateWorkOrderComponent,
    ImagesListComponent
  ],
  imports: [
    CommonModule,
    SharedModule,
    WorkOrderRoutingModule
  ],
  schemas: [
    CUSTOM_ELEMENTS_SCHEMA,
    NO_ERRORS_SCHEMA
  ]
})
export class WorkorderModule { }
