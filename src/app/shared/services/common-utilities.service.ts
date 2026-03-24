import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { format, fromUnixTime } from 'date-fns';
import { DATE_FORMATS } from '../enums/common.enums';
import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { isBefore } from 'date-fns';
import { ICellRendererParams } from '@ag-grid-community/core';
import moment from 'moment';

@Injectable({
  providedIn: 'root',
})
export class CommonUtilitiesService {
  constructor() { }

  //Subject to to send plants Info
  public plantSubject = new BehaviorSubject<any>('');
  public plantSubject$ = this.plantSubject.asObservable();

  //Subject to send tab info on dasboard
  public dashboardTabSubject = new BehaviorSubject<any>('');
  public dashboardTabSubject$ = this.dashboardTabSubject.asObservable();


  //Subject to send userInfo
  public userInfoSubject = new BehaviorSubject<any>('');
  public userInfoSubject$ = this.userInfoSubject.asObservable();

  //subject to send files info
  public filesSubject = new BehaviorSubject<File[]>([]); // Initialize with an empty array
  public files$ = this.filesSubject.asObservable();  // Observable to subscribe to in other components

  setUserInfo(value: any) {
    sessionStorage.setItem('userInfo', JSON.stringify(value));
  }

  getUserInfo() {
    const userInfo: any = sessionStorage.getItem('userInfo');
    return JSON.parse(userInfo);
  }

  getFormattedDate(datetimeString: string): string | undefined {
    if (datetimeString) {
      const timestamp = parseInt(datetimeString.replace('/Date(', '').replace(')/', ''));
      const date = new Date(timestamp);
      return format(date, DATE_FORMATS.DATE_HOURS);
    }
    return undefined; // Return undefined if datetimeString is falsy
  }


  convertDate(isDate: string) {
    if (!isDate) return undefined;
    const date = new Date(isDate);
    return '/Date(' + date.valueOf() + ')/';
  }

  convertDateToCalenderFormate(dateString: string): Date {
    const timestamp = parseInt(
      dateString.replace('/Date(', '').replace(')/', ''),
      10
    );
    return new Date(timestamp);
  }

  iconBasedOnPriority(params: ICellRendererParams): string {
    const PMOrdStatus = params.data?.PMOrdStatus;
    let iconHtml = '';
    if (PMOrdStatus) {
      switch (PMOrdStatus) {
        case 'D': iconHtml = `<i class="fa fa-wrench" style="color: red; font-size: 24px;"></i>`;
          break;
        case 'I': iconHtml = `<i class="fa fa-wrench" style="color: success; font-size: 24px;"></i>`;
          break;
        case 'N': iconHtml = `<i class="fa fa-wrench" style="color: darkred; font-size: 24px;"></i>`;
          break;
      }
    }
    this.plantSubject$.subscribe((result) => {
      if (result && result.plantInfo) {
        if (result.plantInfo?.IMflag !== 'I' && params.data?.ActivityType === '027' && params.data?.DueDays >= 45) {
          iconHtml = `<i class="fa fa-exclamation-triangle" style="color: red; font-size: 24px;"></i>`;
        }
      }
    })
    return `<div class="icon-cell">${iconHtml}</div>`;
  }

  dateComparator(startDate: any, endDate: any) {

    if (!startDate || !endDate) {
      return 0;
    }

    const d1 = moment(startDate).toDate();
    const d2 = moment(endDate).toDate();

    if (d2 > d1) {
      return 1;
    }

    if (d2 < d1) {
      return -1;
    }

    // equal
    return 0;
  }


  //For Grid date field sorting
  static sortingDateComparator(date1: any, date2: any) {

    if (!date1 && !date2) {
      return 0;
    }
    if (!date1) {
      return -1;
    }
    if (!date2) {
      return 1;
    }

    const d1 = new Date(date1);
    const d2 = new Date(date2);

    if (d1 > d2) {
      return 1;
    }

    if (d1 < d2) {
      return -1;
    }

    // equal
    return 0;
  }

  static dateTimeComparator(date1: any, date2: any) {
    const momentDate1 = moment(date1, 'MM/DD/YYYY HH:mm', true);
    const momentDate2 = moment(date2, 'MM/DD/YYYY HH:mm', true);
  
    const date1Number = momentDate1.isValid() ? momentDate1.toDate() : null;
    const date2Number = momentDate2.isValid() ? momentDate2.toDate() : null;
  
    if (date1Number == null && date2Number == null) return 0;
    if (date1Number == null) return -1;
    if (date2Number == null) return 1;
  
    return date1Number.getTime() - date2Number.getTime();
  }


}
