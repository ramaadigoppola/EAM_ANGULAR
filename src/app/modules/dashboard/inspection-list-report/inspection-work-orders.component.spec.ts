import { ComponentFixture, TestBed } from '@angular/core/testing';
import { InspectionWorkOrdersComponent } from './inspection-work-orders.component';
import { ManagerService } from '../../../services/manager.service';
import { CommonUtilitiesService } from '../../../shared/services/common-utilities.service';
import { DatePipe } from '@angular/common';
import { of } from 'rxjs';
import moment from 'moment';
import { DATE_FORMATS } from '../../../shared/enums/common.enums';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from '@angular/core';

describe('InspectionWorkOrdersComponent', () => {
  let component: InspectionWorkOrdersComponent;
  let fixture: ComponentFixture<InspectionWorkOrdersComponent>;
  let mockManagerService: any;
  let mockCommonUtilitiesService: any;

  beforeEach(async () => {
    mockManagerService = {
      getInspectionWorkorders: jest.fn().mockReturnValue(of({ d: { results: [] } })),
    };
    mockCommonUtilitiesService = {
      plantSubject$: of({
        plantInfo: { Plant1: 'Plant1', IMflag: 'UserFlag' },
      }),
    };

    await TestBed.configureTestingModule({
      declarations: [InspectionWorkOrdersComponent],
      providers: [
        { provide: ManagerService, useValue: mockManagerService },
        { provide: CommonUtilitiesService, useValue: mockCommonUtilitiesService },
        DatePipe,
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(InspectionWorkOrdersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with the correct date ranges', () => {
    const today = moment().format(DATE_FORMATS.DATE_SERVER);
    const date7DaysAgo = moment().subtract(7, 'days').format(DATE_FORMATS.DATE_SERVER);
    expect(component.todaysDate).toBe(today);
    expect(component.date7DaysAgo).toBe(date7DaysAgo);
  });

  it('should subscribe to plantSubject$ and set plantId and loginUser', () => {
    expect(component.plantId).toBe('Plant1');
    expect(component.loginUser).toBe('UserFlag');
  });

  it('should call getInspectionWorkorders on initialization', () => {
    const spy = jest.spyOn(component, 'getInspectionWorkorders');
    component.ngOnInit();
    expect(spy).toHaveBeenCalledWith(false, component.date7DaysAgo, component.todaysDate);
  });

  it('should set column definitions on initialization', () => {
    component.setColumnDefs();
    expect(component.columnDefs).toBeDefined();
    expect(component.columnDefs.length).toBeGreaterThan(0);
  });

  it('should call getInspectionWorkorders with correct parameters on filter option change', () => {
    const spy = jest.spyOn(component, 'getInspectionWorkorders');
    component.onFilterOptionChange('2');
    expect(component.complete).toBe(true);
    expect(component.filterOpenComplete).toBe(false);
    expect(spy).toHaveBeenCalledWith(true, component.date7DaysAgo, component.todaysDate);

    component.onFilterOptionChange('1');
    expect(component.complete).toBe(false);
    expect(component.filterOpenComplete).toBe(true);
    expect(spy).toHaveBeenCalledWith(false, component.date7DaysAgo, component.todaysDate);
  });

  it('should filter grid data based on the filter applied', () => {
    const spy = jest.spyOn(component, 'getInspectionWorkorders');
    const mockFilter = {
      startDate: '2023-01-01',
      endDate: '2023-06-30',
    };

    component.onFilterApplied(mockFilter);
    expect(spy).toHaveBeenCalledWith(component.complete, '2023-01-01', '2023-06-30');
  });

  it('should update gridData when getInspectionWorkorders is called', () => {
    const mockResponse = {
      d: { results: [{ Equidescr: 'Machine1', Orderid: '1234' }] },
    };
    mockManagerService.getInspectionWorkorders.mockReturnValue(of(mockResponse));

    component.getInspectionWorkorders(false, '2023-01-01', '2023-06-30');
    expect(component.gridData).toEqual(mockResponse.d.results);
  });

  it('should correctly format "WO Created Date" value', () => {
    const mockParams = {
      data: { CreatDate: '2023-12-25T00:00:00Z' },
    };
    const valueGetter = component.columnDefs.find((col: any) => col.field === 'CreatDate')?.valueGetter;
    const result = valueGetter!(mockParams);
    expect(result).toBe(moment('2023-12-25T00:00:00Z').format(DATE_FORMATS.MOMENT_DATE));
  });

  it('should return "Low" priority for priority value 1', () => {
    const mockParams = {
      data: { Priority: 1 },
    };
    const valueGetter = component.columnDefs.find((col: any) => col.field === 'Priority')?.valueGetter;
    const result = valueGetter!(mockParams);
    expect(result).toBe('Low');
  });

  it('should return "High" priority for priority value 5', () => {
    const mockParams = {
      data: { Priority: 5 },
    };
    const valueGetter = component.columnDefs.find((col: any) => col.field === 'Priority')?.valueGetter;
    const result = valueGetter!(mockParams);
    expect(result).toBe('High');
  });

  it('should return "Note" priority for priority values 0 or 999', () => {
    const mockParamsZero = {
      data: { Priority: 0 },
    };
    const mockParams999 = {
      data: { Priority: 999 },
    };
    const valueGetter = component.columnDefs.find((col: any) => col.field === 'Priority')?.valueGetter;
    expect(valueGetter!(mockParamsZero)).toBe('Note');
    expect(valueGetter!(mockParams999)).toBe('Note');
  });

  it('should return an empty string for invalid priority values', () => {
    const mockParams = {
      data: { Priority: null },
    };
    const valueGetter = component.columnDefs.find((col: any) => col.field === 'Priority')?.valueGetter;
    const result = valueGetter!(mockParams);
    expect(result).toBe('');
  });

  it('should correctly format "Date Completed" value', () => {
    const mockParams = {
      data: { ComplDate: '2024-01-01T00:00:00Z' },
    };
    const valueGetter = component.columnDefs.find((col: any) => col.field === 'ComplDate')?.valueGetter;
    const result = valueGetter!(mockParams);
    expect(result).toBe(moment('2024-01-01T00:00:00Z').format(DATE_FORMATS.MOMENT_DATE));
  });

  it('should return an empty string for "Date Completed" if date is invalid', () => {
    const mockParams = {
      data: { ComplDate: 0 },
    };
    const valueGetter = component.columnDefs.find((col: any) => col.field === 'ComplDate')?.valueGetter;
    const result = valueGetter!(mockParams);
    expect(result).toBe('');
  });

});
