/**
 * 28/08/2024   LEBAT  https://nscorp.atlassian.net/browse/EFEINT2-1396 V1 **
 */

export class ServiceUrlConstants {
  /****Main Services ****/
  static readonly masterContext = `/sap/opu/odata/sap/ZMPM_EFE_MASTERDATA_SRV/`;
  static readonly notificationContext = `/sap/opu/odata/sap/ZMPM_EFE_NOTIFICATION_SRV/`;
  static readonly workOrderContext = `/sap/opu/odata/sap/ZMPM_EFE_WORKORDER_SRV/`;

  /*** Entity Sets ***/
  static readonly notificationList = `NotifListSet`;
  static readonly workorderList = `WorkOrdListSet`;
  static readonly operationReport = `WOOperationReportSet`;
  static readonly inspectionList = `IWOOperListSet`;
  // ---------- crane override-------
  static readonly craneOverridereport = `CROverRideSet`;
  static readonly ORcategoryList = `ORCategorySet`;
  static readonly OrSubCategoryList = `ORSubcategorySet`;

  // ------
  static readonly notificationSummaryUrl = `NotificationHeaderSet`;
  static readonly inspectionWordOrderEqp = `IWOEqpRnd1Rnd2Set`;
  static readonly equipmentListURL = 'EquipmentSet';
  static readonly subEquipmentListURL = 'SubEquipmentSet';
  static readonly categoryCodeList = 'CategoryCodeSet';
  static readonly requestTypeSetList = 'RequesttypeSet';
  static readonly issueCodeSetList = 'IssueCodeSet';
  static readonly causeCodeSetList = 'CauseCodeSet';
  static readonly activitycodeList = 'ActivitycodeSet';
  static readonly reportedByList = 'ReportedBySet';
  static readonly partCodeList = 'PartCodeSet';
  static readonly notificationCreate = 'NotifHeaderSet';
  static readonly workOrderSummaryUrl = 'WorkOrdSummarySet'
  static readonly removeNotification = `RemoveNotif`;
  static readonly convertNotifToWO = `ConvNotifToWo`;
  static readonly measurementList = `WorkMeasureDocSet`;
  static readonly workOrderOperationsList = `WOOperationsListSet`;
  static readonly userStatusCode = `UserStatusCodeSet`;
  static readonly completeWo = `CompleteWN`;
  static readonly submitWo = `SubmitWN`;
  static readonly equipmentTrackerAPI = `EqpHdrSet`;
  // static readonly workOrderCreate = `WOHeaderSet`;
  static readonly workOrderOperationsCred = `WOOperationSet`;
  static readonly equipmentStatus = `EqpAvlStatusSet`;
  static readonly equipmentStatusLongText = `EqpLongTxtSet(WERKS=`;
  static readonly equipmentStatusUpdateUrl = `EqpStHdSet`;
  static readonly equipmentStatusUpdateBackDateUrl = `EqpBackEventSet`;
  static readonly equipmentStatusListUrl = `EqpStatusTxtSet`;
  static readonly createWO = `WOHeaderSet`;
  static readonly documentUpload = `DocumentSet`;
  static readonly imageView = `FileMobSet`;
  static readonly pmDashboardList = `PMNotifHeaderSet`;
  static readonly eqpAvlStatusList = `EqpAvlStatusSet`;



  /*** Terminal Dashboard API's */
  static readonly NotificationCount = `${ServiceUrlConstants.notificationContext}${ServiceUrlConstants.notificationList}?$filter=#filter&$format=json`;

  static readonly WorkorderListCount = `${ServiceUrlConstants.workOrderContext}${ServiceUrlConstants.workorderList}?$filter=Plant eq '#plant'&$format=json`;

  /** Inspection WO List EFEINT2-1354 */
  static readonly INSWorkorderListCount = `${ServiceUrlConstants.workOrderContext}${ServiceUrlConstants.workorderList}?$filter=Plant eq '#plant'and ActivityType eq '027'&$format=json`;

  /**Completed WO List */
  static readonly CompletedWOListCount = `${ServiceUrlConstants.workOrderContext}${ServiceUrlConstants.workorderList}?$filter=Plant eq '#plant' and Completed eq 'X' and FromDate eq '#fromDate' and ToDate eq '#toDate'`;

  /**Completed WO List 24 Hrs*/
  static readonly CompletedWOListCount24Hrs = `${ServiceUrlConstants.workOrderContext}${ServiceUrlConstants.workorderList}?$filter=Plant eq '#plant' and Completed eq 'X' and FromDate eq '#fromDate' and ToDate eq '#toDate' and RepType eq '24'`;

  static readonly inspectionWOListCount = `${ServiceUrlConstants.workOrderContext}${ServiceUrlConstants.inspectionList}?$filter=Plant eq '#plant' and Completed eq '' and FromDate eq '#fromDate' and ToDate eq '#toDate'`;

  static readonly operationsListCount = `${ServiceUrlConstants.workOrderContext}${ServiceUrlConstants.operationReport}?$filter=Plant eq '#plant' and FromDate eq '#fromDate' and ToDate eq '#toDate'`;

  static readonly craneOverrideCount = `${ServiceUrlConstants.notificationContext}${ServiceUrlConstants.craneOverridereport}?$filter=Plant eq '#plant' and StartDate eq '#startDate' and EndDate eq '#endDate'`;
  // --------------

  static readonly lastThreeOverrides = `${ServiceUrlConstants.notificationContext}${ServiceUrlConstants.craneOverridereport}?$top=3&$filter=Plant eq '#plant' and Equnr eq '#equnum'`;

  static readonly craneOverrideListReport = `${ServiceUrlConstants.notificationContext}${ServiceUrlConstants.craneOverridereport}`;

  /** Equipment status tracker for Hr by Hr */

  static readonly euipmentStatusTracker = `${ServiceUrlConstants.masterContext}${ServiceUrlConstants.equipmentTrackerAPI}?$expand=EqpstsItmSet&$filter=WERKS eq '#plant' and FROMDATE eq '#startDate' and TODATE eq '#endDate'&$format=json`;

  // -----------------
  /** Notification Summary */
  static readonly notificationSummary = `${ServiceUrlConstants.notificationContext}${ServiceUrlConstants.notificationSummaryUrl}('#notificationNumber')?&$expand=NotifHdr_to_NotifItem&$format=json`;

  /** Notification create Notification */
  static readonly createNotification = `${ServiceUrlConstants.notificationContext}${ServiceUrlConstants.notificationCreate}`;

  /** equipment list */
  static readonly equipmentList = `${ServiceUrlConstants.masterContext}${ServiceUrlConstants.equipmentListURL}?&$filter=SWERK eq '#plant'`;

  /** subEquipment list */
  static readonly subEquipmentList = `${ServiceUrlConstants.masterContext}${ServiceUrlConstants.subEquipmentListURL}?&$filter=EQUNR eq '#equipment'`;

  /** Categories */
  static readonly getCategories = `${ServiceUrlConstants.masterContext}${ServiceUrlConstants.categoryCodeList}`;

  /** Request type Set */
  static readonly getRequestTypeSetList = `${ServiceUrlConstants.masterContext}${ServiceUrlConstants.requestTypeSetList}`;

  /** Issue Set */
  static readonly getIssueCodeSetList = `${ServiceUrlConstants.masterContext}${ServiceUrlConstants.issueCodeSetList}`;

  /** Cause Set */
  static readonly getCauseCodeSetList = `${ServiceUrlConstants.masterContext}${ServiceUrlConstants.causeCodeSetList}`;

  /** Activity Set */
  static readonly getActivitycodeList = `${ServiceUrlConstants.masterContext}${ServiceUrlConstants.activitycodeList}`;

  /** ReportedBy Set */
  static readonly getReportedByList = `${ServiceUrlConstants.masterContext}${ServiceUrlConstants.reportedByList}?&$filter=Plant eq '#plant'`;

  /** ORCategory Set */
  static readonly getORCategoryList = `${ServiceUrlConstants.masterContext}${ServiceUrlConstants.ORcategoryList}`;
  /** ORSubCategory Set */
  static readonly getOrSubCategoryList = `${ServiceUrlConstants.masterContext}${ServiceUrlConstants.OrSubCategoryList}?&$filter=Codegruppe eq '#category'`;

  /** partCode */
  static readonly getpartCodeList = `${ServiceUrlConstants.masterContext}${ServiceUrlConstants.partCodeList}?&$filter=Codegruppe eq '#category'`;

  /** UserStatus code aka WO status */
  static readonly woorderStatusList = `${ServiceUrlConstants.masterContext}${ServiceUrlConstants.userStatusCode}`;

  /** CSRF token */
  static readonly getNotificationCSRFToken = `${ServiceUrlConstants.notificationContext}$metadata?`;

  static readonly getWorkOrderCSRFToken = `${ServiceUrlConstants.workOrderContext}$metadata?`;
  static readonly getCSRFToken = `${ServiceUrlConstants.masterContext}$metadata?`;

  /**dialogBox convert and remove notification */
  static readonly removeNotificationList = `${ServiceUrlConstants.notificationContext}${ServiceUrlConstants.removeNotification}`;

  static readonly convertNotificationToWO = `${ServiceUrlConstants.notificationContext}${ServiceUrlConstants.convertNotifToWO}`;

  /**work order summary data */
  static readonly workOrderSummary = `${ServiceUrlConstants.workOrderContext}${ServiceUrlConstants.workOrderSummaryUrl}('#workOrderNumber')?$format=json`;

  /**create work order */
  // static readonly createWorkOrder = `${ServiceUrlConstants.workOrderContext}${ServiceUrlConstants.createWO}`;


  /**Work order list for both dashboard maintance and facility */
  static readonly WorkorderList = `${ServiceUrlConstants.workOrderContext}${ServiceUrlConstants.workorderList}`;

  /** Measurements */
  static readonly measurementsList = `${ServiceUrlConstants.masterContext}${ServiceUrlConstants.measurementList}?&$filter=Plant eq '#plant'`;

  /**work order Operations List */
  static readonly workOrderOperations = `${ServiceUrlConstants.workOrderContext}${ServiceUrlConstants.workOrderOperationsList}?$expand=FileMulti&$filter=OrderId eq '#workOrderNumber'`

  /**work order Operations Create/Update  */
  static readonly workOrderOperationsCreateUpdate = `${ServiceUrlConstants.workOrderContext}${ServiceUrlConstants.workOrderOperationsCred}?`;

  // Measurements
  static readonly measurementsUpdate = `${ServiceUrlConstants.masterContext}${ServiceUrlConstants.measurementList}`;

  /**Complete Wo */
  static readonly completeWorkOrder = `${ServiceUrlConstants.workOrderContext}${ServiceUrlConstants.completeWo}?OrderId='#orderId'&`;

  /**Submit Wo */
  static readonly submitWorkOrder = `${ServiceUrlConstants.workOrderContext}${ServiceUrlConstants.submitWo}?OrderId='#orderId'&`;


  /**Equipment status */
  static readonly equipmentStatusList = `${ServiceUrlConstants.masterContext}${ServiceUrlConstants.equipmentStatus}?&$filter=WERKS eq '#plantId'`;

  static readonly equipmentStatusDataList = `${ServiceUrlConstants.masterContext}${ServiceUrlConstants.equipmentStatusListUrl}?$filter=CATEGORY eq 'E' &$format=json&`;

  static readonly equipmentSubStatusData = `${ServiceUrlConstants.masterContext}${ServiceUrlConstants.equipmentStatusListUrl}?$filter=CATEGORY eq 'S' &$format=json&`;

  static readonly equipmentStatusMoreData = `${ServiceUrlConstants.masterContext}${ServiceUrlConstants.equipmentStatusLongText}'#plantId',EQUNR='#equnr')?$format=json&`;

  static readonly equipmentStatusUpdate = `${ServiceUrlConstants.masterContext}${ServiceUrlConstants.equipmentStatusUpdateUrl}`;

  // equipmentStatusListUrl AVLB, CRMT, PMMT, LMTD.. status
  static readonly equipmentStatusListData = `${ServiceUrlConstants.masterContext}${ServiceUrlConstants.equipmentStatusListUrl}?$filter=CATEGORY eq 'E' &$format=json&`;

  //equipment backdate event
  static readonly equipmentStatusBackdate = `${ServiceUrlConstants.masterContext}${ServiceUrlConstants.equipmentStatusUpdateBackDateUrl}`;

  static readonly createWorkOrder = `${ServiceUrlConstants.workOrderContext}${ServiceUrlConstants.createWO}`;

  static readonly uploadAttachment = `${ServiceUrlConstants.workOrderContext}${ServiceUrlConstants.documentUpload}`;

  static readonly viewImage = `${ServiceUrlConstants.workOrderContext}${ServiceUrlConstants.imageView}(DocKey='#docKey',FileName='#FileName')/$value?`;

  static readonly removeImage = `${ServiceUrlConstants.workOrderContext}${ServiceUrlConstants.imageView}(DocKey='#docKey',FileName='#FileName')?`;
  
  
  /** PM Dashboard List Tracker */
  static readonly pmTrackerList = `${ServiceUrlConstants.notificationContext}${ServiceUrlConstants.pmDashboardList}?$filter=Plant eq '#plant' and StartDate eq '#startDate' and EndDate eq '#endDate'`;

  static readonly pmPlannerData = `${ServiceUrlConstants.notificationContext}${ServiceUrlConstants.pmDashboardList}?$filter=Plant eq '#plant' and StartDate eq '#startDate' and EndDate eq '#endDate' and OprType eq '#OprType'`

  static readonly pmCreateNotification = `${ServiceUrlConstants.notificationContext}${ServiceUrlConstants.pmDashboardList}`
  
  static readonly downtimeReportList = `${ServiceUrlConstants.masterContext}${ServiceUrlConstants.eqpAvlStatusList}?$filter=REPTYPE eq '#REPTYPE' and FLIFT eq '#FLIFT'`;

  static readonly terminalReportList = `${ServiceUrlConstants.masterContext}TerminalRepSet?$filter=FLIFT eq '#FLIFT'`


}

