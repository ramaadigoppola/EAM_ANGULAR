import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PartsReportComponent } from './parts-report.component';
import { of } from 'rxjs';
import { ManagerService } from '../../../services/manager.service';
import { CommonUtilitiesService } from '../../../shared/services/common-utilities.service';
import { DatePipe } from '@angular/common';
import moment from 'moment';
import { DATE_FORMATS } from '../../../shared/enums/common.enums';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from '@angular/core';

describe('PartsReportComponent', () => {
  let component: PartsReportComponent;
  let fixture: ComponentFixture<PartsReportComponent>;

  let managerServiceMock: any;
  let commonUtilitiesServiceMock: any;

  beforeEach(async () => {

    managerServiceMock = {
      getTerminalOperationWorkOrderCount: jest.fn().mockReturnValue(of({ d: { results: [] } })),
    };

    commonUtilitiesServiceMock = {
      plantSubject$: of({ plantInfo: { Plant1: 'Plant1', IMflag: 'M' } }),
    };

    await TestBed.configureTestingModule({
      declarations: [PartsReportComponent],
      providers: [
        { provide: ManagerService, useValue: managerServiceMock },
        { provide: CommonUtilitiesService, useValue: commonUtilitiesServiceMock },
        DatePipe,
      ],
      schemas: [NO_ERRORS_SCHEMA, CUSTOM_ELEMENTS_SCHEMA]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(PartsReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });


  it('should subscribe to plantSubject$ and update plantId and loginUser', () => {
    expect(component.plantId).toBe('Plant1');
    expect(component.loginUser).toBe('M');
  });

  it('should set column definitions correctly', () => {
    component.setColumnDefs();
    expect(component.columnDefs).toBeDefined();
    expect(component.columnDefs.length).toBeGreaterThan(0);
    expect(component.columnDefs[0].headerName).toBe('Terminal');
  });

  it('should call getPartsReport with correct dates on ngOnInit', () => {
    jest.spyOn(component, 'getPartsReport');
    component.ngOnInit();
    expect(component.getPartsReport).toHaveBeenCalledWith(
      component.date7DaysAgo,
      component.todaysDate
    );
  });

  it('should fetch data from getPartsReport', () => {
    const mockResponse = { d: { results: [{ OrderId: 1 }, { OrderId: 2, PartDetails: 'parts;2;803526533;3;342525478902;3' }] } };
    managerServiceMock.getTerminalOperationWorkOrderCount.mockReturnValue(of(mockResponse));

    component.getPartsReport(component.date7DaysAgo, component.todaysDate);

    expect(managerServiceMock.getTerminalOperationWorkOrderCount).toHaveBeenCalledWith(
      component.plantId,
      component.date7DaysAgo,
      component.todaysDate
    );
    expect(component.gridData?.length).toEqual(1);
  });

  it('should filter grid data on filter applied', () => {
    jest.spyOn(component, 'getPartsReport');
    const filter = { startDate: '2023-01-01', endDate: '2023-01-07' };
    component.onFilterApplied(filter);
    expect(component.getPartsReport).toHaveBeenCalledWith(filter.startDate, filter.endDate);
  });

  describe('Equipment column', () => {
    it('should return SuperiorEquip if it has a length greater than 0', () => {
      const mockParams = {
        data: {
          SuperiorEquip: 'Equipment1',
          Equidescr: 'Equipment Description',
        },
      };
      const result = component.columnDefs[1].valueGetter(mockParams);
      expect(result).toBe('Equipment1'); // SuperiorEquip should be returned
    });

    it('should return Equidescr if SuperiorEquip is empty', () => {
      const mockParams = {
        data: {
          SuperiorEquip: '',
          Equidescr: 'Equipment Description',
        },
      };
      const result = component.columnDefs[1].valueGetter(mockParams);
      expect(result).toBe('Equipment Description'); // Equidescr should be returned
    });
  });

  describe('Last Update column', () => {
    xit('should return formatted date if CreatDate exists', () => {
      const mockParams = {
        data: {
          CreatDate: '2025-01-01T12:00:00Z',
        },
      };
      const result = component.columnDefs[4].valueGetter(mockParams);
      expect(result).toBe('01/01/2025 17:01'); 
    });
  
    it('should return an empty string if CreatDate does not exist', () => {
      const mockParams = {
        data: {},
      };
      const result = component.columnDefs[4].valueGetter(mockParams);
      expect(result).toBe(''); 
    });
  });

  //columnDefs()
  it('should return SuperiorEquip if it has a value, otherwise Equidescr', () => {
    const params = {
      data: { SuperiorEquip: 'EQ12345', Equidescr: 'Main Equipment' },
    };
    const column = component.columnDefs.find((col: any) => col.field === 'Equidescr');
    if (column?.valueGetter) {
      const result = column.valueGetter(params);
      expect(result).toBe('EQ12345');
    } 
  });

  it('should return Equidescr if SuperiorEquip is empty', () => {
    const params = {
      data: { SuperiorEquip: '', Equidescr: 'Main Equipment' },
    };
    const column = component.columnDefs.find((col: any) => col.field === 'Equidescr');
    if (column?.valueGetter) {
      const result = column.valueGetter(params);
      expect(result).toBe('Main Equipment');
    } 
  });

  it('should format CreatDate in Last Update column', () => {
    const params = {
      data: { CreatDate: '2025-01-22T14:45:30' },
    };
    const column = component.columnDefs.find((col: any) => col.field === 'LastUpd');
    if (column?.valueGetter) {
      const result = column.valueGetter(params);
      expect(result).toBe(
        moment('2025-01-22T14:45:30').format(DATE_FORMATS.DATE_HOURS_PLACEHOLDER)
      );
    } 
  });

  it('should return an empty string if CreatDate is not provided in Last Update column', () => {
    const params = {
      data: { CreatDate: null },
    };
    const column = component.columnDefs.find((col: any) => col.field === 'LastUpd');
    if (column?.valueGetter) {
      const result = column.valueGetter(params);
      expect(result).toBe('');
    } 
  });

  it('should truncate PartDetails to 20 characters with ellipsis if length exceeds 20', () => {
    const params = {
      data: { PartDetails: 'This is a long part details description' },
    };
    const column = component.columnDefs.find((col: any) => col.field === 'PartDetails');
    if (column?.valueGetter) {
      const result = column.valueGetter(params);
      expect(result).toBe('This is a long part ...');
    } 
  });

  it('should return PartDetails as is if length is less than or equal to 20', () => {
    const params = {
      data: { PartDetails: 'Short description' },
    };
    const column = component.columnDefs.find((col: any) => col.field === 'PartDetails');
    if (column?.valueGetter) {
      const result = column.valueGetter(params);
      expect(result).toBe('Short description');
    } 
  });

  it('should truncate LongDetails to 20 characters with ellipsis if length exceeds 20', () => {
    const params = {
      data: { LongDetails: 'This is a very long details text that needs truncation' },
    };
    const column = component.columnDefs.find((col: any) => col.field === 'LongDetails');
    if (column?.valueGetter) {
      const result = column.valueGetter(params);
      expect(result).toBe('This is a very long ...');
    }
  });

  it('should return LongDetails as is if length is less than or equal to 20', () => {
    const params = {
      data: { LongDetails: 'Brief details' },
    };
    const column = component.columnDefs.find((col: any) => col.field === 'LongDetails');
    if (column?.valueGetter) {
      const result = column.valueGetter(params);
      expect(result).toBe('Brief details');
    } 
  });


  //tooltipValueGetter()
  it('should return PartDetails as tooltipValue for PartDetails column', () => {
    const params = {
      data: { PartDetails: 'This is a detailed part description' },
    };
    const column = component.columnDefs.find((col: any) => col.field === 'PartDetails');
    if (column?.tooltipValueGetter) {
      const result = column.tooltipValueGetter(params);
      expect(result).toBe('This is a detailed part description');
    }
  });

  it('should return an empty string as tooltipValue if PartDetails is undefined', () => {
    const params = {
      data: { PartDetails: undefined },
    };
    const column = component.columnDefs.find((col: any) => col.field === 'PartDetails');
    if (column?.tooltipValueGetter) {
      const result = column.tooltipValueGetter(params);
      expect(result).toBe('');
    }
  });

  it('should return LongDetails as tooltipValue for LongDetails column', () => {
    const params = {
      data: { LongDetails: 'This is a detailed long text description' },
    };
    const column = component.columnDefs.find((col: any) => col.field === 'LongDetails');
    if (column?.tooltipValueGetter) {
      const result = column.tooltipValueGetter(params);
      expect(result).toBe('This is a detailed long text description');
    }
  });

  it('should return an empty string as tooltipValue if LongDetails is undefined', () => {
    const params = {
      data: { LongDetails: undefined },
    };
    const column = component.columnDefs.find((col: any) => col.field === 'LongDetails');
    if (column?.tooltipValueGetter) {
      const result = column.tooltipValueGetter(params);
      expect(result).toBe('');
    }
  });


  //Unit Test Cases for valueGetter Else Conditions
  it('should return empty string when PartDetails is undefined', () => {
    const params = {
      data: { PartDetails: undefined },
    };
    const column = component.columnDefs.find((col: any) => col.field === 'PartDetails');
    if (column?.valueGetter) {
      const result = column.valueGetter(params);
      expect(result).toBe('');
    } 
  });

  it('should return full PartDetails if length is less than or equal to 20', () => {
    const params = {
      data: { PartDetails: 'Short description' },
    };
    const column = component.columnDefs.find((col: any) => col.field === 'PartDetails');
    if (column?.valueGetter) {
      const result = column.valueGetter(params);
      expect(result).toBe('Short description');
    } 
  });

  it('should return truncated PartDetails with "..." if length exceeds 20', () => {
    const params = {
      data: { PartDetails: 'This is a very long description exceeding twenty characters' },
    };
    const column = component.columnDefs.find((col: any) => col.field === 'PartDetails');
    if (column?.valueGetter) {
      const result = column.valueGetter(params);
      expect(result).toBe('This is a very long ...');
    } 
  });

  it('should return empty string when LongDetails is undefined', () => {
    const params = {
      data: { LongDetails: undefined },
    };
    const column = component.columnDefs.find((col: any) => col.field === 'LongDetails');
    if (column?.valueGetter) {
      const result = column.valueGetter(params);
      expect(result).toBe('');
    }
  });

  it('should return full LongDetails if length is less than or equal to 20', () => {
    const params = {
      data: { LongDetails: 'Short long text' },
    };
    const column = component.columnDefs.find((col: any) => col.field === 'LongDetails');
    if (column?.valueGetter) {
      const result = column.valueGetter(params);
      expect(result).toBe('Short long text');
    } 
  });

  it('should return truncated LongDetails with "..." if length exceeds 20', () => {
    const params = {
      data: { LongDetails: 'This is a very long text exceeding twenty characters' },
    };
    const column = component.columnDefs.find((col: any) => col.field === 'LongDetails');
    if (column?.valueGetter) {
      const result = column.valueGetter(params);
      expect(result).toBe('This is a very long ...');
    } 
  });

  it('should assign gridApi and apply default column sort state on onGridReady', () => {
    const mockApi = { someApiMethod: jest.fn() };
    const applyColumnStateMock = jest.fn();

    const mockParams = {
      api: mockApi,
      columnApi: {
        applyColumnState: applyColumnStateMock,
      },
    };

    component.onGridReady(mockParams);

    expect(component.gridApi).toBe(mockApi);

    expect(applyColumnStateMock).toHaveBeenCalledWith({
      state: [
        {
          colId: 'LastUpd',
          sort: 'desc',
          sortIndex: 0,
        },
      ],
    });
  });

  it('should return formatted string for the "Plant Name" column', () => {
    const mockParams = {
      data: {
        Plant: 'P001',
        Name1: 'Main Plant',
      },
    };
    const expectedValue = 'P001 - Main Plant';
  
    component.setColumnDefs();
    const plantNameColumn = component.columnDefs.find(
      (col: any) => col.field === 'Plant'
    );
    const result = plantNameColumn?.valueGetter!(mockParams);
    expect(result).toBe(expectedValue);
  });

});
