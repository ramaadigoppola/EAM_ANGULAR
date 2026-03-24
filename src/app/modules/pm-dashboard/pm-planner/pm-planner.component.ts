import { Component, OnInit } from '@angular/core';
import { CalendarEvent, CalendarView } from 'angular-calendar';
import { isSameDay, isSameMonth } from 'date-fns';
import { PreventiveMaintenanceService } from '../../../services/preventive-maintenance.service';
import { Subscription } from 'rxjs';
import { CommonUtilitiesService } from '../../../shared/services/common-utilities.service';
import moment, { Moment } from 'moment';
import { DATE_FORMATS } from '../../../shared/enums/common.enums';
import { FormControl } from '@angular/forms';
import { MatDatepicker } from '@angular/material/datepicker';
import {provideMomentDateAdapter} from '@angular/material-moment-adapter';

export const MY_FORMATS = {
  parse: {
    dateInput: 'MM/YYYY',
  },
  display: {
    dateInput: 'MM/YYYY',
    monthYearLabel: 'MMM YYYY',
    dateA11yLabel: 'LL',
    monthYearA11yLabel: 'MMMM YYYY',
  },
};

export const actionTypes = {
  isToday : "TODAY",
  isPrevious: "PREVIOUS",
  isNext: "NEXT"
}

@Component({
  selector: 'app-pm-planner',
  templateUrl: './pm-planner.component.html',
  styleUrl: './pm-planner.component.scss',
  providers: [provideMomentDateAdapter(MY_FORMATS)],
})
export class PmPlannerComponent implements OnInit {
  view: CalendarView = CalendarView.Month;

  CalendarView = CalendarView;
  activeDayIsOpen: boolean = false;
  plantName: string = '';
  actionTypes: any = actionTypes;

  plantsSubscription!: Subscription;
  tileSubscription!: Subscription;
  previousNextToday: string = actionTypes.isToday;

  modalData: | {
        action: string;
        event: CalendarEvent;
  } | undefined;

  events: CalendarEvent[] = [];

  //viewDate: Date = new Date();
  currentDate = new FormControl<Moment>(moment(), { nonNullable: true });

  constructor(public pmService: PreventiveMaintenanceService,
    public commonUtilitiesService: CommonUtilitiesService) {

  }

  ngOnInit(): void {
    this.plantsSubscription =
      this.commonUtilitiesService.plantSubject$.subscribe((result: any) => {
        if (result && result.plantInfo) {
          this.plantName = result.plantInfo?.Plant1;
        }
      });
    this.getPMPlannerData();
  }

  getPMPlannerData() {
    const OprType = this.view === CalendarView.Month ? 'M' : 'W';
    const startDate = this.getMonthWeekStartEndDate(OprType, 'start');
    const endDate = this.getMonthWeekStartEndDate(OprType, 'end');

    this.pmService.getPMPlannerData(this.plantName, startDate, endDate, OprType).subscribe((result: any) => {
      if (result.d?.results) {
        const data = result.d.results;
        this.events = data.map((element: any) => { 
        let shiftColor = this.getShiftColor(element.Shift);
        const intervalArray = element.Interval?.split('-');
          return {
            start: moment(element.StartDate, DATE_FORMATS.DATE_SERVER).toDate(),
            title: `${element.Equnr} - ${intervalArray.length > 1 ? intervalArray[1]: intervalArray[0]} - Shift: ${element.Shift}`,
            color: shiftColor,
            allDay: true,
            shift: element.Shift
          };
        }).sort((a: any, b: any) => a.shift - b.shift);
      }
    });
  }

  getMonthWeekStartEndDate(OprType: string, dateType: string) {
    const Calendartype = OprType === 'M' ? 'month' : 'week';

    if (dateType === 'start') {
      return moment(this.viewDate).startOf(Calendartype as moment.unitOfTime.StartOf)
        .format(DATE_FORMATS.DATE_SERVER);
    } else {
      return moment(this.viewDate).endOf(Calendartype as moment.unitOfTime.StartOf)
        .format(DATE_FORMATS.DATE_SERVER);
    }
  }

  setView(view: CalendarView) {
    this.view = view;
    //Get latest data based on view change
    this.getPMPlannerData();
  }

  get viewDate(): Date {
    return this.currentDate.value?.toDate() ?? new Date();
  }

  set viewDate(date: Date) {
    this.currentDate.setValue(moment(date));
  }

  dayClicked({ date, events }: { date: Date; events: CalendarEvent[] }): void {
    const currentViewDate = this.currentDate.value ?? moment();
    if (isSameMonth(date, currentViewDate.toDate())) {
      if ((isSameDay(currentViewDate.toDate(), date) && this.activeDayIsOpen) || events.length === 0) {
        this.activeDayIsOpen = false;
      } else {
        this.activeDayIsOpen = true;
      }
      this.currentDate.setValue(moment(date));
    }
  }

  setMonthAndYear(normalizedMonthAndYear: Moment,
    datepicker: MatDatepicker<Moment>) {

    const ctrlValue = this.currentDate.value ?? moment();
    ctrlValue.month(normalizedMonthAndYear.month());
    ctrlValue.year(normalizedMonthAndYear.year());
    this.currentDate.setValue(ctrlValue);
    datepicker.close();

    //Get latest data based on view change
    this.getPMPlannerData();
  }

  closeOpenMonthViewDay() {
    this.activeDayIsOpen = false;
  }

  onDateChange(action: 'previous' | 'today' | 'next'): void {
    this.previousNextToday = action;
    //this.viewDate = moment(this.viewDate).toDate();

    if (action !== actionTypes.isToday) {
      this.closeOpenMonthViewDay();
    }

    //Get latest data based on view change
    this.getPMPlannerData();
  }

  // Function to determine the shift color
  getShiftColor(shift: string) {
    const shiftColors: any = {
      1: { primary: '#FF8C00', secondary: '#FFD700' },
      2: { primary: '#1E90FF', secondary: '#D1E8FF' },
      3: { primary: '#008000', secondary: '#90EE90' },
      Default: { primary: '#e3bc08', secondary: '#FDF1BA' }, // Default color
    };

    return shiftColors[shift] || shiftColors['Default'];
  }
}
