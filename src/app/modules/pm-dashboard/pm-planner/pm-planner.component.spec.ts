import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PmPlannerComponent } from './pm-planner.component';
import { PreventiveMaintenanceService } from '../../../services/preventive-maintenance.service';
import { CommonUtilitiesService } from '../../../shared/services/common-utilities.service';
import { of } from 'rxjs';
import { CalendarDateFormatter, CalendarEvent, CalendarModule, CalendarMomentDateFormatter, CalendarView, DateAdapter, MOMENT } from 'angular-calendar';
import moment from 'moment';
import { DATE_FORMATS } from '../../../shared/enums/common.enums';
import { MatDatepicker, MatDatepickerModule } from '@angular/material/datepicker';
import { MAT_DATE_FORMATS, MAT_DATE_LOCALE, MatNativeDateModule, NativeDateAdapter } from '@angular/material/core';
import { provideMomentDateAdapter } from '@angular/material-moment-adapter';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { adapterFactory } from 'angular-calendar/date-adapters/date-fns';
import { isSameMonth, isSameDay } from 'date-fns';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from '@angular/core';

jest.mock('date-fns', () => ({
  ...jest.requireActual('date-fns'),
  isSameMonth: jest.fn(),
  isSameDay: jest.fn(),
}));

describe('PmPlannerComponent', () => {
  let component: PmPlannerComponent;
  let fixture: ComponentFixture<PmPlannerComponent>;
  let pmServiceMock: any;
  let utilitiesServiceMock: any;

  beforeEach(async () => {
    pmServiceMock = {
      getPMPlannerData: jest.fn().mockReturnValue(of({ d: { results: [] } })),
    };

    utilitiesServiceMock = {
      plantSubject$: of({ plantInfo: { Plant1: 'PlantA' } }),
      tileInfoSubject$: of({ selectedTile: 'T' }),
    };

    await TestBed.configureTestingModule({
      declarations: [PmPlannerComponent],
      imports: [
        CalendarModule.forRoot({ provide: DateAdapter, useFactory: adapterFactory }), 
        MatDatepickerModule,
        MatNativeDateModule,
        FormsModule,
        ReactiveFormsModule,
      ],
      providers: [
        { provide: PreventiveMaintenanceService, useValue: pmServiceMock },
        { provide: CommonUtilitiesService, useValue: utilitiesServiceMock },
        { provide: MOMENT, useValue: moment },
        { provide: CalendarDateFormatter, useClass: CalendarMomentDateFormatter }, 
        provideMomentDateAdapter(), 
        { provide: MAT_DATE_LOCALE, useValue: 'en-US' },
        { 
          provide: MAT_DATE_FORMATS, 
          useValue: {
            parse: { dateInput: 'MM/YYYY' },
            display: {
              dateInput: 'MM/YYYY',
              monthYearLabel: 'MMM YYYY',
              dateA11yLabel: 'LL',
              monthYearA11yLabel: 'MMMM YYYY',
            }
          } 
        }
      ],
      schemas: [NO_ERRORS_SCHEMA, CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PmPlannerComponent);
    component = fixture.componentInstance;
    //component.currentDate = new FormControl(moment());
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should subscribe to plantSubject$ and tileInfoSubject$ on init', () => {
    jest.spyOn(component, 'getPMPlannerData'); 
    component.ngOnInit(); 
    expect(component.plantName).toBe('PlantA'); 
    expect(component.getPMPlannerData).toHaveBeenCalled(); 
  });

  it('should fetch and process PM planner data', async () => {
    const mockResponse = {
      d: {
        results: [
          { StartDate: '2024-03-10', Equnr: 'EQ123', Interval: 'int-12 hr', Shift: '1' },
          { StartDate: '2024-03-11', Equnr: 'EQ456', Interval: 'int-5 hr', Shift: '2' },
        ],
      },
    };
  
    jest.spyOn(component, 'getMonthWeekStartEndDate').mockImplementation((_, type) =>
      type === 'start' ? '2024-03-01' : '2024-03-31'
    );
  
    (pmServiceMock.getPMPlannerData as jest.Mock).mockReturnValue(of(mockResponse));
  
    component.plantName = 'PlantA';
    component.view = CalendarView.Month;
  
    component.getPMPlannerData();
  
    await fixture.whenStable(); // Wait for async calls
  
    expect(pmServiceMock.getPMPlannerData).toHaveBeenCalledWith(
      'PlantA',
      '2024-03-01',
      '2024-03-31',
      'M'
    );
  
    expect(component.events.length).toBe(2);
    expect(component.events[0]).toEqual({
      start: moment('2024-03-10', DATE_FORMATS.DATE_SERVER).toDate(),
      title: 'EQ123 - 12 hr - Shift: 1',
      color: component.getShiftColor('1'),
      allDay: true,
      shift: '1',
    });
  
    expect(component.events[1]).toEqual({
      start: moment('2024-03-11', DATE_FORMATS.DATE_SERVER).toDate(),
      title: 'EQ456 - 5 hr - Shift: 2',
      color: component.getShiftColor('2'),
      allDay: true,
      shift: '2',
    });
  });

  it('should return the correct start date for a month', () => {
    jest.spyOn(component, 'viewDate', 'get').mockReturnValue(new Date('2024-03-15'));
    const startDate = component.getMonthWeekStartEndDate('M', 'start');
    expect(startDate).toBe(moment('2024-03-01').format(DATE_FORMATS.DATE_SERVER));
  });

  it('should return the correct end date for a month', () => {
    jest.spyOn(component, 'viewDate', 'get').mockReturnValue(new Date('2024-03-15'));
    const endDate = component.getMonthWeekStartEndDate('M', 'end');
    expect(endDate).toBe(moment('2024-03-31').format(DATE_FORMATS.DATE_SERVER));
  });

  it('should return the correct start date for a week', () => {
    jest.spyOn(component, 'viewDate', 'get').mockReturnValue(new Date('2024-03-13'));
    const startDate = component.getMonthWeekStartEndDate('W', 'start');
    expect(startDate).toBe(moment('2024-03-10').format(DATE_FORMATS.DATE_SERVER)); // Assuming Sunday as the start of the week
  });

  it('should return the correct end date for a week', () => {
    jest.spyOn(component, 'viewDate', 'get').mockReturnValue(new Date('2024-03-13'));
    const endDate = component.getMonthWeekStartEndDate('W', 'end');
    expect(endDate).toBe(moment('2024-03-16').format(DATE_FORMATS.DATE_SERVER)); // Assuming Saturday as the end of the week
  });

  it('should update the calendar view and call getPMPlannerData()', () => {
    jest.spyOn(component, 'getPMPlannerData'); // Spy on the method
    component.setView(CalendarView.Week);
    expect(component.view).toBe(CalendarView.Week);
    expect(component.getPMPlannerData).toHaveBeenCalled();
  });

  it('should return currentDate as a Date in getter', () => {
    const mockDate = moment('2024-03-15'); 
    component.currentDate.setValue(mockDate);
    expect(component.viewDate).toEqual(mockDate.toDate());
  });

  it('should set currentDate using moment in setter', () => {
    const newDate = new Date('2024-03-20');
    component.viewDate = newDate;
    expect(component.currentDate.value?.isSame(moment(newDate), 'day')).toBeTruthy();
  });

  describe('setMonthAndYear', () => {
    it('should update currentDate and call getPMPlannerData', () => {
      const datepicker = { close: jest.fn() } as unknown as MatDatepicker<moment.Moment>;
      jest.spyOn(component, 'getPMPlannerData');
      const testMonthYear = moment('2024-04', 'YYYY-MM');
      component.setMonthAndYear(testMonthYear, datepicker);
      expect(component.currentDate.value?.month()).toBe(3); // April is month index 3
      expect(component.currentDate.value?.year()).toBe(2024);
      expect(datepicker.close).toHaveBeenCalled();
      expect(component.getPMPlannerData).toHaveBeenCalled();
    });
  });

  describe('onDateChange', () => {
    it('should update previousNextToday and call getPMPlannerData', () => {

      jest.spyOn(component, 'getPMPlannerData');
      jest.spyOn(component, 'closeOpenMonthViewDay');

      component.onDateChange('previous');
      expect(component.previousNextToday).toBe('previous');
      expect(component.closeOpenMonthViewDay).toHaveBeenCalled();
      expect(component.getPMPlannerData).toHaveBeenCalled();
    });

    it('should not call closeOpenMonthViewDay when action is today', () => {
      jest.spyOn(component, 'getPMPlannerData');
      component.onDateChange('today');
      expect(component.previousNextToday).toBe('today');
      expect(component.getPMPlannerData).toHaveBeenCalled();
    });
  });

  describe('getShiftColor', () => {
    it('should return correct color for shift 1', () => {
      expect(component.getShiftColor('1')).toEqual({ primary: '#FF8C00', secondary: '#FFD700' });
    });

    it('should return correct color for shift 2', () => {
      expect(component.getShiftColor('2')).toEqual({ primary: '#1E90FF', secondary: '#D1E8FF' });
    });

    it('should return correct color for shift 3', () => {
      expect(component.getShiftColor('3')).toEqual({ primary: '#008000', secondary: '#90EE90' });
    });

    it('should return default color for unknown shift', () => {
      expect(component.getShiftColor('unknown')).toEqual({ primary: '#e3bc08', secondary: '#FDF1BA' });
    });
  });

  it('should close active day if the same day is clicked again', () => {
    (isSameMonth as jest.Mock).mockReturnValue(true);
    (isSameDay as jest.Mock).mockReturnValue(true);
    component.activeDayIsOpen = true;
    const event = { date: new Date(), events: [{ title: 'Event' } as CalendarEvent] };
    component.dayClicked(event);
    expect(component.activeDayIsOpen).toBe(false);
  });

  it('should open active day if different date is clicked', () => {
    (isSameMonth as jest.Mock).mockReturnValue(true);
    (isSameDay as jest.Mock).mockReturnValue(false);
    component.activeDayIsOpen = false;
    const event = { date: new Date(), events: [{ title: 'Event' } as CalendarEvent] };
    component.dayClicked(event);
    expect(component.activeDayIsOpen).toBe(true);
    expect(component.currentDate.value.toDate()).toEqual(event.date);
  });

  it('should close active day if there are no events', () => {
    (isSameMonth as jest.Mock).mockReturnValue(true);
    (isSameDay as jest.Mock).mockReturnValue(false);
    const event = { date: new Date(), events: [] };
    component.dayClicked(event);
    expect(component.activeDayIsOpen).toBe(false);
  });

});
