import { IMenuItem } from '../shared/models/menu.interface';
import { RoutingUrlsConstants } from '../configs/routing.urls.constants';

export class NavbarConstants {
  //Admin & Manager Menus
  static readonly dashboardChildLinks: Array<IMenuItem> = [
    {
      name: 'Create Notification',
      link: RoutingUrlsConstants.notificationCreate,
    },
    { name: 'Notification List', link: RoutingUrlsConstants.notification },
    { name: 'Create Work Order', link: RoutingUrlsConstants.createWorkOrder },
    { name: 'Work Order List', link: RoutingUrlsConstants.workOrder },
    { name: 'Work Order ', link: RoutingUrlsConstants.workOrderSummary },
    {
      name: 'Operations List Report',
      link: RoutingUrlsConstants.operationsListReport,
    },
    { name: 'Parts Report', link: RoutingUrlsConstants.partsReport },
    {
      name: 'Completed WO List',
      link: RoutingUrlsConstants.completedWorkOrderList,
    },
    {
      name: 'Inspection List Report',
      link: RoutingUrlsConstants.inspectionListReport,
    },
  ];

  static readonly terminalsMenuLinks: Array<IMenuItem> = [
    {
      name: 'Dashboard',
      link: RoutingUrlsConstants.dashboard,
      childLinks: this.dashboardChildLinks,
    },
    {
      name: 'Measurements',
      link: RoutingUrlsConstants.measurements
    },
    {
      name: 'Equipment Status',
      link: RoutingUrlsConstants.equipmentStatus
    },
    {
      name: 'Inspection Dashboard',
      link: RoutingUrlsConstants.inspectionDashboard,
    },
    {
      name: 'Create Crane Override',
      link: RoutingUrlsConstants.createCraneOverride,
    },
    {
      name: 'Crane Override Report',
      link: RoutingUrlsConstants.craneOverrideReport,
    },
    {
      name: 'Equipment Status - HBH',
      link: RoutingUrlsConstants.equipmentStatusHourbyhour,
    },
    // { name: 'Upload Image Disability', link: RoutingUrlsConstants.uploadImageDisability }
  ];

  //Inspector Menus
  static readonly InspectorDashboardChildLinks: Array<IMenuItem> = [
    {
      name: 'Create Work Order',
      link: RoutingUrlsConstants.createInspectionWorkOrder,
    },
    { name: 'Work Order List', link: RoutingUrlsConstants.workOrder },
    { name: 'Work Order ', link: RoutingUrlsConstants.workOrderSummary },
  ];

  static readonly inspectorMenuLinks: Array<IMenuItem> = [
    {
      name: 'Dashboard',
      link: RoutingUrlsConstants.dashboard,
      childLinks: this.InspectorDashboardChildLinks,
    },
  ];

  //PM Dashboard Menus
  static readonly PMDashboardChildLinks: Array<IMenuItem> = [
    { name: 'PM Tracker', link: RoutingUrlsConstants.pmDashboardTracker },
    { name: 'PM Planner', link: RoutingUrlsConstants.pmDashboardPlanner },
  ];

  static readonly PMDashboardMenuLinks: Array<IMenuItem> = [
    {
      name: 'Dashboard',
      link: RoutingUrlsConstants.dashboard,
      childLinks: this.PMDashboardChildLinks,
    },
  ];

  //Manager Dashboard Reports
  static readonly reportsChildLinks: Array<IMenuItem> = [
    {
      name: 'All Opened WO',
      link: RoutingUrlsConstants.allOpenedWO,
    },
    {
      name: 'All Completed WO',
      link: RoutingUrlsConstants.allCompletedWO,
    },
    {
      name: 'Opened WO List (Yesterday)',
      link: RoutingUrlsConstants.WOlist24Hrs,
    },
    {
      name: 'Completed WO List (Yesterday)',
      link: RoutingUrlsConstants.completedWO24Hrs,
    },
    {
      name: "WO open over 7 days",
      link: RoutingUrlsConstants.WOGreater7Days,
    },
    {
      name: "All Inspection List Report",
      link: RoutingUrlsConstants.allInspectionListReport,
    },
    {
      name: 'Operations List Report',
      link: RoutingUrlsConstants.managerOperationlistreport, 
    },
    {
      name: 'Parts Report',
      link: RoutingUrlsConstants.managerPartsReport,
    },
    {
      name: 'All Notifications',
      link: RoutingUrlsConstants.managerNotificationReport,
    },
    {
      name: 'All CraneOverride List',
      link: RoutingUrlsConstants.allCraneOverrideListReport,
    },
    {
      name: 'Equipment Status - HR By HR',
      link: RoutingUrlsConstants.managerEquipmentStatusHourbyhour,
    },
  ];

  static readonly managerDashboardLinks: Array<IMenuItem> = [
    {
      name: 'Terminal Dashboard',
      link: RoutingUrlsConstants.terminalDashboard,
    },
    { name: 'Downtime Report', link: RoutingUrlsConstants.downtimeReport },
    { name: 'PM Dashboard', link: RoutingUrlsConstants.managerDashboardPmtracker },
    {
      name: 'Reports',
      link: RoutingUrlsConstants.reports,
      childLinks: this.reportsChildLinks,
    },
    { name: 'Measurements', link: RoutingUrlsConstants.managerdashboardMeasurements },
    { name: 'Inspection Dashboard', link: RoutingUrlsConstants.managerinspectionDashboard },
    { name: 'Equipment Status', link: RoutingUrlsConstants.equipmentStatusManagerdashboard },
  ];
}
