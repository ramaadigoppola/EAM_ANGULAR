import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ServiceUrlConstants } from '../configs/services.urls.constants';
import { map, Observable, switchMap } from 'rxjs';
import { SAPResponse } from '../shared/models/types';
import { ManagerService } from './manager.service';

@Injectable({
  providedIn: 'root',
})
export class WorkOrderService {
  constructor(public http: HttpClient, private managerService: ManagerService) {}

  // workOrderOperations
  /**
   * Work Order Operations API
   * MethodName:
   * parameters:{plantName, startDate, endDate},
   * return http get call
   * EFEINT2-1390 ++
   */
  getWorkOrderOperations(workOrderNumber: string): Observable<any> {
    return this.http.get<any>(ServiceUrlConstants.workOrderOperations.
      replace('#workOrderNumber', workOrderNumber));
  }

  createUpdateWorkOrderOperations(payload: any): Observable<any>{
    const url = ServiceUrlConstants.workOrderOperationsCreateUpdate;
    return this.managerService.getCSRFTokenWorkOrder().pipe(
      switchMap((csrfToken: string) => {
        if (!csrfToken) {
          throw new Error('CSRF token not received');
        }
        return this.http.post<any>(url, payload, {
          headers: {
            'X-Csrf-Token': csrfToken,
          },
        });
      })
    )
  }

  deleteWorkOrderOperation(payload: any): Observable<any> {
    const baseUrl = ServiceUrlConstants.workOrderOperationsCreateUpdate.replace('?', '');
    const query = `(Orderid='${payload.orderId}',Activity='${payload.activityId}')`;
    const url = `${baseUrl}${query}`;
    return this.managerService.getCSRFTokenWorkOrder().pipe(
      switchMap((csrfToken: string) => {
        if (!csrfToken) {
          throw new Error('CSRF token not received');
        }
        return this.http.delete<any>(url, {
          headers: {
            'X-Csrf-Token': csrfToken,
          },
        });
      })
    )
  }

}
