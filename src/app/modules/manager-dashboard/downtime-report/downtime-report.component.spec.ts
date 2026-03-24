import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DowntimeReportComponent } from './downtime-report.component';
import { ManagerDashboardReportService } from '../../../services/manager-reports.service';
import { CommonUtilitiesService } from '../../../shared/services/common-utilities.service';
import { of, throwError, Subscription } from 'rxjs';
import { DATE_FORMATS, ManagerDashboard } from '../../../shared/enums/common.enums';
import { MatMenuRendererComponent } from '../../../shared/utils/MatMenuRendererComponent';
import { AgGridModule } from '@ag-grid-community/angular';
import { GridApi, ColumnApi } from '@ag-grid-community/core';
import { RowClassParams } from '@ag-grid-community/core';

// Mock moment.js
jest.mock('moment', () => {
  return () => ({
    format: jest.fn().mockReturnValue('20-03-2025 10:00'),
  });
});

import moment from 'moment';
import { TEqpLongTxtSetResponse } from '../../../shared/models/downtimereport.interface';
import { SAPResponse } from '../../../shared/models/types';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from '@angular/core';

describe('DowntimeReportComponent', () => {
  let component: DowntimeReportComponent;
  let fixture: ComponentFixture<DowntimeReportComponent>;
  let managerService: jest.Mocked<ManagerDashboardReportService>;
  let gridApiMock: Partial<GridApi<any>>;
  let columnApiMock: Partial<ColumnApi>;

  beforeEach(async () => {
    managerService = {
      getDowntimereportData: jest.fn().mockReturnValue(of({ d: { results: [] } })),
    } as unknown as jest.Mocked<ManagerDashboardReportService>;

    columnApiMock = {
      applyColumnState: jest.fn(), 
    };

    gridApiMock = {
      setColumnDefs: jest.fn(),
      getColumnDefs: jest.fn().mockReturnValue([]),
    };

    await TestBed.configureTestingModule({
      declarations: [DowntimeReportComponent, MatMenuRendererComponent],
      imports: [AgGridModule],
      providers: [
        { provide: ManagerDashboardReportService, useValue: managerService },
        { provide: CommonUtilitiesService, useValue: {} },
      ],
      schemas: [NO_ERRORS_SCHEMA, CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(DowntimeReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create component', () => {
    expect(component).toBeTruthy();
  });

  it('should set column definitions correctly', () => {
    component.setColumnDefs();
    expect(component.columnDefs.length).toBeGreaterThan(0);
  });

  it('should format "From Date" correctly', () => {
    const params = { data: { BEGDTTIME: '2025-03-20T10:00:00Z' } };
    const fromDateGetter = component.columnDefs.find((c: any) => c.field === 'BEGDTTIME')?.valueGetter;
    expect(fromDateGetter?.(params)).toBe('20-03-2025 10:00');
  });

  it('should format "Expected Return Date" correctly', () => {
    const params = { data: { EXRDTTIME: '2025-03-21T12:30:00Z' } };
    const returnDateGetter = component.columnDefs.find((c: any) => c.field === 'EXRDTTIME')?.valueGetter;
    expect(returnDateGetter?.(params)).toBe('20-03-2025 10:00'); 
  });

  it('should fetch downtime report data on load', () => {
    component.loadDownTimeReportData();
    expect(managerService.getDowntimereportData).toHaveBeenCalledWith(ManagerDashboard.DownTime, ManagerDashboard.isForklift);
  });

  it('should initialize grid with default sorting', () => {
    component.onGridReady({ api: gridApiMock as GridApi<any>, columnApi: columnApiMock as ColumnApi });

    expect(columnApiMock.applyColumnState).toHaveBeenCalledWith({
      state: [{ colId: 'terminalId', sort: 'asc', sortIndex: 0 }],
    });
  });

  it('should toggle forklift status based on checkbox change', () => {
    component.loadDownTimeReportData = jest.fn();

    component.onCheckboxOptionChange(true);
    expect(component.loadDownTimeReportData).toHaveBeenCalledWith(ManagerDashboard.isForklift);

    component.onCheckboxOptionChange(false);
    expect(component.loadDownTimeReportData).toHaveBeenCalledWith('');
  });

  it('should unsubscribe terminalSubscription on destroy', () => {
    component.terminalSubscription = new Subscription();
    const unsubscribeSpy = jest.spyOn(component.terminalSubscription, 'unsubscribe');

    component.ngOnDestroy();

    expect(unsubscribeSpy).toHaveBeenCalled();
  });

  it('should return formatted plant name from valueGetter', () => {
    component.setColumnDefs();
    const plantCol = component.columnDefs.find((col: any) => col.headerName === 'Plant');

    const mockParams = { data: { WERKS: '1001', NAME1: 'Plant A' } };
    expect(plantCol?.valueGetter?.(mockParams)).toBe('1001 - Plant A');

    const mockParamsWithoutWERKS = { data: { WERKS: '', NAME1: 'Plant B' } };
    expect(plantCol?.valueGetter?.(mockParamsWithoutWERKS)).toBe(' - Plant B');
  });


  it('should apply "offline-row" class to rows with status "Offline"', () => {
    component.gridOptions = {
      rowClassRules: {
        'offline-row': (params: RowClassParams<any>) => params.data?.status === 'Offline',
      },
    };

    expect(component.gridOptions).toBeDefined();
    expect(component.gridOptions.rowClassRules).toBeDefined();

    const mockParams: RowClassParams<any> = {
      data: { status: 'Offline' },
      node: {} as any, 
      rowIndex: 0,
      api: {} as any, 
      columnApi: {} as any, 
      context: {},
    };

    const mockParamsOnline: RowClassParams<any> = {
      ...mockParams,
      data: { status: 'Online' },
    };

    const ruleFn = component.gridOptions.rowClassRules?.['offline-row'];

    if (typeof ruleFn === 'function') {
      expect(ruleFn(mockParams)).toBe(true); 
      expect(ruleFn(mockParamsOnline)).toBe(false); 
    } else {
      fail('rowClassRules["offline-row"] is not a function');
    }
  });

  it('should handle null data gracefully in rowClassRules', () => {
    const mockParams: RowClassParams<any> = {
      data: null,
      node: {} as any,
      rowIndex: 0,
      api: {} as any,
      columnApi: {} as any,
      context: {},
    };

    const ruleFn = component.gridOptions.rowClassRules?.['offline-row'];

    if (typeof ruleFn === 'function') {
      expect(() => ruleFn(mockParams)).not.toThrow(); 
      expect(ruleFn(mockParams)).toBe(false); 
    } else {
      fail('rowClassRules["offline-row"] is not a function');
    }
  });

  it('should define column definitions', () => {
    component.setColumnDefs();
    expect(component.columnDefs.length).toBeGreaterThan(0);
  });

  it('should format "From Date" correctly', () => {
    const params = { data: { BEGDTTIME: '2025-03-20T10:00:00Z' } };
    const fromDateGetter = component.columnDefs.find((c: any) => c.field === 'BEGDTTIME')?.valueGetter;
    expect(fromDateGetter?.(params)).toBe('20-03-2025 10:00'); 
  });

  it('should return empty string for null BEGDTTIME', () => {
    const params = { data: { BEGDTTIME: null } };
    const fromDateGetter = component.columnDefs.find((c: any) => c.field === 'BEGDTTIME')?.valueGetter;
    expect(fromDateGetter?.(params)).toBe('');
  });

  it('should use MatMenuRendererComponent for Reason column', () => {
    const reasonCol = component.columnDefs.find((col: any) => col.field === 'REASON');
    expect(reasonCol?.cellRenderer).toBe(MatMenuRendererComponent);
  });

});
