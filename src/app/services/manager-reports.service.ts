import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ServiceUrlConstants } from '../configs/services.urls.constants';
import { SAPResponse } from '../shared/models/types';
import { Observable } from 'rxjs';
import { TEqpLongTxtSetResponse } from '../shared/models/downtimereport.interface';
import { TerminalRepSetResponse } from '../shared/models/terminalreport.interface';

@Injectable({
  providedIn: 'root',
})
export class ManagerDashboardReportService {
  constructor(public http: HttpClient) {}

  //Downtime-report
  getDowntimereportData(
    reptype: string,
    flift: string
  ): Observable<SAPResponse<TEqpLongTxtSetResponse>> {
    return this.http.get<SAPResponse<TEqpLongTxtSetResponse>>(
      ServiceUrlConstants.downtimeReportList
        .replace('#REPTYPE', reptype)
        .replace('#FLIFT', flift)
    );
  }
  /**
   * Manager Report Dashboard WorkOrder List count API
   * MethodName: getManagerReportTerminalWorkOrderCount
   * parameters:{startDate and EndDate},
   * return http get call
   */
  getManagerReportTerminalWorkOrderCount(
    plantName: string,
    startDate?: string,
    endDate?: string,
    RepType?: string,
    hideSpinner: boolean = false
  ): Observable<any> {
    const headers = new HttpHeaders({
      'X-Hide-Spinner': hideSpinner ? 'true' : 'false',
    });
    let url = ServiceUrlConstants.WorkorderListCount.replace(
      '#plant',
      plantName
    );

    // Construct filter query
    let filterQuery = '';

    if (startDate && endDate) {
      filterQuery += ` and FromDate eq '${startDate}' and ToDate eq '${endDate}'`;
    }
    if (RepType) {
      filterQuery += ` and RepType eq '${RepType}'`;
    }

    // Insert the filters before &$format=json
    if (filterQuery && url.includes('&$format=json')) {
      url = url.replace('&$format=json', `${filterQuery}&$format=json`);
    } else {
      url += filterQuery;
    }

    return this.http.get<any>(url, { headers });
  }

   /**
   * Manager Report Dashboard craneoverride List count API
   * MethodName: getCraneOverrideCount
   */
  getCraneOverrideCount(
    plantName: string,
    startDate: string,
    endDate: string,
    hideSpinner: boolean = false
  ): Observable<any> {
    const headers = new HttpHeaders({
      'X-Hide-Spinner': hideSpinner ? 'true' : 'false',
    });

    const url = ServiceUrlConstants.craneOverrideCount
      .replace('#plant', plantName)
      .replace('#startDate', startDate)
      .replace('#endDate', endDate);

    return this.http.get<any>(url, { headers });
  }

  // Terminal Dashborad Report List
  getTerminalReportData(
    isForklift: string
  ): Observable<SAPResponse<TerminalRepSetResponse>> {
    return this.http.get<SAPResponse<TerminalRepSetResponse>>(
      ServiceUrlConstants.terminalReportList.replace('#FLIFT', isForklift)
    );
  }
}
