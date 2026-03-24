/**
 *
 * 28/08/2024   LEBAT  https://nscorp.atlassian.net/browse/EFEINT2-1396 **
 */

import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable, switchMap } from 'rxjs';

//EFEINT2-1396 ++ importing the ServiceURLConstants files
import { ServiceUrlConstants } from '../configs/services.urls.constants';
import { SAPResponse } from '../shared/models/types';
// import { TNotificationHeaderSet } from '../shared/models/notification.interface';
import { Notification, TNotificationHeaderSet } from "../shared/models/notification.interface";
import { Equipment } from '../shared/models/equipment.interface';
import { TCategoryCodeSet } from '../shared/models/categoryCodeSet.interface';
import { TRequestTypeSet } from '../shared/models/requestType.interface';
import { TIssueCodeSet } from '../shared/models/issueCode.interface';
import { TCauseCodeSet } from '../shared/models/causeCode.interface';
import { TActivitycodeSet } from '../shared/models/activityCode.interface';
import { TReportedBySet } from '../shared/models/reportedBy.interface';
import { TSubEquipmentAPI } from '../shared/models/subEquipment.interface';
import { TPartCodeSet } from '../shared/models/partCode.interface';
import { TWorkOrdSummarySet, WorkOrder, documentObj } from '../shared/models/workorder.interface';
import { MeasurementEquipment, MeasurementsResponse } from '../shared/models/measurements.interface';
import { TORCategorySet } from '../shared/models/orCategory.interface';
import { TOrSubCategorySet } from '../shared/models/orSubCategory.interface';
import { PayLoadCreateCraneOverride } from '../shared/models/craneoverride.interface';
import { TUserStatusCodeSet } from '../shared/models/userStatusCode.interface';
import { CompleteWOResponse } from '../shared/models/completeWo.interface';
import { backDateEquipmentStatus, TEqpAvlStatusSet } from '../shared/models/equipmentStatus.interface';
import { TEqpStatusTxtSet } from '../shared/models/equipmentStatusTxt.interface';
import { EquipmentSubStatusDataArray } from '../shared/models/equipmentSubStatu.interface';
import { EqpLongTxtSet, requestEqpLongTxtSet, TEqpLongTxtSet } from '../shared/models/equipmetStatusLongText.interface';
import { RemoveImageData, ShowImageData } from '../shared/models/image.interface';

@Injectable({
  providedIn: 'root',
})
export class ManagerService {
  baseURL!: string;
  baseNotifURL!: string;
  baseWOURL!: string;
  devURL!: string;

  //EFEINT2-1396 ++ added Services variable parameter
  constructor(public http: HttpClient) { }

  getUserDetails(): Observable<any> {
    if (window.location.href.includes('4200')) {
      return this.http.get<any>(`assets/json/userInfo.json`);
    } else {
      return this.http.get<any>(`/user-details/currentUser`);
    }
  }

  getPlantLocationsList() {
    return this.http.get<any>(
      `${ServiceUrlConstants.masterContext}/PlantSet?$format=json`
    );
  }

  getTerminalsList(): Observable<any> {
    return this.http.get<any>(
      `${ServiceUrlConstants.workOrderContext}/IWOEqpRnd1Rnd2Set?$expand=IWOEqpDetailSet&$filter=(RepType eq 'T' and Plant eq '*')&$format=json`
    );
  }

  getTerminalDetails(plantName: string): Observable<any> {
    return this.http.get<any>(
      `${ServiceUrlConstants.workOrderContext}/IWOEqpRnd1Rnd2Set?$expand=IWOEqpDetailSet&$filter=(RepType eq 'T' and Plant eq '${plantName}')&$format=json`
    );
  }

  getEquipmentsList(plantName: string): Observable<any> {
    return this.http.get<any>(
      `${ServiceUrlConstants.workOrderContext}/IWOEqpRnd1Rnd2Set?$expand=IWOEqpDetailSet&$filter=Plant eq '${plantName}'&$format=json`
    );
  }

  //Crated By: YXJ1R (Pallabi) 29-09-2024
  ///Story: EFEINT2-1411 - Terminal workorder List screen
  //Implemented the craneOverRideList with new backend changes
  getCraneOverrides(
  equipment: string,
  plantName: string,
  fromDate: string,
  toDate: string
): Observable<any> {
  let filter: string;

  if (plantName === 'ALL') {
    filter = `?$filter=StartDate eq '${fromDate}' and EndDate eq '${toDate}'`;
  } else if (!equipment || equipment === 'ALL') {
    filter = `?$filter=Plant eq '${plantName}' and StartDate eq '${fromDate}' and EndDate eq '${toDate}'`;
  } else {
    filter = `?$filter=Equnr eq '${equipment}' and Plant eq '${plantName}' and StartDate eq '${fromDate}' and EndDate eq '${toDate}'`;
  }

  return this.http.get<any>(
    ServiceUrlConstants.craneOverrideListReport + filter
  );
}


  // created by: pallabi
  // this function get the list of inspection list with parameter complete
  getInspectionWorkorders(
    plantName: string,
    complete: boolean,
    fromDate: string,
    toDate: string
  ): Observable<any> {
    const completedStr = complete ? 'X' : ''; // explicit string for complete/incomplete
    return this.http.get<any>(
      ServiceUrlConstants.inspectionWOListCount
        .replace("Completed eq ''", `Completed eq '${completedStr}'`) // replace correctly
        .replace('#plant', plantName)
        .replace('#fromDate', fromDate)
        .replace('#toDate', toDate)
    );
  }

  /**Crated By: YXJ1R (Pallabi)
   *Story: EFEINT2-1411 - Terminal workorder List screen
   *Implementation of workorder List api to get the data of the facility and maintance dashboard
   * parameters: for facility one more required ActivityType, else plantName is only required in maintanace
   */
  getWorkOrderList(plantName: string, ActivityType?: string, startDate?: string, endDate?: string , RepType?:string, hideSpinner: boolean = false): Observable<any> {
    
    const headers = new HttpHeaders({
      'X-Hide-Spinner': hideSpinner ? 'true' : 'false'
    });
     
    let payload = `?$filter=Plant eq '${plantName}'`;

    if(ActivityType){
        payload += ` and ActivityType eq '${ActivityType}'`;
    }
    if(startDate && endDate){
      payload += ` and FromDate eq '${startDate}' and ToDate eq '${endDate}'`;
    }
    if (RepType) {
      payload += ` and RepType eq '${RepType}'`;
    }

     return this.http.get<any>(ServiceUrlConstants.WorkorderList + payload, { headers }) ;
  }

  /**
   * Terminal Dashboard Notification List count API
   * MethodName: getTerminalNotificationCount
   * parameters:{},
   * return http get call
   * EFEINT2-1396 ++
   */
  getTerminalNotificationCount(plantName: string, startDate:string, endDate:string, hideSpinner: boolean = false): Observable<any> {
    const headers = new HttpHeaders({
      'X-Hide-Spinner': hideSpinner ? 'true' : 'false'
    });
     // Start with base filter
  let filter = `Plant eq '${plantName}'`;

  // Append optional filters if values are provided
  if (startDate) {
    filter += ` and StartDate eq '${startDate}'`;
  }
  if (endDate) {
    filter += ` and EndDate eq '${endDate}'`;
  }
    return this.http.get<any>(
      ServiceUrlConstants.NotificationCount.replace('#filter', encodeURIComponent(filter)),{ headers }
    );
  }

  /**
   * Terminal Dashboard WorkOrder List count API
   * MethodName: getTerminalWorkOrderCount
   * parameters:{},
   * return http get call
   * EFEINT2-1396 ++
   */
  getTerminalWorkOrderCount(plantName: string, hideSpinner: boolean = false): Observable<any> {
    const headers = new HttpHeaders({
      'X-Hide-Spinner': hideSpinner ? 'true' : 'false'
    });
    return this.http.get<any>(
      ServiceUrlConstants.WorkorderListCount.replace('#plant', plantName),{ headers }
    );
  }
  /**
   * Manager Report Dashboard WorkOrder List count API
   * MethodName: getManagerReportTerminalWorkOrderCount
   * parameters:{startDate and EndDate},
   * return http get call
   */
   

  /**
   * Inspection Dashboard WorkOrder List count API
   * MethodName: getInspectionWorkOrderCount
   * parameters:{},
   * return http get call
   * EFEINT2-1354 ++
   */
  getInspectionWorkOrderCount(plantName: string, hideSpinner: boolean = false): Observable<any> {
    
    const headers = new HttpHeaders({
      'X-Hide-Spinner': hideSpinner ? 'true' : 'false'
    });

    return this.http.get<any>(
      ServiceUrlConstants.INSWorkorderListCount.replace('#plant', plantName),{ headers }
    );

  }
  
 /**
   * Terminal Dashboard Complete WorkOrder List count API
   * MethodName: getTerminalCompleteWorkOrderCount
   * parameters:{plantName, fromDate, toDate},
   * return http get call
   * EFEINT2-1396 ++
   */
  getTerminalCompleteWorkOrderCount(
    plantName: string,
    fromDate: string,
    toDate: string,
    hideSpinner: boolean = false,
    last24Hours: boolean = false
  ): Observable<any> {

    const headers = new HttpHeaders({
      'X-Hide-Spinner': hideSpinner ? 'true' : 'false'
    });

    if(last24Hours){
      return this.http.get<any>(
        ServiceUrlConstants.CompletedWOListCount24Hrs.replace('#plant', plantName)
          .replace('#fromDate', fromDate)
          .replace('#toDate', toDate),{ headers }
      );
    } 
    else {
      return this.http.get<any>(
        ServiceUrlConstants.CompletedWOListCount.replace('#plant', plantName)
          .replace('#fromDate', fromDate)
          .replace('#toDate', toDate),{ headers }
      );
    }
  }

  /**
   * Terminal Dashboard Inpsction WorkOrder List count API
   * MethodName: getTerminalInspectionWorkOrderCount
   * parameters:{plantName, fromDate, toDate},
   * return http get call
   * EFEINT2-1396 ++
   */
  getTerminalInspectionWorkOrderCount(
    plantName: string,
    fromDate: string,
    toDate: string,
    hideSpinner: boolean = false
  ): Observable<any> {
    
    const headers = new HttpHeaders({
      'X-Hide-Spinner': hideSpinner ? 'true' : 'false'
    });
    
    return this.http.get<any>(
      ServiceUrlConstants.inspectionWOListCount
        .replace('#plant', plantName)
        .replace('#fromDate', fromDate)
        .replace('#toDate', toDate),{ headers }
    );
  }

  /**
   * Terminal Dashboard Inpsction WorkOrder List count API
   * MethodName: getTerminalInspectionWorkOrderCount
   * parameters:{plantName, fromDate, toDate},
   * return http get call
   * EFEINT2-1396 ++
   */
  getTerminalOperationWorkOrderCount(
    plantName: string,
    fromDate: string,
    toDate: string,
    hideSpinner: boolean = false
  ): Observable<any> {
    
    const headers = new HttpHeaders({
      'X-Hide-Spinner': hideSpinner ? 'true' : 'false'
    });
    
    return this.http.get<any>(
      ServiceUrlConstants.operationsListCount
        .replace('#plant', plantName)
        .replace('#fromDate', fromDate)
        .replace('#toDate', toDate),{ headers }
    );
  }

  /**
   * Terminal Dashboard crane Override List count API
   * MethodName: getTerminalCraneOverrideCount
   * parameters:{plantName, startDate, endDate},
   * return http get call
   * EFEINT2-1396 ++
   */
  getTerminalCraneOverrideCount(
    plantName: string,
    fromDate: string,
    toDate: string,
    hideSpinner: boolean = false
  ): Observable<any> {
    
    const headers = new HttpHeaders({
      'X-Hide-Spinner': hideSpinner ? 'true' : 'false'
    });
    
    return this.http.get<any>(
      ServiceUrlConstants.craneOverrideCount
        .replace('#plant', plantName)
        .replace('#startDate', fromDate)
        .replace('#endDate', toDate),{ headers }
    );
  }

  /**
   * Terminal Dashboard Equipment status Hr by Hr
   * MethodName: getTerminalCraneOverrideCount
   * parameters:{plantName, startDate, endDate},
   * return http get call
   * EFEINT2-1396 ++
   */
  getEquipmentStatusTracker(
    plantName: string,
    fromDate: string,
    toDate: string
  ): Observable<any> {
    return this.http.get<any>(
      ServiceUrlConstants.euipmentStatusTracker
        .replace('#plant', plantName)
        .replace('#startDate', fromDate)
        .replace('#endDate', toDate)
    );
  }

  /**
   * Terminal Equipment list API
   * MethodName: getEquipment
   * parameters:{plantName},
   * return http get call
   * EFEINT2-1396 ++
   */
  getEquipment(Plant: string): Observable<Equipment[]> {
    return this.http
      .get<SAPResponse<{ results: Equipment[] }>>(
        ServiceUrlConstants.equipmentList.replace('#plant', Plant)
      )
      .pipe(
        map(
          (response: SAPResponse<{ results: Equipment[] }>) =>
            response.d.results || []
        )
      );
  }

  /**
   * Terminal SubEquipment list API
   * MethodName: getEquipment
   * parameters:{plantName},
   * return http get call
   * EFEINT2-1396 ++
   */
  getSubEquipment(equipment: string): Observable<TSubEquipmentAPI[]> {
    return this.http
      .get<SAPResponse<{ results: TSubEquipmentAPI[] }>>(
        ServiceUrlConstants.subEquipmentList.replace('#equipment', equipment)
      )
      .pipe(
        map(
          (response: SAPResponse<{ results: TSubEquipmentAPI[] }>) =>
            response.d.results || []
        )
      );
  }

  /**
   * Terminal Categories list API
   * MethodName: getCategories
   * return http get call
   * EFEINT2-1396 ++
   */
  getCategories(): Observable<TCategoryCodeSet> {
    return this.http
      .get<SAPResponse<TCategoryCodeSet>>(ServiceUrlConstants.getCategories)
      .pipe(map((response: SAPResponse<TCategoryCodeSet>) => response.d));
  }

  /**
   * Terminal getRequestType list API
   * MethodName: getRequestType
   * return http get call
   * EFEINT2-1396 ++
   */
  getRequestType(): Observable<TRequestTypeSet> {
    return this.http
      .get<SAPResponse<TRequestTypeSet>>(
        ServiceUrlConstants.getRequestTypeSetList
      )
      .pipe(map((response: SAPResponse<TRequestTypeSet>) => response.d));
  }

  /**
   * Terminal getIssueCodeSet list API
   * MethodName: getIssueCodeSet
   * return http get call
   * EFEINT2-1396 ++
   */
  getIssueCodeSet(): Observable<TIssueCodeSet> {
    return this.http
      .get<SAPResponse<TIssueCodeSet>>(ServiceUrlConstants.getIssueCodeSetList)
      .pipe(map((response: SAPResponse<TIssueCodeSet>) => response.d));
  }

  /**
   * Terminal getCauseCodeSet list API
   * MethodName: getCauseCodeSet
   * return http get call
   * EFEINT2-1396 ++
   */
  getCauseCodeSet(): Observable<TCauseCodeSet> {
    return this.http
      .get<SAPResponse<TCauseCodeSet>>(ServiceUrlConstants.getCauseCodeSetList)
      .pipe(map((response: SAPResponse<TCauseCodeSet>) => response.d));
  }

  /**
   * Terminal getActivitycodeSet list API
   * MethodName: getActivitycodeSet
   * return http get call
   * EFEINT2-1396 ++
   */
  getActivitycodeSet(): Observable<TActivitycodeSet> {
    return this.http
      .get<SAPResponse<TActivitycodeSet>>(
        ServiceUrlConstants.getActivitycodeList
      )
      .pipe(map((response: SAPResponse<TActivitycodeSet>) => response.d));
  }
  /**
   * Terminal getWOStatusCodeSet list API
   * MethodName: getWOStatusCodeSet
   * return http get call
   * createdby: YXJ1R
   */
  getWOStatusCodeSet(): Observable<TUserStatusCodeSet> {
    return this.http
      .get<SAPResponse<TUserStatusCodeSet>>(
        ServiceUrlConstants.woorderStatusList
      )
      .pipe(map((response: SAPResponse<TUserStatusCodeSet>) => response.d));
  }

  /**
   * Terminal getReportedBySet list API
   * MethodName: getReportedBySet
   * return http get call
   * EFEINT2-1396 ++
   */
  getReportedBySet(Plant: string): Observable<TReportedBySet> {
    return this.http
      .get<SAPResponse<TReportedBySet>>(ServiceUrlConstants.getReportedByList.replace('#plant', Plant))
      .pipe(map((response: SAPResponse<TReportedBySet>) => response.d));
  }

  /**
   * Terminal getpartCodeSet list API
   * MethodName: getpartCodeSet
   * return http get call
   * EFEINT2-1396 ++
   */
  getpartCodeSet(category: string): Observable<TPartCodeSet> {
    return this.http
      .get<SAPResponse<TPartCodeSet>>(
        ServiceUrlConstants.getpartCodeList.replace('#category', category)
      )
      .pipe(map((response: SAPResponse<TPartCodeSet>) => response.d));
  }

  /**
   * Terminal CSRFTokenWorkOder list API
   * MethodName: getCSRFTokenWorkOder
   * return http get call
   * EFEINT2-1396 ++
   */
  getCSRFTokenWorkOrder(): Observable<string> {
    return this.http
      .get(ServiceUrlConstants.getWorkOrderCSRFToken, {
        headers: new HttpHeaders({
          'Content-Type': 'application/xml',
          'X-Csrf-Token': 'fetch',
        }),
        responseType: 'text',
        observe: 'response',
      })
      .pipe(
        map((response) => {
          const csrfToken = response.headers.get('X-Csrf-Token');
          return csrfToken || '';
        })
      );
  }

  getCsrfToken() {
    return this.http
      .get(ServiceUrlConstants.getCSRFToken, {
        headers: new HttpHeaders({
          'Content-Type': 'application/xml',
          'X-Csrf-Token': 'fetch',
        }),
        responseType: 'text',
        observe: 'response',
      })
      .pipe(
        map((response) => {
          const csrfToken = response.headers.get('X-Csrf-Token');
          return csrfToken || '';
        })
      );
  }

  /**
   * Terminal CSRFTokenNotification list API
   * MethodName: getCSRFTokenNotification
   * return http get call
   * EFEINT2-1396 ++
   */
  getCSRFTokenNotification(): Observable<string> {
    return this.http
      .get(ServiceUrlConstants.getNotificationCSRFToken, {
        headers: new HttpHeaders({
          'Content-Type': 'application/xml',
          'X-Csrf-Token': 'fetch',
        }),
        responseType: 'text',
        observe: 'response',
      })
      .pipe(
        map((response) => {
          const csrfToken = response.headers.get('X-Csrf-Token');
          return csrfToken || '';
        })
      );
  }

  /**
   * Terminal create notificationlist API
   * MethodName: createNotification
   * return http get call
   * EFEINT2-1396 ++
   */
  createNotification(
    request: Notification
  ): Observable<SAPResponse<Notification>> {
    const url = ServiceUrlConstants.createNotification;
    return this.getCSRFTokenNotification().pipe(
      switchMap((csrfToken: string) => {
        if (!csrfToken) {
          throw new Error('CSRF token not received');
        }
        return this.http.post<SAPResponse<Notification>>(url, request, {
          headers: {
            'X-Csrf-Token': csrfToken,
          },
        });
      })
    );
  }

  /**
   * Terminal Notification Summary API
   * MethodName: getTerminalCraneOverrideCount
   * parameters:{plantName, startDate, endDate},
   * return http get call
   * EFEINT2-1396 ++
   */
  getNotificationSummary(
    notificationNumber: string
  ): Observable<TNotificationHeaderSet> {
    return this.http
      .get<SAPResponse<TNotificationHeaderSet>>(
        ServiceUrlConstants.notificationSummary.replace(
          '#notificationNumber',
          notificationNumber
        )
      )
      .pipe(map((response: SAPResponse<TNotificationHeaderSet>) => response.d));
  }

  // workOrderSummary
  /**
   * Terminal Notification Summary API
   * MethodName: getTerminalCraneOverrideCount
   * parameters:{plantName, startDate, endDate},
   * return http get call
   * EFEINT2-1396 ++
   */
  getWorkOrderSummary(workOrderNumber: string): Observable<TWorkOrdSummarySet> {
    return this.http
      .get<SAPResponse<TWorkOrdSummarySet>>(
        ServiceUrlConstants.workOrderSummary.replace(
          '#workOrderNumber',
          workOrderNumber
        )
      )
      .pipe(map((response: SAPResponse<TWorkOrdSummarySet>) => response.d));
  }

  /**
   * Dialog box in Notification Summary page
   * return http post call
   * Crated By: YXJ1R (Pallabi)
   */

  removeNotification(notifNo: string, remReason: string): Observable<any> {
    const url = `${ServiceUrlConstants.removeNotificationList}?NotifNo='${notifNo}'&RemReason='${remReason}'`;
    return this.getCSRFTokenNotification().pipe(
      switchMap((csrfToken: string) => {
        if (!csrfToken) {
          throw new Error('CSRF token not received');
        }
        return this.http.post<SAPResponse<any>>(url, null, {
          headers: {
            'X-Csrf-Token': csrfToken,
          },
        });
      })
    );
  }

  /** Convert Notification to Work Order */
  convertNotifToWo(
    maintPlant: string,
    notifNo: string,
    maintActyType: string
  ): Observable<any> {
    const url = `${ServiceUrlConstants.convertNotificationToWO}?MaintPlant='${maintPlant}'&NotifNo='${notifNo}'&Maintactytype='${maintActyType}'`;
    return this.getCSRFTokenNotification().pipe(
      switchMap((csrfToken: string) => {
        if (!csrfToken) {
          throw new Error('CSRF token not received');
        }
        return this.http.post<SAPResponse<any>>(url, null, {
          headers: {
            'X-Csrf-Token': csrfToken,
          },
        });
      })
    );
  }

  /**
   * Terminal getMeasurementList list API
   * MethodName: getMeasurementList
   * return http get call
   * EFEINT2-1396 ++
   */
  getMeasurementList(plant: string): Observable<MeasurementsResponse> {
    return this.http
      .get<SAPResponse<MeasurementsResponse>>(
        ServiceUrlConstants.measurementsList.replace('#plant', plant)
      )
      .pipe(map((response: SAPResponse<MeasurementsResponse>) => response.d));
  }

  /**
   * Crated By: YXJ1R (Pallabi)
   * Terminal getORCategory list API
   * MethodName: getORcategoryList
   * return http get call
   * EFEINT2-1472
   */
  getORcategoryList(): Observable<TORCategorySet> {
    return this.http
      .get<SAPResponse<TORCategorySet>>(ServiceUrlConstants.getORCategoryList)
      .pipe(map((response: SAPResponse<TORCategorySet>) => response.d));
  }
  /**
   * Crated By: YXJ1R (Pallabi)
   * Terminal getOrSubCategory list API
   * MethodName: getOrSubcategoryList
   * return http get call
   * EFEINT2-1472
   */
  getORSubcategoryList(categoryCode: string): Observable<TOrSubCategorySet> {
    return this.http
      .get<SAPResponse<TOrSubCategorySet>>(
        ServiceUrlConstants.getOrSubCategoryList.replace(
          '#category',
          categoryCode
        )
      )
      .pipe(map((response: SAPResponse<TOrSubCategorySet>) => response.d));
  }

  //Crated By: YXJ1R (Pallabi) 22-10-2024
  ///Story: EFEINT2-1351
  // get top3 crane override list
  getlastThreeOverrides(SWERK: string, EQUNR: string): Observable<any> {
    return this.http.get<any>(
      ServiceUrlConstants.lastThreeOverrides
        .replace('#plant', SWERK)
        .replace('#equnum', EQUNR)
    );
  }

  /**
   * Terminal create notificationlist API
   * MethodName: createNotification
   * return http get call
   * EFEINT2-1396 ++
   */
  createCraneOverride(
    request: PayLoadCreateCraneOverride
  ): Observable<SAPResponse<PayLoadCreateCraneOverride>> {
    const url = ServiceUrlConstants.createNotification;
    return this.getCSRFTokenNotification().pipe(
      switchMap((csrfToken: string) => {
        if (!csrfToken) {
          throw new Error('CSRF token not received');
        }
        return this.http.post<SAPResponse<PayLoadCreateCraneOverride>>(
          url,
          request,
          {
            headers: {
              'X-Csrf-Token': csrfToken,
            },
          }
        );
      })
    );
  }

  /**
   * Terminal updateMeasurement list API
   * MethodName: updateMeasurement
   * return http get call
   * EFEINT2-1396 ++
   */

  updateMeasurement(
    request: MeasurementEquipment
  ): Observable<SAPResponse<MeasurementEquipment>> {
    const url = ServiceUrlConstants.measurementsUpdate;
    return this.getCSRFTokenWorkOrder().pipe(
      switchMap((csrfToken: string) => {
        if (!csrfToken) {
          throw new Error('CSRF token not received');
        }
        return this.http.post<SAPResponse<MeasurementEquipment>>(url, request, {
          headers: {
            'X-Csrf-Token': csrfToken,
          },
        });
      })
    );
  }

  /**
   * Terminal updateMeasurement list API
   * MethodName: updateMeasurement
   * return http get call
   * EFEINT2-1396 ++
   */

  completeWo(orderId: string): Observable<SAPResponse<CompleteWOResponse>> {
    const url = ServiceUrlConstants.completeWorkOrder.replace(
      '#orderId',
      orderId
    );
    return this.getCSRFTokenWorkOrder().pipe(
      switchMap((csrfToken: string) => {
        if (!csrfToken) {
          throw new Error('CSRF token not received');
        }
        return this.http.post<SAPResponse<CompleteWOResponse>>(url, orderId, {
          headers: {
            'X-Csrf-Token': csrfToken,
          },
        });
      })
    );
  }

  /**
     * Submit WO
     * MethodName: submitWo
     * return http get call
     * EFEINT2-1396 ++
     */

  submitWo(orderId: string): Observable<SAPResponse<CompleteWOResponse>> {
    const url = ServiceUrlConstants.submitWorkOrder.replace(
      '#orderId',
      orderId
    );
    return this.getCSRFTokenWorkOrder().pipe(
      switchMap((csrfToken: string) => {
        if (!csrfToken) {
          throw new Error('CSRF token not received');
        }
        return this.http.post<SAPResponse<CompleteWOResponse>>(url, orderId, {
          headers: {
            'X-Csrf-Token': csrfToken,
          },
        });
      })
    );
  }
  /**
   * Terminal updateMeasurement list API
   * MethodName: updateMeasurement
   * return http get call
   * EFEINT2-1396 ++
   */

  equipmentStatusList(
    plantId: string
  ): Observable<SAPResponse<TEqpAvlStatusSet>> {
    return this.http.get<SAPResponse<TEqpAvlStatusSet>>(
      ServiceUrlConstants.equipmentStatusList.replace('#plantId', plantId)
    );
  }

  getEquipmentStatusData(plantId: string): Observable<TEqpStatusTxtSet> {
    return this.http.get<TEqpStatusTxtSet>(
      ServiceUrlConstants.equipmentStatusDataList.replace('#plantId', plantId)
    );
  }

  getEquipmentSubStatusData(
    plantId: string
  ): Observable<SAPResponse<EquipmentSubStatusDataArray>> {
    return this.http.get<SAPResponse<EquipmentSubStatusDataArray>>(
      ServiceUrlConstants.equipmentSubStatusData.replace('#plantId', plantId)
    );
  }

  getEquipmentStatusMoreData(
    data: requestEqpLongTxtSet
  ): Observable<TEqpLongTxtSet> {
    return this.http.get<SAPResponse<EqpLongTxtSet>>(
      ServiceUrlConstants.equipmentStatusMoreData
        .replace('#plantId', data.WERKS)
        .replace('#equnr', data.EQUNR)
    );
  }

  updateEquipmentStatus(request: any): Observable<SAPResponse<any>> {
    const url = ServiceUrlConstants.equipmentStatusUpdate;
    return this.getCSRFTokenWorkOrder().pipe(
      switchMap((csrfToken: string) => {
        if (!csrfToken) {
          throw new Error('CSRF token not received');
        }
        return this.http.post<SAPResponse<any>>(url, request, {
          headers: {
            'X-Csrf-Token': csrfToken,
          },
        });
      })
    );
  }

  EquipmentStatusBackDate(
    request: backDateEquipmentStatus
  ): Observable<SAPResponse<backDateEquipmentStatus>> {
    const url = ServiceUrlConstants.equipmentStatusBackdate;
    return this.getCSRFTokenWorkOrder().pipe(
      switchMap((csrfToken: string) => {
        if (!csrfToken) {
          throw new Error('CSRF token not received');
        }
        return this.http.post<SAPResponse<backDateEquipmentStatus>>(
          url,
          request,
          {
            headers: {
              'X-Csrf-Token': csrfToken,
            },
          }
        );
      })
    );
  }

  equipmentStatusListData(): Observable<SAPResponse<any>> {
    return this.http.get<any>(ServiceUrlConstants.equipmentStatusListData);
  }

  /**
   * Terminal create notificationlist API
   * MethodName: createNotification
   * return http get call
   * EFEINT2-1396 ++
   */
  createWorkOrder(request: WorkOrder): Observable<SAPResponse<WorkOrder>> {
    const url = ServiceUrlConstants.createWorkOrder;
    return this.getCSRFTokenWorkOrder().pipe(
      switchMap((csrfToken: string) => {
        if (!csrfToken) {
          throw new Error('CSRF token not received');
        }
        return this.http.post<SAPResponse<WorkOrder>>(url, request, {
          headers: {
            'X-Csrf-Token': csrfToken,
          },
        });
      })
    );
  }


  uploadAttachments(request: documentObj): Observable<SAPResponse<documentObj>> {
    const url = ServiceUrlConstants.uploadAttachment;
    return this.getCSRFTokenWorkOrder().pipe(
      switchMap((csrfToken: string) => {
        if (!csrfToken) {
          throw new Error('CSRF token not received');
        }
        return this.http.post<SAPResponse<documentObj>>(url, request, {
          headers: {
            'X-Csrf-Token': csrfToken,
          },
        });
      })
    );
  }

  showImage(request: ShowImageData) {
    const url = ServiceUrlConstants.viewImage
      .replace('#docKey', encodeURIComponent(request.DocKey))
      .replace('#FileName', encodeURIComponent(request.FileName));

    return this.http.get(url, {
      headers: new HttpHeaders({
        Accept: 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8',
        'Content-Type': 'image/jpeg',
      }),
      responseType: 'blob',
    });
  }

  removeImage(request: RemoveImageData) {
    const url = ServiceUrlConstants.removeImage
      .replace('#docKey', encodeURIComponent(request.body.DocKey))
      .replace('#FileName', encodeURIComponent(request.body.FileName));

    return this.http.delete(url, {
      headers: new HttpHeaders({
        'X-CSRF-Token': request.headers.csrfToken,  // CSRF token for delete request
      }),
      observe: 'response' as 'response',  // Observe full response
      withCredentials: true,  // Include credentials
    });
  }

}

