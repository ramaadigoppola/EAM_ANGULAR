import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OperationsListReportComponent } from './operations-list-report.component';
import { of, Subject } from 'rxjs';
import { ManagerService } from '../../../services/manager.service';
import { CommonUtilitiesService } from '../../../shared/services/common-utilities.service';
import { DatePipe } from '@angular/common';
import moment from 'moment';
import { DATE_FORMATS } from '../../../shared/enums/common.enums';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from '@angular/core';

describe('OperationsListReportComponent', () => {
  let component: OperationsListReportComponent;
  let fixture: ComponentFixture<OperationsListReportComponent>;
  let managerServiceMock: any;
  let commonUtilitiesServiceMock: any;
  let columnDef: any;
  
  beforeEach(async () => {

    managerServiceMock = {
      getTerminalOperationWorkOrderCount: jest.fn().mockReturnValue(of({ d: { results: [] } }))
    };

    commonUtilitiesServiceMock = {
      plantSubject$: new Subject(),
    };

    await TestBed.configureTestingModule({
      declarations: [OperationsListReportComponent],
      providers: [
        { provide: ManagerService, useValue: managerServiceMock },
        { provide: CommonUtilitiesService, useValue: commonUtilitiesServiceMock },
        DatePipe,
      ],
      schemas: [NO_ERRORS_SCHEMA, CUSTOM_ELEMENTS_SCHEMA]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(OperationsListReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize properties correctly on creation', () => {
    expect(component.gridData).toEqual([]);
    expect(component.viewPortHeight).toBeTruthy();
    expect(component.complete).toBe(false);
    expect(component.filteredGridData).toEqual([]);
  });

  it('should set column definitions correctly on initialization', () => {
    component.setColumnDefs();
    expect(component.columnDefs).toBeDefined();
    expect(component.columnDefs.length).toBeGreaterThan(0);
  });

  it('should subscribe to plantSubject$ and update plantName', () => {
    const plantInfo = { Plant1: 'Plant_A' };
    commonUtilitiesServiceMock.plantSubject$.next({ plantInfo });
    fixture.detectChanges();
    expect(component.plantName).toBe('Plant_A');
  });

  it('should call getworkOrderListReport with correct parameters', () => {
    const mockResponse = { d: { results: [] } };
    managerServiceMock.getTerminalOperationWorkOrderCount.mockReturnValue(of(mockResponse));
    component.getworkOrderListReport('2023-01-01', '2023-01-07');
    expect(managerServiceMock.getTerminalOperationWorkOrderCount).toHaveBeenCalledWith(
      component.plantName,
      '2023-01-01',
      '2023-01-07'
    );
    expect(component.gridData).toEqual(mockResponse.d.results);
  });

  it('should filter data when onFilterApplied is called', () => {
    const filter = { startDate: '2023-01-01', endDate: '2023-01-07' };
    jest.spyOn(component, 'getworkOrderListReport');
    component.onFilterApplied(filter);
    expect(component.getworkOrderListReport).toHaveBeenCalledWith(
      filter.startDate,
      filter.endDate
    );
  });

  it('should call getworkOrderListReport with default dates when onFilterOptionChange is triggered', () => {
    jest.spyOn(component, 'getworkOrderListReport');
    component.onFilterOptionChange('last7Days');
    expect(component.getworkOrderListReport).toHaveBeenCalledWith(
      component.date7DaysAgo,
      component.todaysDate
    );
  });

  it('should format the "Creation Date" value correctly using valueGetter', () => {
    const mockData = { CreatDate: '2025-01-01T00:00:00Z' };
    const params = { data: mockData };
    // Set columnDefs
    component.setColumnDefs();
    const creationDateColumn = component.columnDefs.find((col: any) => col.field === 'CreatDate');
    const creationDateValue = creationDateColumn.valueGetter(params);
    const expectedDate = moment(mockData.CreatDate).format(DATE_FORMATS.MOMENT_DATE);
    expect(creationDateValue).toBe(expectedDate);
  });

  it('should handle empty response gracefully and not break sorting', () => {
    const mockResponse = { d: { results: [] } };
    managerServiceMock.getTerminalOperationWorkOrderCount.mockReturnValue(of(mockResponse));
    component.getworkOrderListReport('2025-01-01', '2025-01-02');
    expect(component.gridData).toEqual([]);
  });

  it('should sort data by CreatDate in descending order', () => {
    const mockResponse = {
      d: {
        results: [
          { CreatDate: '2023-01-01T10:00:00' },
          { CreatDate: '2022-12-01T10:00:00' },
          { CreatDate: '2023-02-01T10:00:00' }
        ]
      }
    };
    (managerServiceMock.getTerminalOperationWorkOrderCount as jest.Mock).mockReturnValue(of(mockResponse));
    component.getworkOrderListReport('2023-01-01', '2023-12-31');
    expect(component.gridData).toEqual([
      { CreatDate: '2023-02-01T10:00:00' },
      { CreatDate: '2023-01-01T10:00:00' },
      { CreatDate: '2022-12-01T10:00:00' }
    ]);
  });
   
  it('should return correct value from valueGetter', () => {
    const colDef = component.columnDefs.find((col:any) => col.headerName === 'Plant Name');
    const mockParams = {
      data: {
        Plant: 'PL01',
        Name1: 'Hyderabad Plant',
      },
    };
    const result = colDef.valueGetter(mockParams);
    expect(result).toBe('PL01 - Hyderabad Plant');
  });
  it('should set hide to true when URL does not include "operationlistreport"', () => {
    component.currentUrl = '/manager/otherreport';
    component.ngOnInit?.();

    const colDef = component.columnDefs.find((col:any) => col.headerName === 'Plant Name');
    expect(colDef.hide).toBe(true);
  });
  it('should return empty string if CreatDate is null', () => {
    const colDef = component.columnDefs.find((col:any) => col.headerName === 'Created At');
    const result = colDef.valueGetter({ data: { CreatDate: null } });

    expect(result).toBe('');
  });

  it('should return empty string if CreatDate is undefined', () => {
    const colDef = component.columnDefs.find((col:any) => col.headerName === 'Created At');
    const result = colDef.valueGetter({ data: {} });

    expect(result).toBe('');
  });

  it('should return empty string when ComplDate is missing', () => {
    // Ensure columnDefs is set before using
    component.setColumnDefs(); // Make sure this method sets the columnDefs

    // Find the column definition for ComplDate
    const columnDef = component.columnDefs.find((col: any) => col.field === 'ComplDate');
    expect(columnDef).toBeDefined(); // Add this check to ensure columnDef is valid

    const mockData = {}; // Missing ComplDate
    const params = { data: mockData };

    const result = columnDef?.valueGetter(params); // Use optional chaining

    expect(result).toBe(''); // Expect empty string when ComplDate is missing
  });

  it('should return empty string when ComplDate is null', () => {
    component.setColumnDefs(); // Ensure columnDefs are set
    const columnDef = component.columnDefs.find((col: any) => col.field === 'ComplDate');
    expect(columnDef).toBeDefined(); // Ensure columnDef is found

    const mockData = { ComplDate: null }; // ComplDate is null
    const params = { data: mockData };

    const result = columnDef?.valueGetter(params); // Use optional chaining

    expect(result).toBe(''); // Expect empty string when ComplDate is null
  });

  it('should format a valid CreatDate correctly', () => {
    component.setColumnDefs(); // Ensure columnDefs are set
    const columnDef = component.columnDefs.find((col: any) => col.field === 'CreatDate');
    expect(columnDef).toBeDefined(); // Ensure columnDef is found

    const mockData = { CreatDate: '2025-01-01T00:00:00Z' }; // Valid CreatDate
    const params = { data: mockData };

    const expected = moment(mockData.CreatDate).format(DATE_FORMATS.MOMENT_DATE);
    const result = columnDef?.valueGetter(params); // Use optional chaining

    expect(result).toBe(expected); // Expect formatted CreatDate
  });

  it('should return empty string when CreatDate is missing', () => {
    component.setColumnDefs(); // Ensure columnDefs are set before test
    const columnDef = component.columnDefs.find((col: any) => col.field === 'CreatDate');
    expect(columnDef).toBeDefined(); // Ensure columnDef is defined

    const mockData = {}; // CreatDate is missing
    const params = { data: mockData };

    const result = columnDef?.valueGetter(params); // Use optional chaining to avoid runtime errors

    expect(result).toBe(''); // Expect empty string when CreatDate is missing
  });

  describe('Completion Date column valueGetter', () => {
    it('should format a valid ComplDate correctly', () => {
      component.setColumnDefs(); 
      const columnDef = component.columnDefs.find((col: any) => col.field === 'ComplDate');
      expect(columnDef).toBeDefined();
    
      const mockData = { ComplDate: '20250423143000' }; 
      const params = { data: mockData };
    
      const expected = moment(mockData.ComplDate, 'YYYYMMDDHHmmss').format(DATE_FORMATS.MOMENT_DATE_HOUR_MIN_MIL);
      const result = columnDef?.valueGetter(params);
    
      expect(result).toBe(expected); 
    });
  });

  describe('LastUpd column valueGetter', () => {
    it('should return formatted LastUpd if present', () => {
      const columnDef = component.columnDefs.find((col: any) => col.field === 'LastUpd');
      expect(columnDef).toBeDefined();
      const mockData = { LastUpd: '2025-04-23T10:45:00Z' };
      const params = { data: mockData };
      const expected = moment(mockData.LastUpd).format(DATE_FORMATS.DATE_HOURS_PLACEHOLDER);
      const result = columnDef?.valueGetter(params);
      expect(result).toBe(expected);
    });
  })

});
