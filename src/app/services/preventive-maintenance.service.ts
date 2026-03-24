import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
 import { ServiceUrlConstants } from '../configs/services.urls.constants';
import { SAPResponse } from '../shared/models/types';
import { map, Observable, switchMap } from 'rxjs';
import { PmNotification } from '../shared/models/pmNotification.interface';


@Injectable({
  providedIn: 'root',
})
export class PreventiveMaintenanceService {
  constructor(public http: HttpClient) {}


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
   * PM Dashboard
   * MethodName: getPMTrackerList
   * parameters:{plantName, fromDate, toDate},
   * return http get call
   * EFEINT2-1184 ++
   */
  getPMTrackerList(
    plantName: string,
    startDate: string,
    endDate: string
  ): Observable<any> {
    return this.http.get<any>(
      ServiceUrlConstants.pmTrackerList
        .replace('#plant', plantName)
        .replace('#startDate', startDate)
        .replace('#endDate', endDate)
    );
  }

  getPMPlannerData(
    plantName: string,
    startDate: string,
    endDate: string,
    OprType: string
  ): Observable<any> {
    return this.http.get<any>(
      ServiceUrlConstants.pmPlannerData
        .replace('#plant', plantName)
        .replace('#startDate', startDate)
        .replace('#endDate', endDate)
        .replace('#OprType', OprType)
    );
    //return this.http.get<any>('assets/json/pmPlanner.json');
  }


  createPmNotification(
    request: PmNotification
  ): Observable<SAPResponse<PmNotification>> {
    const url = ServiceUrlConstants.pmCreateNotification;
    return this.getCSRFTokenNotification().pipe(
      switchMap((csrfToken: string) => {
        if (!csrfToken) {
          throw new Error('CSRF token not received');
        }
        return this.http.post<SAPResponse<PmNotification>>(url, request, {
          headers: {
            'X-Csrf-Token': csrfToken,
          },
        });
      })
    );
  }

}
