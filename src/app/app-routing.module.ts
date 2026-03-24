import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { authGuardFn } from './guards/auth.guard';
import { DASHBOARD_CHILD_ROUTES } from './configs/dashboard-child-routes';
import { HomeComponent } from './shared/components/home/home.component';

const routes: Routes = [
  {
    path:'',
    redirectTo: 'home',
    pathMatch:'full'
  },
  {
    path: 'home',
    component: HomeComponent,
    canMatch: [authGuardFn]
  },
  {
    path: 'dashboard',
    canMatch: [authGuardFn],
    loadChildren: () => import('./modules/dashboard/dashboard.module').then(m => m.DashboardModule)
  },
  ...DASHBOARD_CHILD_ROUTES,
  {
    path: 'measurements',
    canLoad: [authGuardFn],
    loadChildren: () => import('./modules/measurements/measurements.module').then(m => m.MeasurementsModule)
  },
  {
    path: 'equipmentstatus',
    canLoad: [authGuardFn],
    loadChildren: () => import('./modules/equipment-status/equipment-status.module').then(m => m.EquipmentStatusModule)
  },
  { 
    path: 'createcraneoverride',
    canLoad: [authGuardFn],
    loadChildren: () => import('./modules/create-crane-override/create-crane-override.module').then(m => m.CreateCraneOverrideModule)
  },
  { 
    path: 'craneoverridereport',
    canLoad: [authGuardFn],
    loadChildren: () => import('./modules/crane-override-report/crane-override-report.module').then(m => m.CraneOverrideReportModule)
  },
  { 
    path: 'insepction',
    canLoad: [authGuardFn],
    loadChildren: () => import('./modules/manager/manager.module').then(m => m.ManagerModule)
  },
  {
    path: 'terminal/:id', //Need to be removed if application moved to prod
    canLoad: [authGuardFn],
    loadChildren: () => import('./modules/terminal-inspection-dashboard/terminal-inspection-dashboard.module').then(m => m.TerminalInspectionDashboardModule)
  },
  {
    path: 'terminalinspectiondashboard',
    canLoad: [authGuardFn],
    loadChildren: () => import('./modules/terminal-inspection-dashboard/terminal-inspection-dashboard.module').then(m => m.TerminalInspectionDashboardModule)
  },
  {
    path: 'inspectionworkorders',
    canLoad: [authGuardFn],
    loadChildren: () => import('./modules/dashboard/inspection-list-report/inspection-wo.module').then(m => m.InspectionWOModule)
  },
  {
    path: 'equipmentstatushourbyhour',
    canLoad: [authGuardFn],
    loadChildren: () => import('./modules/dashboard/equip-status-hrbyhr/equip-status-hrbyhr.module').then(m => m.EquipmentStatusHRByHRModule)
  },
  {
    path: 'pmdashboard',
    canLoad: [authGuardFn],
    loadChildren: () => import('./modules/pm-dashboard/pm-dashboard.module').then(m => m.PmDashboardModule)
  },
  {
    path: 'managerdashboard',
    canLoad: [authGuardFn],
    loadChildren: () => import('./modules/manager-dashboard/manager-dashboard.module').then(m => m.ManagerDashboardModule)
  },
];

@NgModule({
  imports: [RouterModule.forRoot(routes, {useHash: true})],
  exports: [RouterModule]
})
export class AppRoutingModule { }
