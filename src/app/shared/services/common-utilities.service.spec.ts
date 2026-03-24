import { TestBed } from '@angular/core/testing';
import { CommonUtilitiesService } from './common-utilities.service';
import { format } from 'date-fns/format';
import { BehaviorSubject, of, Subject } from 'rxjs';
import { DATE_FORMATS } from '../enums/common.enums';
import { ICellRendererParams } from '@ag-grid-community/core';

describe('CommonUtilitiesService', () => {
  let service: CommonUtilitiesService;
  let mockPlantSubject$: BehaviorSubject<any>;
  let dashboardTabSubject$: BehaviorSubject<any>;

  beforeEach(() => {
    mockPlantSubject$ = new BehaviorSubject<any>('');
    dashboardTabSubject$ = new BehaviorSubject<any>('');

    TestBed.configureTestingModule({
      providers: [
        CommonUtilitiesService, 
        { provide: 'plantSubject$', useValue: mockPlantSubject$ },
        { provide: 'dashboardTabSubject$', useValue: dashboardTabSubject$ }
      ],
    });
    service = TestBed.inject(CommonUtilitiesService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should set and get user info in sessionStorage', () => {
    const userInfo = { name: 'John', role: 'Admin' };
    service.setUserInfo(userInfo);
    expect(service.getUserInfo()).toEqual(userInfo);
  });

  it('should return undefined when input is falsy', () => {
    expect(service.convertDate('')).toBeUndefined();
    expect(service.convertDate(null as any)).toBeUndefined();
    expect(service.convertDate(undefined as any)).toBeUndefined();
  });

  it('should return .NET date format for valid ISO date strings', () => {
    const date = '2024-12-11T00:00:00Z'; // UTC date string
    const result = service.convertDate(date);
    expect(result).toBe('/Date(1733875200000)/'); // Timestamp for UTC
  });

  it('should convert .NET date format to Date object', () => {
    const dateString = '/Date(1672531200000)/';
    const result = service.convertDateToCalenderFormate(dateString);
    expect(result).toEqual(new Date(1672531200000));
  });

 it('should return appropriate icons based on PMOrdStatus and plant IMflag', () => {
    const paramsD = { data: { PMOrdStatus: 'D', ActivityType: '027', DueDays: 50 } } as any;
    const paramsI = { data: { PMOrdStatus: 'I', ActivityType: '027', DueDays: 50 } } as any;
    const paramsN = { data: { PMOrdStatus: 'N', ActivityType: '027', DueDays: 50 } } as any;

    expect(service.iconBasedOnPriority(paramsD)).toContain('<div class="icon-cell"><i class="fa fa-wrench" style="color: red; font-size: 24px;"></i></div>');
    expect(service.iconBasedOnPriority(paramsI)).toContain('<div class="icon-cell"><i class="fa fa-wrench" style="color: success; font-size: 24px;"></i></div>');
    expect(service.iconBasedOnPriority(paramsN)).toContain('<div class="icon-cell"><i class="fa fa-wrench" style="color: darkred; font-size: 24px;"></i></div>');
  });

  it('should compare dates correctly', () => {
    const date1 = '2024-12-11';
    const date2 = '2024-12-12';
    const date3 = '2024-12-10';
    expect(service.dateComparator(null, null)).toBe(0);
    expect(service.dateComparator(date1, date2)).toBe(1); // date2 > date1
    expect(service.dateComparator(date1, date3)).toBe(-1); // date3 < date1
    expect(service.dateComparator(date1, date1)).toBe(0); // date1 == date1
  });

  it('should have initial BehaviorSubject values', () => {
    expect(service.plantSubject.getValue()).toBe('');
    expect(service.dashboardTabSubject.getValue()).toBe('');
    expect(service.userInfoSubject.getValue()).toBe('');
  });

  it('should return formatted date for valid datetime string', () => {
    const input = '/Date(1672531199000)/'; // Timestamp for Dec 31, 2022
    const expectedDate = format(new Date(1672531199000), DATE_FORMATS.DATE_HOURS);
    const result = service.getFormattedDate(input);
    expect(result).toBe(expectedDate);
  });

  it('should return undefined for empty string', () => {
    expect(service.getFormattedDate('')).toBeUndefined();
  });

  xit('should update icon when plantSubject$ emits matching conditions', (done) => {
    const params: ICellRendererParams = {
      data: { PMOrdStatus: 'M', ActivityType: '027', DueDays: 50 },
    } as any;
  
    mockPlantSubject$.next({ plantInfo: { IMflag: 'X' } });
    const result = service.iconBasedOnPriority(params);
    expect(result).toContain(`fa fa-exclamation-triangle" style="color: red;`);
  });

  it('should not update icon if plantSubject$ conditions do not match', () => {
    const params: ICellRendererParams = {
      data: { PMOrdStatus: 'D', ActivityType: '027', DueDays: 30 }, // DueDays < 45
    } as any;

    mockPlantSubject$.next({ plantInfo: { IMflag: 'X' } });
    const result = service.iconBasedOnPriority(params);
    expect(result).toContain(`fa fa-wrench" style="color: red;`);
  });

  describe('CommonUtilitiesService static date comparators', () => {

    describe('sortingDateComparator', () => {
      it('should return 0 for equal dates', () => {
        const result = CommonUtilitiesService.sortingDateComparator('2024-01-01', '2024-01-01');
        expect(result).toBe(0);
      });
  
      it('should return 1 if date1 > date2', () => {
        const result = CommonUtilitiesService.sortingDateComparator('2024-01-02', '2024-01-01');
        expect(result).toBe(1);
      });
  
      it('should return -1 if date1 < date2', () => {
        const result = CommonUtilitiesService.sortingDateComparator('2024-01-01', '2024-01-02');
        expect(result).toBe(-1);
      });
  
      it('should return -1 if date1 is null and date2 is valid', () => {
        const result = CommonUtilitiesService.sortingDateComparator(null, '2024-01-01');
        expect(result).toBe(-1);
      });
  
      it('should return 1 if date2 is null and date1 is valid', () => {
        const result = CommonUtilitiesService.sortingDateComparator('2024-01-01', null);
        expect(result).toBe(1);
      });
  
      it('should return 0 if both dates are null', () => {
        const result = CommonUtilitiesService.sortingDateComparator(null, null);
        expect(result).toBe(0);
      });
    });
  
    describe('dateTimeComparator', () => {
      it('should return 0 for equal datetime strings', () => {
        const result = CommonUtilitiesService.dateTimeComparator('04/23/2025 14:00', '04/23/2025 14:00');
        expect(result).toBe(0);
      });
  
      it('should return negative if date1 < date2', () => {
        const result = CommonUtilitiesService.dateTimeComparator('04/22/2025 12:00', '04/23/2025 14:00');
        expect(result).toBeLessThan(0);
      });
  
      it('should return positive if date1 > date2', () => {
        const result = CommonUtilitiesService.dateTimeComparator('04/24/2025 16:00', '04/23/2025 14:00');
        expect(result).toBeGreaterThan(0);
      });
  
      it('should return -1 if date1 is null', () => {
        const result = CommonUtilitiesService.dateTimeComparator(null, '04/23/2025 14:00');
        expect(result).toBe(-1);
      });
  
      it('should return 1 if date2 is null', () => {
        const result = CommonUtilitiesService.dateTimeComparator('04/23/2025 14:00', null);
        expect(result).toBe(1);
      });
  
      it('should return 0 if both dates are null', () => {
        const result = CommonUtilitiesService.dateTimeComparator(null, null);
        expect(result).toBe(0);
      });
  
      it('should handle invalid formats gracefully', () => {
        const result = CommonUtilitiesService.dateTimeComparator('invalid', '04/23/2025 14:00');
        expect(result).toBe(-1);
      });
    });
  
  });

});
