export enum DATE_FORMATS {
  DATE_TIME_SECONDS = 'MM/dd/yyyy HH:mm:ss',
  DATE_TIME_MINUTES_SECONDS = 'MM/DD/yyyy mm:ss',
  DATE_TIME_MINUTES = 'MM/dd/yyyy HH:mm',
  DATE = 'MM/dd/yyyy',
  PLACEHOLDER_DATE = 'mm/dd/yyyy',
  MOMENT_DATE = 'MM/DD/YYYY',
  MOMENT_DATE_SECONDS = 'MM/DD/YYYY HH:mm:ss',
  MOMENT_DATE_HOUR_MIN_MIL = 'MM/DD/YYYY HH:mm',
  HOUR_MIN_MIL = 'HH:mm',
  DATE_TIME_SECONDS_DASHES = 'DD-MM-YYYY hh:mm:ss: A',
  DATE_WITH_HYPHEN = "yyyy-MM-dd",
  DATE_NUMBER = "yyyyMMdd",
  DATE_HOURS = 'MM/dd/yyyy | HH:MM',
  DATE_HOURS_PLACEHOLDER = 'MM/DD/YYYY HH:MM',
  DATE_TIME_PLACEHOLDER = 'MM/DD/YYYY | HH:MM',
  NS_DATE_TIME_PLACEHOLDER = "NS_DATE_TIME_PLACEHOLDER",
  DATE_SERVER = "YYYYMMDD"

}

export enum DAYJS_LOCALIZED_DATE_FORMAT {
  DATE = "L",
  DATE_HOUR_MIN = "L HH:mm",
  DATE_HOUR_MIN_SEC = "L HH:mm:ss",
}

// Dayjs parse format tokens - https://day.js.org/docs/en/parse/string-format
export enum DAYJS_DATE_FORMATS {
  DATE_EN = "MM/DD/YYYY",
  DATE_EN_HOUR_MIN = "MM/DD/YYYY HH:mm",
  DATE_EN_HOUR_MIN_SEC = "MM/DD/YYYY HH:mm:ss",
  DATE_EN_AU = "DD/MM/YYYY",
  DATE_EN_AU_HOUR_MIN = "DD/MM/YYYY HH:mm",
  DATE_EN_AU_HOUR_MIN_SEC = "DD/MM/YYYY HH:mm:ss",
  DATE_EN_ZA = "YYYY/MM/DD",
  DATE_EN_ZA_HOUR_MIN = "YYYY/MM/DD HH:mm",
  DATE_EN_ZA_HOUR_MIN_SEC = "YYYY/MM/DD HH:mm:ss",
  DATE_EN_CA = "YYYY-MM-DD",
  DATE_EN_CA_HOUR_MIN = "YYYY-MM-DD HH:mm",
  DATE_EN_CA_HOUR_MIN_SEC = "YYYY-MM-DD HH:mm:ss",
  DATE_DE = "DD.MM.YYYY",
  DATE_DE_HOUR_MIN = "DD.MM.YYYY HH:mm",
  DATE_DE_HOUR_MIN_SEC = "DD.MM.YYYY HH:mm:ss",
  DATE_FR_CA = "YYYY-MM-DD",
  DATE_FR_CA_HOUR_MIN = "YYYY-MM-DD HH:mm",
  DATE_FR_CA_HOUR_MIN_SEC = "YYYY-MM-DD HH:mm:ss",
  DATE_TIME_ISO = "YYYY-MM-DD HH:mm:ss.SSS",
  DATE_ISO = "YYYY-MM-DD",
  DATE_SHORT_MONTH_YEAR = "MMM YYYY",
  DATE_ISO_TIME_FORMATE = "yyyy-MM-dd'T'HH:mm"
}

export enum Maintactytype {
  CorrectiveCode = '022',
  BreakdownCode = '021',
  InspectorCode = '027',
  DamageCode = '020',
  PreventiveActivityTypeCode = '024',
  FacilityCode = '028',
  DailyInspection = '031'
}

export enum OrderTypes {
  Corrective = "Corrective",
  Breakdown = "Breakdown",
  Damage = "Damage"
}

export enum OrderNotifyCode {
  DefaultNotifType = 'N2',
  PreventiveOrderType = 'NM01',
  InspectorOrderType = 'NM02',
  FacilitiesOrderType = 'NM03',
  CraneOverrideType = 'N3',
  RestOrderType = 'NM02',
}

export enum OrderPriority {
  VERY_HIGH = 'VERY HIGH',
  HIGH = ' HIGH',
  MEDIUM = 'MEDIUM',
  LOW = 'MEDIUM',
  ONE = '1',
  TWO = '2',
  THREE = '3',
  FOUR = '4',
}

export const enum General {
  Create = "CREATE",
  Update = "UPDATE",
  defaultGridHeight = "130px",
  FiltersGridHeight = "195px",
  ReportsGridHeight = "172px",
  ReportsFiltersGridHeight = "245px",
  WODefaultIntervalValue = '125 hr',
  MechUser = "MECHANIC",
  Complete = "COMPLETE",
  Flag = 'X'
}

export enum dashboardActios {
  Create_Notification = 'CN',
  Create_Work_Order = 'CWO',
  Notification_List = 'NL',
  Work_Order_List = 'WOL',
  Facility_Order_List = 'FWO',
  Operations_List_Report = 'OLR',
  Parts_Report = 'PR',
  Completed_Work_Order_List = 'CWOL',
  Inspection_List_Report = 'ILR',
  Measurements = 'ME',
  Equipment = 'EQ',
  Crane_Override = 'CO',
  Crane_Override_Report = 'COR',
  Equipment_Status_HourByHour = 'ESH',
  Inspection_Create_WO = "ICWO",
  Inspectior_WO_List = "IWOL",
  preventive_Tracker = "PDT",
  preventive_Planner = "PDP",
  Opened_Work_Orders = 'OWO',
  openedworkorders24hrs ='OWO24',
  Opened_Work_Orders_7Days='OWO7',
  All_Completed_WO = 'ACWO',
  Completed_WO_24HR = 'CWO24'
}

export enum ACTIONS {
  OK = 'OK',
  YES = 'YES',
  CANCEL = 'CANCEL',
  SAVE = 'SAVE',
  UPDATE = 'UPDATE',
  No = 'NO',
  CREATE = 'CREATE',
  VIEW = 'VIEW',
  PROCEED = 'PROCEED',
  RETRY = 'RETRY'
}
export enum CompleteWO {
  MsgTypError = 'E',
  MsgTypSuccess = 'S'
}

export const Intervals = [
  { label: "50 hr", value: "50 hr" },
  { label: "100 hr", value: "100 hr" },
  { label: "125 hr", value: "125 hr" },
  { label: "200 hr", value: "200 hr" },
  { label: "250 hr", value: "250 hr" },
  { label: "300 hr", value: "300 hr" },
  { label: "400 hr", value: "400 hr" },
  { label: "500 hr", value: "500 hr" },
  { label: "600 hr", value: "600 hr" },
  { label: "700 hr", value: "700 hr" },
  { label: "750 hr", value: "750 hr" },
  { label: "1000 hr", value: "1000 hr" },
  { label: "1200 hr", value: "1200 hr" },
  { label: "1500 hr", value: "1500 hr" },
  { label: "2000 hr", value: "2000 hr" },
  { label: "2400 hr", value: "2400 hr" },
  { label: "2500 hr", value: "2500 hr" },
  { label: "3000 hr", value: "3000 hr" },
  { label: "4000 hr", value: "4000 hr" },
  { label: "4500 hr", value: "4500 hr" },
  { label: "4800 hr", value: "4800 hr" },
  { label: "5000 hr", value: "5000 hr" },
  { label: "6000 hr", value: "6000 hr" },
  { label: "9000 hr", value: "9000 hr" },
  { label: "10000 hr", value: "10000 hr" },
  { label: "12000 hr", value: "12000 hr" },
  { label: "15000 hr", value: "15000 hr" },
  { label: "16000 hr", value: "16000 hr" },
  { label: "20000 hr", value: "20000 hr" },
  { label: "40000 hr", value: "40000 hr" },
  { label: "1 D", value: "1 D" },
  { label: "1 W", value: "1 W" },
  { label: "2 W", value: "2 W" },
  { label: "1 M", value: "1 M" },
  { label: "2 M", value: "2 M" },
  { label: "3 M", value: "3 M" },
  { label: "6 M", value: "6 M" },
  { label: "12 M", value: "12 M" },
  { label: "24 M", value: "24 M" },
  { label: "36 M", value: "36 M" },
  { label: "48 M", value: "48 M" },
  { label: "60 M", value: "60 M" },
  { label: "120 M", value: "120 M" },
  { label: "240 M", value: "240 M" },
  { label: "80000 twist Lock Count", value: "80000 twist Lock Count" },
  { label: "4 Year", value: "4 Year" },
  { label: "7 Year", value: "7 Year" },
  { label: "Corrective", value: "Corrective" },

];
export enum StatusType {
  PreventiveShort = 'pmmt',
  CorrectiveShort = 'crmt',
  BreakdownShort = 'bdmt',
  DamageShort = 'dmmt',
}

export enum CreateNotificationOrWO {
  DATE_ISSUE_DETECTED = 'DID',
  EQUIP_WENT_DOWN = 'EWD',
  EST_RETURN_OF_SERVICE = 'ERS',
  BASIC_START_DATE = 'BSD',
  BASIC_FINISH_DATE = 'BFD',
  BEGDTTIME = 'EBT',
  EXRDTTIME = 'EET',
}

export enum UserRole {
  Inspector = 'INSPECTOR',
  Mechanic = 'MECHANIC',
  Manager = 'MANAGER',
  Admin = 'ADMIN',
  InspectorShort = 'I',
  MechanicShort = 'M',
  ManagerShort = 'S',
  AdminShort = 'A',
}

export enum TabsEnum {
  EMD = 0,
  PMD = 1,
  FD = 2,
  ID = 3
}

export const OperationsPriority = [
  {
    PriorityKey: '1',
    PriorityText: 'Low',
  },
  {
    PriorityKey: '5',
    PriorityText: 'High',
  },
  {
    PriorityKey: '0',
    PriorityText: 'Note',
  },
];

export const shiftData = [
    { id: '1', name: 'First Shift' },
    { id: '2', name: 'Second Shift' },
    { id: '3', name: 'Third Shift' },
  ];

export enum ManagerDashboard{
  DownTime='D',
  isForklift='X'
}