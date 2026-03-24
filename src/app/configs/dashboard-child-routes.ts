import { Routes } from "@angular/router";
import { authGuardFn } from "../guards/auth.guard";
import { RoutingUrlsConstants } from "./routing.urls.constants";

export const DASHBOARD_CHILD_ROUTES: Routes = [
    { 
        path: RoutingUrlsConstants.notification, 
        canMatch: [authGuardFn],
        loadChildren: () => import('../modules/dashboard/notification/notification.module').then(m => m.NotificationModule)
    },
    // { 
    //     path: RoutingUrlsConstants.notificationList, 
    //     canMatch: [authGuardFn],
    //     loadChildren: () => import('../modules/dashboard/notification/notification-list/notification-list.module').then(m => m.NotificationListModule) 
    // },
    { 
        path: RoutingUrlsConstants.workOrder, 
        canMatch: [authGuardFn],
        loadChildren: () => import('../modules/dashboard/workorder/workorder.module').then(m => m.WorkorderModule)  
    },
    // { 
    //     path: RoutingUrlsConstants.workOrderList, 
    //     canMatch: [authGuardFn],
    //     loadChildren: () => import('../modules/dashboard/workorder/work-order-list/work-order-list.module').then(m => m.WorkOrderListModule) 
    // },
    { 
        path: RoutingUrlsConstants.operationsListReport, 
        canMatch: [authGuardFn],
        loadChildren: () => import('../modules/dashboard/operations-list-report/operations-list-report.module').then(m => m.OperationsListReportModule) 
    },
    { 
        path: RoutingUrlsConstants.partsReport, 
        canMatch: [authGuardFn],
        loadChildren: () => import('../modules/dashboard/parts-report/parts-report.module').then(m => m.PartsReportModule)
    },
    { 
        path: RoutingUrlsConstants.completedWorkOrderList, 
        canMatch: [authGuardFn],
        loadChildren: () => import('../modules/dashboard/completed-wo-list/completed-wo-list.module').then(m => m.CompletedWoListModule)
    },
    { 
        path: RoutingUrlsConstants.inspectionListReport, 
        canMatch: [authGuardFn],
        loadChildren: () => import('../modules/dashboard/inspection-list-report/inspection-wo-routing.module').then(m => m.InspectionWORoutingModule) 
    },

]