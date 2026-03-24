import { Injectable } from '@angular/core';
import { NativeDateAdapter } from '@angular/material/core';
import { DateTimeService } from '../../services/date-time.service';

/** Adapts the native JS Date for use with cdk-based components that work with dates. */
@Injectable()
export class CustomDateAdapter extends NativeDateAdapter {

  constructor(private dateTimeService: DateTimeService) {
    super('en-US');
  }

  override format(date: Date, displayFormat: any): any {
    if (displayFormat.month === "short") {
      return this.dateTimeService.toShortMonthYearFormat(date);
    }
    return this.dateTimeService.toNSDateFormat(date);
  }

  override parse(value: any): Date | null {
    if (!value) {
      return null;
    }
    return this.dateTimeService.toJsDate(value);
  }

  override deserialize(value: any): Date | null {
    if (typeof value === 'string') {
      return this.parse(value);
    } 
    return super.deserialize(value); // Call the parent method
  }

  // // Override the format method to customize date format
  // override format(date: Date, displayFormat: Object): string {
  //   // Always format the date as MM/DD/YYYY
  //   const day = this._to2digit(date.getDate());
  //   const month = this._to2digit(date.getMonth() + 1); // Months are 0-indexed
  //   const year = date.getFullYear();
  //   return `${month}/${day}/${year}`;
  // }

  // // Helper method to add leading zeros
  // private _to2digit(n: number): string {
  //   return ('00' + n).slice(-2);
  // }

}
