import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ManagerDashboardComponent } from './manager-dashboard.component';
import { ListMeasurementComponent } from '../measurements/list-measurement/list-measurement.component';
import { InspectionDashboardComponent } from '../manager/inspection-dashboard/inspection-dashboard.component';
import { EquipmentStatusComponent } from '../equipment-status/equipment-status.component';
import { PmDashboardListComponent } from '../pm-dashboard/pm-dashboard-list/pm-dashboard-list.component';

const routes: Routes = [
  {
    path: '',
    component: ManagerDashboardComponent,
    children: [
      {
        path: '',
        redirectTo: 'terminal-dashboard',
        pathMatch: 'full'
      },
      {
        path: 'terminal-dashboard',
        loadChildren: () => import('./terminal-dashboard/terminal-dashboard.module').then(m => m.TerminalDashboardModule)
      },
      {
        path: 'downtime-report',
        loadChildren: () => import('./downtime-report/downtime-report.module').then(m => m.DowntimeReportModule)
      },
      {
        path: 'reports',
        loadChildren: () => import('./reports/reports.module').then(m => m.ReportsModule)
      },
      {
        path: 'measurementsReport',
        component: ListMeasurementComponent
      },
      {
        path: 'inspectionDashboard',
        component: InspectionDashboardComponent
      },
      {
        path: 'equipmentstatusReport',
        component: EquipmentStatusComponent
      },
      {
        path: 'pmtracker',
        component: PmDashboardListComponent
      },
    ]
  }
];
@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ManagerDashboardRoutingModule {}
