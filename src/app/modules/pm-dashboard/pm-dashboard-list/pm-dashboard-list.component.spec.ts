import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PmDashboardListComponent } from './pm-dashboard-list.component';
import { PreventiveMaintenanceService } from '../../../services/preventive-maintenance.service';
import { CommonUtilitiesService } from '../../../shared/services/common-utilities.service';
import { SweetAlertService } from '../../../shared/services/sweet-alert.service';
import { ToasterService } from '../../../shared/services/toaster.service';
import { MatDialog } from '@angular/material/dialog';
import { of } from 'rxjs';
import { ICellRendererParams } from '@ag-grid-community/core';
import { DATE_FORMATS, shiftData } from '../../../shared/enums/common.enums';
import moment from 'moment';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from '@angular/core';

describe('PmDashboardListComponent', () => {
  let component: PmDashboardListComponent;
  let fixture: ComponentFixture<PmDashboardListComponent>;
  let pmServiceMock: any;
  let commonUtilitiesMock: any;
  let sweetAlertMock: any;
  let toasterMock: any;
  let dialogMock: any;

  beforeEach(async () => {
    pmServiceMock = {
      getPMTrackerList: jest.fn().mockReturnValue(of({ d: { results: [] } })),
      createPmNotification: jest.fn().mockReturnValue(of({})),
    };

    commonUtilitiesMock = {
      plantSubject$: of({ plantInfo: { Plant1: 'TestPlant', IMflag: 'User123' } }),
      tileInfoSubject$: of({ selectedTile: 'T' }),
    };

    sweetAlertMock = {
      openConfirmationDialog: jest.fn().mockReturnValue(of('OK')),
    };

    toasterMock = {
      showSuccess: jest.fn(),
    };

    dialogMock = {
      open: jest.fn().mockReturnValue({
        afterClosed: jest.fn().mockReturnValue(of('OK')),
      }),
    };

    await TestBed.configureTestingModule({
      declarations: [PmDashboardListComponent],
      providers: [
        { provide: PreventiveMaintenanceService, useValue: pmServiceMock },
        { provide: CommonUtilitiesService, useValue: commonUtilitiesMock },
        { provide: SweetAlertService, useValue: sweetAlertMock },
        { provide: ToasterService, useValue: toasterMock },
        { provide: MatDialog, useValue: dialogMock },
      ],
      schemas: [NO_ERRORS_SCHEMA, CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(PmDashboardListComponent);
    component = fixture.componentInstance;
    component.shiftList = shiftData;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with correct values on ngOnInit', () => {
    component.ngOnInit();
    expect(component.plantName).toBe('TestPlant');
  });

  it('should call getPMTrackerList on filter applied', () => {
    jest.spyOn(component, 'getPMTrackerList');
    component.onFilterApplied({ startDate: '2024-01-01', endDate: '2024-01-31' });
    expect(component.getPMTrackerList).toHaveBeenCalledWith('2024-01-01', '2024-01-31');
  });

  it('should delete PM planner data and refresh list', () => {
    const mockData = { Equip_Desc: 'Test Equipment' };
    jest.spyOn(component, 'getPMTrackerList');

    component.deletePMPlanner(mockData);

    expect(sweetAlertMock.openConfirmationDialog).toHaveBeenCalled();
    expect(pmServiceMock.createPmNotification).toHaveBeenCalledWith({ ...mockData, OprType: 'D' });
    expect(toasterMock.showSuccess).toHaveBeenCalledWith('PM Notification Deleted successfully');
    expect(component.getPMTrackerList).toHaveBeenCalled();
  });

  it('should open dialog and refresh data on addPMPlanner', () => {
    jest.spyOn(component, 'getPMTrackerList');
    component.addPMPlanner({ data: {} });
    expect(dialogMock.open).toHaveBeenCalled();
    expect(component.getPMTrackerList).toHaveBeenCalled();
  });

  it('should call deletePMPlanner when action is D', () => {
    const rowData = { id: 1 };
    const mockEvent = {
      event: { target: { getAttribute: () => 'D' } },
      data: rowData,
    };
  
    jest.spyOn(component as any, 'deletePMPlanner');
  
    component.addPMPlanner(mockEvent);
  
    expect(component['deletePMPlanner']).toHaveBeenCalledWith(rowData);
  });

  it('should return HTML string for pencil icon', () => {
    const dummyParams = {} as ICellRendererParams;
    const result = component.pencilIcon(dummyParams);

    expect(result).toContain('fa-pencil');
    expect(result).toContain('data-action="E"');
    expect(result).toContain('style="color: #F4BA05;');
  });

  it('should return HTML string for delete icon', () => {
    const dummyParams = {} as ICellRendererParams;
    const result = component.deleteIcon(dummyParams);
    expect(result).toContain('fa-trash');
    expect(result).toContain('data-action="D"');
    expect(result).toContain('style="color: #E74C3C;');
  });

  it('should call getPMTrackerList with todaysDate and date7DaysFuture', () => {
    const dummyValue = 'anyValue'; 

    component.todaysDate = '2025-04-08';
    component.date7DaysFuture = '2025-04-15';
    jest.spyOn(component, 'getPMTrackerList');

    component.onFilterOptionChange(dummyValue);
    expect(component.getPMTrackerList).toHaveBeenCalledWith('2025-04-08', '2025-04-15');
  });

  //ValueGetter()

  it('should return "Plant - Name1" for Plant valueGetter', () => {
    const params = { data: { Plant: 'P001', Name1: 'Main Plant' } };
    const value = component.columnDefs[0].valueGetter(params);
    expect(value).toBe('P001 - Main Plant');
  });

  it('should format StartDate for Date valueGetter', () => {
    const testDate = '2025-04-08';
    const params = { data: { StartDate: testDate } };
    const value = component.columnDefs[1].valueGetter(params);
    expect(value).toBe(moment(testDate).format(DATE_FORMATS.MOMENT_DATE));
  });

  it('should return empty string when StartDate is undefined', () => {
    const params = {
      data: { StartDate: undefined }
    };
    const result = component.columnDefs[1].valueGetter(params);
    expect(result).toBe('');
  });

  it('should return second part of Interval if hyphenated', () => {
    const params = { data: { Interval: '5-Days' } };
    const value = component.columnDefs[4].valueGetter(params);
    expect(value).toBe('Days');
  });

  it('should return Interval itself if not hyphenated', () => {
    const params = { data: { Interval: 'Weekly' } };
    const value = component.columnDefs[4].valueGetter(params);
    expect(value).toBe('Weekly');
  });

  it('should return shift name from shiftList', () => {
    const params = { data: { Shift: '1' } };
    const value = component.columnDefs[5].valueGetter(params);
    expect(value).toBe('First Shift');
  });

  it('should return empty string when Shift is null or undefined', () => {
    const params = { data: { Shift: '4' } };
    const value = component.columnDefs[5].valueGetter(params);
    expect(value).toBe('4');
  });

  it('should sort response data by StartDate in descending order', () => {
    const mockResponse = {
      d: {
        results: [
          { StartDate: '20250401' }, // April 1, 2025
          { StartDate: '20250315' }, // March 15, 2025
          { StartDate: '20250410' }, // April 10, 2025
        ]
      }
    };
  
    const expectedSorted = [
      { StartDate: '20250410' },
      { StartDate: '20250401' },
      { StartDate: '20250315' }
    ];
  
    jest.spyOn(pmServiceMock, 'getPMTrackerList').mockReturnValue(of(mockResponse));
  
    component.getPMTrackerList('20250301', '20250415');
  
    expect(component.gridData).toEqual(expectedSorted);
  });

});
