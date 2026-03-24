import { Injectable } from '@angular/core';
import { DAYJS_DATE_FORMATS, DAYJS_LOCALIZED_DATE_FORMAT } from '../enums/common.enums';
import dayjs from 'dayjs';

@Injectable({
  providedIn: 'root'
})
export class DateTimeService {

  constructor() { }

  // This method converts the passed in date value to short month year format (ex. Jan 2023).
  toShortMonthYearFormat(date: Date| string) {
    return this.toFormat(date, DAYJS_DATE_FORMATS.DATE_SHORT_MONTH_YEAR);
  }

  // This method converts the passed in date value to a date string
  // according to the current global locale. See the toFormat function for more information.
  toNSDateFormat(date: Date | string): any {
    return this.toFormat(date, DAYJS_DATE_FORMATS.DATE_EN);
  }
 
  // Converts the passed in date to the defined output format.
  // Note - if the passed in value is a string,
  // any timezone characters (utc or offset) will cause the value to be converted to local time
  // of the host system. If parseFormat is not provided, strings should be ISO strings for
  // consistent results. Invalid date inputs will return null.
  private toFormat(date: string | Date,
    outputFormat: DAYJS_LOCALIZED_DATE_FORMAT | DAYJS_DATE_FORMATS) {
    if (!date) {
      return null;
    }
    // Strings should be ISO strings for consistent results
    const dayjsObj = dayjs(date);
    if (dayjsObj.isValid()) {
      return dayjsObj.format(outputFormat);
    }
    return null;
  }

  // This method parses a date string with dayjs and the current locale format
  // and returns a JS Date object. Returns "Invalid Date" if the date
  // is not in the valid format or a valid date.
  toJsDate(date: string): Date {
    const format = DAYJS_DATE_FORMATS.DATE_EN;
    const dayJsObject = dayjs(date, format, true);
    return dayJsObject.toDate();
  }


}
