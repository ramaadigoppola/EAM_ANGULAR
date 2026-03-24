export class RoutingUrlsConstants {

    //Equipment Maintanace Dashboard Childs
    static readonly notification = 'notification';
    static readonly notificationCreate = 'notification/create';
    static readonly workOrder = 'workorder';
    static readonly createWorkOrder = 'workorder/create';
    static readonly workOrderSummary = 'workorder/summary';
    static readonly createDailyInspectionWorkOrder = 'workorder/createDailyInspection'
    static readonly operationsListReport = 'operationslistreport';
    static readonly partsReport = 'partsreport';
    static readonly completedWorkOrderList = 'completedworkorderlist';
    static readonly inspectionListReport = 'inspectionlistreport';

    //Equipment Maintanace Dashboard
    static readonly dashboard = 'dashboard';
    static readonly measurements = 'measurements';
    static readonly equipmentStatus = 'equipmentstatus';
    static readonly inspectionDashboard = 'terminalinspectiondashboard'; //need to send plantId
    static readonly createCraneOverride = 'createcraneoverride';
    static readonly craneOverrideReport = 'craneoverridereport';
    static readonly equipmentStatusHourbyhour = 'equipmentstatushourbyhour';
    static readonly uploadImageDisability = 'uploadimagedisability';

    //Inspection WO Dashboard
    static readonly createInspectionWorkOrder = 'workorder/createinspection';
    static readonly inspectionWOList = 'workorder/inspectionlist';
    static readonly inspectionWoSummary = 'workorder/inspectionsummary';

    //Preventive Dashboard
    static readonly pmDashboardTracker = 'pmdashboard/tracker';
    static readonly pmDashboardPlanner = 'pmdashboard/planner';

    //Manager Dashboard
    static readonly terminalDashboard = '/managerdashboard/terminal-dashboard';
    static readonly downtimeReport = '/managerdashboard/downtime-report';
    static readonly reports = '/managerdashboard/reports';
    static readonly managerdashboardMeasurements = '/managerdashboard/measurementsReport';
    static readonly managerinspectionDashboard = '/managerdashboard/inspectionDashboard';
    static readonly equipmentStatusManagerdashboard = '/managerdashboard/equipmentstatusReport';
    static readonly managerDashboardPmtracker = '/managerdashboard/pmtracker';


    //Manager Dashboard Reports Childs
    static readonly allOpenedWO = '/managerdashboard/reports/allopenedwo';
    static readonly allCompletedWO = '/managerdashboard/reports/allcompletedwo';
    static readonly WOGreater7Days = '/managerdashboard/reports/WOListgreaterthat7days';
    static readonly WOlist24Hrs = '/managerdashboard/reports/WOlist24Hrs';
    static readonly completedWO24Hrs = '/managerdashboard/reports/completedwo24hrs';
    static readonly managerOperationlistreport = '/managerdashboard/reports/operationlistreport';
    static readonly managerPartsReport = '/managerdashboard/reports/managerPartsReport';
    static readonly managerNotificationReport = '/managerdashboard/reports/managerNotificationReport';
    static readonly managerEquipmentStatusHourbyhour = '/managerdashboard/reports/managerequipmentStatusHourbyhour';
    static readonly allInspectionListReport = '/managerdashboard/reports/allInspectionListReport';
    static readonly allCraneOverrideListReport = '/managerdashboard/reports/allCraneOverrideListReport'

}