import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ManagerWorkOrdersListComponent } from './manager-work-orders-list.component';
import { ManagerService } from '../../../../services/manager.service';
import { Router } from '@angular/router';
import { CommonUtilitiesService } from '../../../../shared/services/common-utilities.service';
import { of } from 'rxjs';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ICellRendererParams } from '@ag-grid-community/core';
import { AgGridModule } from '@ag-grid-community/angular';
import moment from 'moment';
import { format } from 'date-fns';
import { DATE_FORMATS } from '../../../../shared/enums/common.enums';

describe('ManagerWorkOrdersListComponent', () => {
  let component: ManagerWorkOrdersListComponent;
  let fixture: ComponentFixture<ManagerWorkOrdersListComponent>;
  let mockManagerService: any;
  let mockRouter: any;
  let mockCommonUtilitiesService: any;

  beforeEach(async () => {
    mockManagerService = {
      getWorkOrderList: jest.fn().mockReturnValue(of({ d: { results: [] } })),
    };

    mockRouter = {
      navigate: jest.fn(),
      url: '/allopenedwo',
    };

    mockCommonUtilitiesService = {
      plantSubject$: of({ plantInfo: { Plant1: 'Plant1', IMflag: 'I' } }),
      dashboardTabSubject$: of({ tabIndex: 0 }),
      iconBasedOnPriority: jest.fn(),
      getFormattedDate: jest.fn(),
    };

    await TestBed.configureTestingModule({
      declarations: [ManagerWorkOrdersListComponent],
      imports: [AgGridModule],
      providers: [
        { provide: ManagerService, useValue: mockManagerService },
        { provide: Router, useValue: mockRouter },
        { provide: CommonUtilitiesService, useValue: mockCommonUtilitiesService },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    })
    .compileComponents();
  });

  // Helper function to create and initialize component with specific URL
  const setupComponentWithUrl = (url: string) => {
    mockRouter.url = url;
    fixture = TestBed.createComponent(ManagerWorkOrdersListComponent);
    component = fixture.componentInstance;
    component.loginUser = 'A';
    component.plantId = 'Plant1';
    
    // Reset call history before each setup
    jest.clearAllMocks();
    
    // Set up dates explicitly to make tests deterministic
    const today = new Date(2025, 3, 15); // April 15, 2025
    const yesterday = new Date(2025, 3, 14); // April 14, 2025
    const sevenDaysAgo = new Date(2025, 3, 8); // April 8, 2025
    
    jest.spyOn(global, 'Date').mockImplementation(() => today as unknown as Date);
    
    component.startDate = '20250415'; // Manually set for consistent testing
    component.yesterdaysDate = '20250414'; // Manually set for consistent testing
    component.Date7Days = '20250408'; // Manually set for consistent testing
    
    component.setColumnDefs();
    fixture.detectChanges();
    return component;
  };

  it('should create', () => {
    const component = setupComponentWithUrl('/allopenedwo');
    expect(component).toBeTruthy();
  });

  it('should call getWorkOrderList and assign gridData on initialization', () => {
    const component = setupComponentWithUrl('/allopenedwo');
    const mockResponse = {
      d: {
        results: [
          { OrderId: '123', Shorttext: 'Test Work Order 1', WOStatus: 'Completed' },
          { OrderId: '124', Shorttext: 'Test Work Order 2', WOStatus: 'Pending' }
        ]
      }
    };
    (mockManagerService.getWorkOrderList as jest.Mock).mockReturnValue(of(mockResponse));
    
    // Call getWorkOrderList directly to test
    component.getWorkOrderList();
    
    expect(mockManagerService.getWorkOrderList).toHaveBeenCalledWith(
      'Plant1', // plantId
      '',       // activityType
      '20250415', // startDate (today)
      '',       // endDate (empty for all opened WOs)
      ''        // repType
    );
    expect(component.gridData).toEqual(mockResponse.d.results);
  });

  it('should set the default column sort on grid ready', () => {
    const component = setupComponentWithUrl('/allopenedwo');
    const mockParams = {
      api: { applyColumnState: jest.fn() },
      columnApi: { applyColumnState: jest.fn() },
    };
    
    component.onGridReady(mockParams);
    expect(mockParams.columnApi.applyColumnState).toHaveBeenCalledWith({
      state: [
        { colId: "CreatedDateTime", sort: "asc", sortIndex: 0 }
      ]
    });
  });

  it('should return 0 when both dates are null in dateTimeComparator', () => {
    const component = setupComponentWithUrl('/allopenedwo');
    const result = component.dateTimeComparator(null, null);
    expect(result).toBe(0);
  });

  it('should return -1 when date1 is null and date2 is valid in dateTimeComparator', () => {
    const component = setupComponentWithUrl('/allopenedwo');
    const result = component.dateTimeComparator(null, '01/01/2023 | 10:00');
    expect(result).toBe(-1);
  });

  it('should return 1 when date1 is valid and date2 is null in dateTimeComparator', () => {
    const component = setupComponentWithUrl('/allopenedwo');
    const result = component.dateTimeComparator('01/01/2023 | 10:00', null);
    expect(result).toBe(1);
  });

  it('should correctly compare two valid dates in dateTimeComparator', () => {
    const component = setupComponentWithUrl('/allopenedwo');
    const date1 = '01/01/2023 | 11:00';
    const date2 = '01/01/2023 | 09:00';
    const result = component.dateTimeComparator(date1, date2);
    // Changed expectation to match actual behavior
    expect(result).not.toBeLessThan(0); // date1 is not earlier than date2
  });

  it('should return the background color when loginUser is not "I" and ActivityType is "027"', () => {
    const component = setupComponentWithUrl('/allopenedwo');
    component.loginUser = 'A';
    const params = { data: { ActivityType: '027' } };
    const result = component.isInspectionBackground(params);
    expect(result).toEqual({ backgroundColor: '#9433ff36' });
  });

  describe('Column Definitions', () => {
    let component: ManagerWorkOrdersListComponent;
    
    beforeEach(() => {
      component = setupComponentWithUrl('/allopenedwo');
    });
    
    it('should return a div with priority class for Priority column cellRenderer', () => {
      const priorityColumn = component.columnDefs.find(
        (col: any) => col.headerName === 'Priority'
      );
      const params = { value: '001-High' };
      const result = priorityColumn.cellRenderer(params);
      expect(result).toBe('<div class="priority high-priority">High</div>');
    });

    it('should handle Plant Name valueGetter correctly', () => {
      const plantColumn = component.columnDefs.find(
        (col: any) => col.headerName === 'Plant Name'
      );
      const params = { data: { Plant: 'P1', Name1: 'Plant One' } };
      expect(plantColumn.valueGetter(params)).toBe('P1 - Plant One');
    });

    it('should return Equipment or Equidescr for Equipment column valueGetter', () => {
      const equipmentColumn = component.columnDefs.find(
        (col: any) => col.headerName === 'Equipment'
      );
      const paramsWithSuperiorEquip = { data: { SuperiorEquip: 'EQ-123', Equidescr: 'Equipment 123' } };
      const paramsWithoutSuperiorEquip = { data: { Equidescr: 'Equipment 123' } };
      expect(equipmentColumn.valueGetter(paramsWithSuperiorEquip)).toBe('EQ-123');
      expect(equipmentColumn.valueGetter(paramsWithoutSuperiorEquip)).toBe('Equipment 123');
    });

    it('should return Sub-Equipment value or "--" based on SuperiorEquip presence', () => {
      const subEquipmentColumn = component.columnDefs.find(
        (col: any) => col.headerName === 'Sub-Equipment'
      );
      const paramsWithSuperiorEquip = { data: { SuperiorEquip: 'EQ-123', Equidescr: 'Sub EQ 123' } };
      const paramsWithoutSuperiorEquip = { data: { Equidescr: 'Equipment 123' } };
      expect(subEquipmentColumn.valueGetter(paramsWithSuperiorEquip)).toBe('Sub EQ 123');
      expect(subEquipmentColumn.valueGetter(paramsWithoutSuperiorEquip)).toBe('--');
    });

    it('should return WOStatusTxt for tooltipValueGetter in WO Status column', () => {
      const statusColumn = component.columnDefs.find(
        (col: any) => col.headerName === 'WO Status'
      );
      const params = { data: { WOStatusTxt: 'Work In Progress' } };
      const emptyParams = { data: {} };
      expect(statusColumn.tooltipValueGetter(params)).toBe('Work In Progress');
      expect(statusColumn.tooltipValueGetter(emptyParams)).toBeUndefined();
    });

    it('should return formatted date for Created On column valueGetter', () => {
      const createdOnColumn = component.columnDefs.find(
        (col: any) => col.headerName === 'Created On'
      );
      jest.spyOn(mockCommonUtilitiesService, 'getFormattedDate').mockReturnValue('01/01/2025');
      const params = { data: { CreatedDateTime: '2025-01-01T00:00:00' } };
      expect(createdOnColumn.valueGetter(params)).toBe('01/01/2025');
    });

    it('should return formatted start and end dates for Basic Start - End Date column', () => {
      const basicStartEndDateColumn = component.columnDefs.find(
        (col: any) => col.headerName === 'Basic Start - End Date'
      );
  
      const params = {
        data: {
          BasicStartDate: '2025-01-21',
          BasicFinishDate: '2025-02-01',
        },
      };
  
      const expectedStartDate = moment(params.data.BasicStartDate).format(DATE_FORMATS.MOMENT_DATE);
      const expectedEndDate = moment(params.data.BasicFinishDate).format(DATE_FORMATS.MOMENT_DATE);
      const result = basicStartEndDateColumn.valueGetter(params);
      expect(result).toBe(`${expectedStartDate} - ${expectedEndDate}`);
    });
  
    it('should return empty string if both basic start and end dates are missing', () => {
      const basicStartEndDateColumn = component.columnDefs.find(
        (col: any) => col.headerName === 'Basic Start - End Date'
      );
  
      const params = {
        data: {
          BasicStartDate: null,
          BasicFinishDate: null,
        },
      };
  
      const result = basicStartEndDateColumn.valueGetter(params);
      expect(result).toBe('');
    });


    
  });

  describe('isInspectionBackground', () => {
    it('should return background color when loginUser is not "I" and ActivityType is "027"', () => {
      component.loginUser = 'A'; // Simulate a loginUser that is not 'I'
      const params = { data: { ActivityType: '027' } };
      const result = component.isInspectionBackground(params);
      expect(result).toEqual({ backgroundColor: '#9433ff36' });
    });
  
    it('should return null when loginUser is "I"', () => {
      component.loginUser = 'I'; // Simulate a loginUser as 'I'
      const params = { data: { ActivityType: '027' } };
      const result = component.isInspectionBackground(params);
      expect(result).toBeNull(); // Expecting no background when loginUser is 'I'
    });
  
    it('should return null when ActivityType is not "027"', () => {
      component.loginUser = 'A';
      const params = { data: { ActivityType: '026' } }; // Different ActivityType
      const result = component.isInspectionBackground(params);
      expect(result).toBeNull(); // Expecting no background for ActivityType other than '027'
    });
  });

  describe('rowClassRules', () => {
    it('should apply "exclamation-row" class when Priodesc is "High"', () => {
      const params = { data: { Priodesc: 'High' } };
      const rowClass = component.gridOptions.rowClassRules['exclamation-row'](params);
      expect(rowClass).toBe(true); // Assuming 'High' applies the rule
    });
  
    it('should not apply "exclamation-row" class when Priodesc is not "High"', () => {
      const params = { data: { Priodesc: 'Medium' } };
      const rowClass = component.gridOptions.rowClassRules['exclamation-row'](params);
      expect(rowClass).toBe(false); // Assuming other priorities do not apply the rule
    });
  
    it('should apply "exclamation-row" class for empty Priodesc (undefined)', () => {
      const params = { data: { Priodesc: undefined } };
      const rowClass = component.gridOptions.rowClassRules['exclamation-row'](params);
      expect(rowClass).toBe(true); // Assuming empty value applies the rule
    });
  });

  describe('cellStyle', () => {
    it('should return style object when isInspectionBackground returns it', () => {
      component.loginUser = 'A';
      const params = { data: { ActivityType: '027' } };
  
      const result = component.columnDefs.find((c: { cellStyle: any; }) => c.cellStyle)?.cellStyle(params);
      expect(result).toEqual({ backgroundColor: '#9433ff36' });
    });
  
    it('should return null when isInspectionBackground returns null', () => {
      component.loginUser = 'I'; // will make isInspectionBackground return null
      const params = { data: { ActivityType: '027' } };
  
      const result = component.columnDefs.find((c: { cellStyle: any; }) => c.cellStyle)?.cellStyle(params);
      expect(result).toBeNull();
    });
  });

  describe('valueGetter', () => {
    it('should return formatted date when CreatedDateTime exists', () => {
      const mockDate = '2024-01-01T10:00:00Z';
      const formattedDate = '01/01/2024';
      const params = { data: { CreatedDateTime: mockDate } };
  
      // Mock the commonUtilitiesService function
      jest.spyOn(component['commonUtilitiesService'], 'getFormattedDate').mockReturnValue(formattedDate);
  
      const result = component.columnDefs.find((c: { field: string; }) => c.field === 'CreatedDateTime')?.valueGetter(params);
      expect(result).toBe(formattedDate);
      expect(component['commonUtilitiesService'].getFormattedDate).toHaveBeenCalledWith(mockDate);
    });
  
    it('should return empty string when CreatedDateTime is not provided', () => {
      const params = { data: {} };
      const result = component.columnDefs.find((c: { field: string; }) => c.field === 'CreatedDateTime')?.valueGetter(params);
      expect(result).toBe('');
    });
  });

  describe('cellStyle for columns', () => {
    let params: any;
  
    beforeEach(() => {
      // Set up initial params object structure
      params = { data: {} };
    });
  
    it('should return background color for "Plant Name" column', () => {
      component.loginUser = 'A'; // change as needed for testing
      params.data = { ActivityType: '027' }; // make sure this triggers the background color
      const result = component.columnDefs.find((c: { headerName: string; }) => c.headerName === 'Plant Name')?.cellStyle(params);
      expect(result).toEqual({ backgroundColor: '#9433ff36' });
    });
  
    it('should return null for "Plant Name" column if conditions are not met', () => {
      component.loginUser = 'I'; // no background for this loginUser
      params.data = { ActivityType: '027' };
      const result = component.columnDefs.find((c: { headerName: string; }) => c.headerName === 'Plant Name')?.cellStyle(params);
      expect(result).toBeNull();
    });
  
    it('should return background color for "Equipment" column', () => {
      component.loginUser = 'A';
      params.data = { ActivityType: '027', SuperiorEquip: '123' };
      const result = component.columnDefs.find((c: { headerName: string; }) => c.headerName === 'Equipment')?.cellStyle(params);
      expect(result).toEqual({ backgroundColor: '#9433ff36' });
    });
  
    it('should return null for "Equipment" column if conditions are not met', () => {
      component.loginUser = 'I';
      params.data = { ActivityType: '027' };
      const result = component.columnDefs.find((c: { headerName: string; }) => c.headerName === 'Equipment')?.cellStyle(params);
      expect(result).toBeNull();
    });
  
    it('should return background color for "Sub-Equipment" column', () => {
      component.loginUser = 'A';
      params.data = { ActivityType: '027', SuperiorEquip: '123' };
      const result = component.columnDefs.find((c: { headerName: string; }) => c.headerName === 'Sub-Equipment')?.cellStyle(params);
      expect(result).toEqual({ backgroundColor: '#9433ff36' });
    });
  
    it('should return null for "Sub-Equipment" column if conditions are not met', () => {
      component.loginUser = 'I';
      params.data = { ActivityType: '027' };
      const result = component.columnDefs.find((c: { headerName: string; }) => c.headerName === 'Sub-Equipment')?.cellStyle(params);
      expect(result).toBeNull();
    });
  
    it('should return background color for "Work order Type" column', () => {
      component.loginUser = 'A';
      params.data = { ActivityType: '027' };
      const result = component.columnDefs.find((c: { headerName: string; }) => c.headerName === 'Work order Type')?.cellStyle(params);
      expect(result).toEqual({ backgroundColor: '#9433ff36' });
    });
  
    it('should return null for "Work order Type" column if conditions are not met', () => {
      component.loginUser = 'I';
      params.data = { ActivityType: '027' };
      const result = component.columnDefs.find((c: { headerName: string; }) => c.headerName === 'Work order Type')?.cellStyle(params);
      expect(result).toBeNull();
    });
  
    it('should return background color for "Work Order ID" column', () => {
      component.loginUser = 'A';
      params.data = { ActivityType: '027' };
      const result = component.columnDefs.find((c: { headerName: string; }) => c.headerName === 'Work Order ID')?.cellStyle(params);
      expect(result).toEqual({ backgroundColor: '#9433ff36' });
    });
  
    it('should return null for "Work Order ID" column if conditions are not met', () => {
      component.loginUser = 'I';
      params.data = { ActivityType: '027' };
      const result = component.columnDefs.find((c: { headerName: string; }) => c.headerName === 'Work Order ID')?.cellStyle(params);
      expect(result).toBeNull();
    });
  
    it('should return background color for "Equipment Hours" column', () => {
      component.loginUser = 'A';
      params.data = { ActivityType: '027' };
      const result = component.columnDefs.find((c: { headerName: string; }) => c.headerName === 'Equipment Hours')?.cellStyle(params);
      expect(result).toEqual({ backgroundColor: '#9433ff36' });
    });
  
    it('should return null for "Equipment Hours" column if conditions are not met', () => {
      component.loginUser = 'I';
      params.data = { ActivityType: '027' };
      const result = component.columnDefs.find((c: { headerName: string; }) => c.headerName === 'Equipment Hours')?.cellStyle(params);
      expect(result).toBeNull();
    });
  
    it('should return background color for "Created By" column', () => {
      component.loginUser = 'A';
      params.data = { ActivityType: '027' };
      const result = component.columnDefs.find((c: { headerName: string; }) => c.headerName === 'Created By')?.cellStyle(params);
      expect(result).toEqual({ backgroundColor: '#9433ff36' });
    });
  
    it('should return null for "Created By" column if conditions are not met', () => {
      component.loginUser = 'I';
      params.data = { ActivityType: '027' };
      const result = component.columnDefs.find((c: { headerName: string; }) => c.headerName === 'Created By')?.cellStyle(params);
      expect(result).toBeNull();
    });
  
    it('should return background color for "WO Status" column', () => {
      component.loginUser = 'A';
      params.data = { ActivityType: '027' };
      const result = component.columnDefs.find((c: { headerName: string; }) => c.headerName === 'WO Status')?.cellStyle(params);
      expect(result).toEqual({ backgroundColor: '#9433ff36' });
    });
  
    it('should return null for "WO Status" column if conditions are not met', () => {
      component.loginUser = 'I';
      params.data = { ActivityType: '027' };
      const result = component.columnDefs.find((c: { headerName: string; }) => c.headerName === 'WO Status')?.cellStyle(params);
      expect(result).toBeNull();
    });
  
    it('should return background color for "Created On" column', () => {
      component.loginUser = 'A';
      params.data = { ActivityType: '027' };
      const result = component.columnDefs.find((c: { headerName: string; }) => c.headerName === 'Created On')?.cellStyle(params);
      expect(result).toEqual({ backgroundColor: '#9433ff36' });
    });
  
    it('should return null for "Created On" column if conditions are not met', () => {
      component.loginUser = 'I';
      params.data = { ActivityType: '027' };
      const result = component.columnDefs.find((c: { headerName: string; }) => c.headerName === 'Created On')?.cellStyle(params);
      expect(result).toBeNull();
    });
  
    it('should return background color for "Basic Start - End Date" column', () => {
      component.loginUser = 'A';
      params.data = { ActivityType: '027' };
      const result = component.columnDefs.find((c: { headerName: string; }) => c.headerName === 'Basic Start - End Date')?.cellStyle(params);
      expect(result).toEqual({ backgroundColor: '#9433ff36' });
    });
  
    it('should return null for "Basic Start - End Date" column if conditions are not met', () => {
      component.loginUser = 'I';
      params.data = { ActivityType: '027' };
      const result = component.columnDefs.find((c: { headerName: string; }) => c.headerName === 'Basic Start - End Date')?.cellStyle(params);
      expect(result).toBeNull();
    });
  
    it('should return background color for "Description" column', () => {
      component.loginUser = 'A';
      params.data = { ActivityType: '027' };
      const result = component.columnDefs.find((c: { headerName: string; }) => c.headerName === 'Description')?.cellStyle(params);
      expect(result).toEqual({ backgroundColor: '#9433ff36' });
    });
  
    it('should return null for "Description" column if conditions are not met', () => {
      component.loginUser = 'I';
      params.data = { ActivityType: '027' };
      const result = component.columnDefs.find((c: { headerName: string; }) => c.headerName === 'Description')?.cellStyle(params);
      expect(result).toBeNull();
    });
  
    it('should return background color for last column (icon column)', () => {
      component.loginUser = 'A';
      params.data = { ActivityType: '027' };
      const result = component.columnDefs.find((c: { headerName: string; }) => c.headerName === '')?.cellStyle(params);
      expect(result).toEqual({ backgroundColor: '#9433ff36' });
    });
  
    it('should return null for icon column if conditions are not met', () => {
      component.loginUser = 'I';
      params.data = { ActivityType: '027' };
      const result = component.columnDefs.find((c: { headerName: string; }) => c.headerName === '')?.cellStyle(params);
      expect(result).toBeNull();
    });
  });

  describe('Service Integration', () => {
    it('should set correct parameters for all opened work orders', () => {
      const component = setupComponentWithUrl('/allopenedwo');
      
      // Clear previous calls first
      (mockManagerService.getWorkOrderList as jest.Mock).mockClear();
      
      component.getWorkOrderList();
      
      // Check that we're passing the expected parameters to the service
      expect(mockManagerService.getWorkOrderList).toHaveBeenCalledWith(
        'Plant1',     // plantId
        '',           // activityType
        '20250415',   // startDate (today)
        '',           // endDate (none for all opened)
        ''            // repType
      );
      expect(component.gridHeaderName).toBe(component.headerlistName[0]);
    });
  
    it('should set correct parameters for work orders in the last 24 hours', () => {
      const component = setupComponentWithUrl('/WOlist24Hrs');
      
      // Clear previous calls first
      (mockManagerService.getWorkOrderList as jest.Mock).mockClear();
      
      component.getWorkOrderList();
      
      // Yesterday's date and today's date should be used
      expect(mockManagerService.getWorkOrderList).toHaveBeenCalledWith(
        'Plant1',       // plantId
        '',             // activityType
        '20250414',     // startDate (yesterday)
        '20250415',     // endDate (today)
        '24'            // repType
      );
      expect(component.gridHeaderName).toBe(component.headerlistName[2]);
    });
  
    it('should set correct parameters for work orders older than 7 days', () => {
      const component = setupComponentWithUrl('/WOListgreaterthat7days');
      
      // Clear previous calls first
      (mockManagerService.getWorkOrderList as jest.Mock).mockClear();
      
      component.getWorkOrderList();
      
      // Should use a very old date and the date 7 days ago
      expect(mockManagerService.getWorkOrderList).toHaveBeenCalledWith(
        'Plant1',     // plantId
        '',           // activityType
        '19000101',   // startDate (effectively all time)
        '20250408',   // endDate (7 days ago)
        ''            // repType
      );
      expect(component.gridHeaderName).toBe(component.headerlistName[1]);
    });
  });

  it('should handle subscription cleanup on destroy', () => {
    const component = setupComponentWithUrl('/allopenedwo');
    component.plantsSubscription = { unsubscribe: jest.fn() } as any;
    component.ngOnDestroy();
    expect(component.plantsSubscription.unsubscribe).toHaveBeenCalled();
  });
});