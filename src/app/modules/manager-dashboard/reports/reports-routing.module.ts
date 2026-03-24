import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ReportsComponent } from './reports.component';
import { WorkOrderListComponent } from '../../dashboard/workorder/work-order-list/work-order-list.component';
import { CompletedWoListComponent } from '../../dashboard/completed-wo-list/completed-wo-list.component';
import { ManagerWorkOrdersListModule } from './manager-work-orders-list/manager-work-orders-list.module';
import { ManagerWorkOrdersListComponent } from './manager-work-orders-list/manager-work-orders-list.component';
import { OperationsListReportComponent } from '../../dashboard/operations-list-report/operations-list-report.component';
import { NotificationListComponent } from '../../dashboard/notification/notification-list/notification-list.component';
import { PartsReportComponent } from '../../dashboard/parts-report/parts-report.component';
import { EquipmentStatusHRByHRComponent } from '../../dashboard/equip-status-hrbyhr/equip-status-hrbyhr.component';
import { InspectionWorkOrdersComponent } from '../../dashboard/inspection-list-report/inspection-work-orders.component';
import { CreaneOverrideReportComponent } from '../../crane-override-report/crane-override-report.component';

const routes: Routes = [
  {
    path: '',
    component: ReportsComponent,
    children: [
      {
        path: 'allopenedwo',
        component: ManagerWorkOrdersListComponent,
      },
      {
        path: 'allcompletedwo',
        component: CompletedWoListComponent,
      },
      {
        path: 'WOListgreaterthat7days',
        component: ManagerWorkOrdersListComponent,
      },
      {
        path: 'completedwo24hrs',
        component: CompletedWoListComponent,
      },
      {
        path: 'WOlist24Hrs',
        component: ManagerWorkOrdersListComponent,
      },
      {
        path: 'allInspectionListReport',
        component: InspectionWorkOrdersComponent,
      },
      {
        path: 'operationlistreport',
        component: OperationsListReportComponent 
      },
      {
        path: 'managerNotificationReport',
        component: NotificationListComponent,
      },
      {
        path: 'managerPartsReport',
        component: PartsReportComponent,
      },
      {
        path: 'allCraneOverrideListReport',
        component: CreaneOverrideReportComponent,
      },
      {
        path: 'managerequipmentStatusHourbyhour',
        component: EquipmentStatusHRByHRComponent,
      },
    ],
  },
];
@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ReportsRoutingModule {}
