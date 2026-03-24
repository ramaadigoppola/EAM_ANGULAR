import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ViewWorkorderComponent } from './view-workorder/view-workorder.component';
import { WorkOrderListComponent } from './work-order-list/work-order-list.component';
import { CreateWorkOrderComponent } from './create-work-order/create-work-order.component';
import { WorkorderSummaryComponent } from './workorder-summary/workorder-summary.component';
import { CreateDialyInspectionOrderComponent } from './create-dialy-inspection-order/create-dialy-inspection-order.component';
import { InspectionCreateWorkOrderComponent } from './inspection-create-work-order/inspection-create-work-order.component';

const routes: Routes = [
  { path: '', component: WorkOrderListComponent },
  { path: 'create', component: CreateWorkOrderComponent },
  { path: 'summary', component: ViewWorkorderComponent },
  { path: 'createDailyInspection', component: CreateDialyInspectionOrderComponent },
  { path: 'createinspection', component: InspectionCreateWorkOrderComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class WorkOrderRoutingModule { }