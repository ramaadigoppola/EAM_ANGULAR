import { dashboardActios } from '../shared/enums/common.enums';
import { RoutingUrlsConstants } from '../configs/routing.urls.constants';

export interface dashboardActions {
  title: string;
  subTitle?: string;
  key: string;
  actions?: any;
  count?: number;
  countLabel?: string;
  footerInfo?: string;
  path?: string;
}

export const dashboard_Cards: dashboardActions[] = [
  {
    title: 'CREATE NOTIFICATION',
    subTitle: 'Select to Create',
    key: dashboardActios.Create_Notification,
    actions: [
      { key: '022', name: 'Corrective', path: RoutingUrlsConstants.notificationCreate },
      { key: '021', name: 'Breakdown', path: RoutingUrlsConstants.notificationCreate },
      { key: '020', name: 'Damage', path: RoutingUrlsConstants.notificationCreate },
    ],
    count: 0,
    countLabel: '',
    footerInfo: '',
  },
  {
    title: 'CREATE WORK ORDER',
    subTitle: 'Select to Create',
    key: dashboardActios.Create_Work_Order,
    actions: [
      { key: '024', name: 'Preventive', path: RoutingUrlsConstants.createWorkOrder },
      { key: '022', name: 'Corrective', path: RoutingUrlsConstants.createWorkOrder },
      { key: '021', name: 'Breakdown', path: RoutingUrlsConstants.createWorkOrder },
      { key: '020', name: 'Damage', path: RoutingUrlsConstants.createWorkOrder },
      { key: '030', name: 'Daily Inspection', path: RoutingUrlsConstants.createDailyInspectionWorkOrder }
    ],
    count: 0,
    countLabel: '',
    footerInfo: '',
  },
  {
    title: 'Notification List',
    key: dashboardActios.Notification_List,
    count: 0,
    countLabel: '',
    footerInfo: '',
    path: RoutingUrlsConstants.notification
  },
  {
    title: 'Work Order List',
    key: dashboardActios.Work_Order_List,
    count: 0,
    countLabel: '',
    footerInfo: '',
    path: RoutingUrlsConstants.workOrder
  },
  {
    title: 'Operations List Report',
    key: dashboardActios.Operations_List_Report,
    count: 0,
    countLabel: '',
    path: RoutingUrlsConstants.operationsListReport
  },
  {
    title: 'Parts Report',
    key: dashboardActios.Parts_Report,
    count: 0,
    countLabel: '',
    path: RoutingUrlsConstants.partsReport
  },
  {
    title: 'Completed Work Order List',
    key: dashboardActios.Completed_Work_Order_List,
    count: 0,
    countLabel: '',
    footerInfo: '',
    path: RoutingUrlsConstants.completedWorkOrderList
  },
  {
    title: 'Inspection List Report',
    key: dashboardActios.Inspection_List_Report,
    count: 0,
    countLabel: '',
    footerInfo: '',
    path: RoutingUrlsConstants.inspectionListReport
  },
  {
    title: 'Measurements',
    subTitle: 'Select to Update',
    key: dashboardActios.Measurements,
    actions: [{ name: 'Engine Hours', path: RoutingUrlsConstants.measurements }]
  },
  {
    title: 'Equipment',
    subTitle: 'Select to Update',
    key: dashboardActios.Equipment,
    actions: [{ name: 'Equipment Status', path: RoutingUrlsConstants.equipmentStatus }]
  },
  {
    title: 'Crane Override',
    subTitle: 'Select to Update',
    key: dashboardActios.Crane_Override,
    actions: [{ name: 'Create Crane Override', path: RoutingUrlsConstants.createCraneOverride }]
  },
  {
    title: 'Crane Override Report',
    key: dashboardActios.Crane_Override_Report,
    count: 0,
    countLabel: '',
    path: RoutingUrlsConstants.craneOverrideReport
  },
  {
    title: 'Equipment Status Hour By Hour',
    key: dashboardActios.Equipment_Status_HourByHour,
    countLabel: '',
    path: RoutingUrlsConstants.equipmentStatusHourbyhour
  },
];


export const facilities_dashboard_Cards: dashboardActions[] = [
  {
    title: 'CREATE WORK ORDER',
    subTitle: 'Select to Create',
    key: dashboardActios.Create_Work_Order,
    actions: [{ key: '028', name: 'Facilities', path: RoutingUrlsConstants.createWorkOrder }],
    count: 0,
    countLabel: '',
    footerInfo: '',
    path: RoutingUrlsConstants.createWorkOrder
  },
  {
    title: 'Work Order List',
    key: dashboardActios.Facility_Order_List,
    count: 0,
    countLabel: '',
    footerInfo: '',
    path: RoutingUrlsConstants.workOrder
  },
  // {
  //   title: 'Complete Facility Work Order',
  //   key: dashboardActios.Completed_Work_Order_List,
  //   count: 0,
  //   countLabel: '',
  //   footerInfo: '',
  //   path: RoutingUrlsConstants.completedWorkOrderList
  // },
]

//EFEINT2-1354
export const inspection_dashboard_cards: dashboardActions[] = [
  {
    title: 'CREATE WORK ORDER',
    subTitle: 'Select to Create',
    key: dashboardActios.Inspection_Create_WO,
    actions: [{ key: '027', name: 'Inspection', path: RoutingUrlsConstants.createInspectionWorkOrder }],
    count: 0,
    countLabel: '',
    footerInfo: '',
    path: RoutingUrlsConstants.createInspectionWorkOrder
  },
  {
    title: 'Work Order List',
    key: dashboardActios.Inspectior_WO_List,
    count: 0,
    countLabel: '',
    footerInfo: '',
    path: RoutingUrlsConstants.workOrder
  }
]

//EFEINT2-1184

export const preventive_dashboard_cards: dashboardActions[] = [
  {
    title: 'PM Tracker',
    subTitle: 'Create / Edit Tracker',
    key: dashboardActios.preventive_Tracker,
    count: 0,
    countLabel: '',
    footerInfo: '',
    path: RoutingUrlsConstants.pmDashboardTracker
  },
  {
    title: 'PM Planner',
    subTitle: 'Month View / Weekly View',
    key: dashboardActios.preventive_Planner,
    count: 0,
    countLabel: '',
    footerInfo: '',
    path: RoutingUrlsConstants.pmDashboardPlanner
  }
]

export const managerReportCards: dashboardActions[] = [
  {
    title: 'Opened Work Orders',
    key: dashboardActios.Opened_Work_Orders,
    count: 0,
    countLabel: '',
    footerInfo: '',
    path: RoutingUrlsConstants.allOpenedWO
  },
  {
    title: 'All Completed Work Order List',
    key: dashboardActios.All_Completed_WO,
    count: 0,
    countLabel: '',
    footerInfo: '',
    path: RoutingUrlsConstants.allCompletedWO
  },
  {
    title: 'Opened Work Orders',
    subTitle: 'Yesterday',
    key: dashboardActios.openedworkorders24hrs,
    count: 0,
    countLabel: '',
    path: RoutingUrlsConstants.WOlist24Hrs
  },
  {
    title: 'Completed WO List',
    subTitle: 'Yesterday',
    key: dashboardActios.Completed_WO_24HR,
    count: 0,
    countLabel: '',
    path: RoutingUrlsConstants.completedWO24Hrs
  },
  {
    title: 'Opened Work Orders',
    subTitle: 'More than 7 days',
    key: dashboardActios.Opened_Work_Orders_7Days,
    count: 0,
    countLabel: '',
    footerInfo: '',
    path: RoutingUrlsConstants.WOGreater7Days
  },
  {
    title: 'All Inspection List Report',
    key: dashboardActios.Inspection_List_Report,
    count: 0,
    countLabel: '',
    footerInfo: '',
    path: RoutingUrlsConstants.allInspectionListReport
  },
  {
    title: 'Operations List Report',
    // subTitle: 'Last 7 days',
    key: dashboardActios.Operations_List_Report,
    count: 0,
    countLabel: '',
    footerInfo: '',
    path: RoutingUrlsConstants.managerOperationlistreport
  },
  {
    title: 'Parts Consumed',
    // subTitle: 'Last 7 days',
    key: dashboardActios.Parts_Report,
    count: 0,
    countLabel: '',
    footerInfo: '',
    path: RoutingUrlsConstants.managerPartsReport
  },
  {
    title: 'All Notification List',
    key: dashboardActios.Notification_List,
    count: 0,
    countLabel: '',
    footerInfo: '',
    path: RoutingUrlsConstants.managerNotificationReport
  },
   {
    title: 'All CraneOverride List',
    key: dashboardActios.Crane_Override_Report,
    count: 0,
    countLabel: '',
    footerInfo: '',
    path: RoutingUrlsConstants.allCraneOverrideListReport
  },
  {
    title: 'Equipment Status - Hour By Hour',
    key: dashboardActios.Equipment_Status_HourByHour,
    path: RoutingUrlsConstants.managerEquipmentStatusHourbyhour
  },
];