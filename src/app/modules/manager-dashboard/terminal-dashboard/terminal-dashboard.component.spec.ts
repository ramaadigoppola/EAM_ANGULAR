import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, Subscription } from 'rxjs';
import { TerminalDashboardComponent } from './terminal-dashboard.component';
import { ManagerDashboardReportService } from '../../../services/manager-reports.service';
import { CommonUtilitiesService } from '../../../shared/services/common-utilities.service';
import { ManagerDashboard } from '../../../shared/enums/common.enums';
import { ColumnState } from '@ag-grid-community/core'; 
// Import Jest's mock functions
import { jest } from '@jest/globals';
import { NO_ERRORS_SCHEMA } from '@angular/compiler';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('TerminalDashboardComponent', () => {
  let component: TerminalDashboardComponent;
  let fixture: ComponentFixture<TerminalDashboardComponent>;
  let mockManagerService: any;
  let mockCommonUtilitiesService: any;
  let mockResponse: any;

  beforeEach(() => {
    // Create the mock service with Jest's mock function
    mockManagerService = {
      getTerminalReportData: jest.fn()
    };

    // Setup mock response data
    mockResponse = {
      d: {
        results: [{ Plant: 'P1', Name1: 'Test Plant' }],
      },
    };

    // Setup the mock for the service method
    mockManagerService.getTerminalReportData.mockReturnValue(of(mockResponse));

    // Create the Common Utilities mock with an observable subject
    mockCommonUtilitiesService = {
      plantSubject$: of({ plantInfo: { Plant1: '*', IMflag: 'X' } }),
    };

    // Configure TestBed
    TestBed.configureTestingModule({
      declarations: [TerminalDashboardComponent],
      providers: [
        {
          provide: ManagerDashboardReportService,
          useValue: mockManagerService,
        },
        {
          provide: CommonUtilitiesService,
          useValue: mockCommonUtilitiesService,
        },
      ],
      schemas: [NO_ERRORS_SCHEMA, CUSTOM_ELEMENTS_SCHEMA]
    });

    // Create component and detect changes
    fixture = TestBed.createComponent(TerminalDashboardComponent);
    component = fixture.componentInstance;
    
    // Make sure subscriptions are initialized to avoid null errors in ngOnDestroy
    component.terminalSubscription = new Subscription();
    component.plantsSubscription = new Subscription();
    
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize and load terminal data on ngOnInit', () => {
    // Spy on the loadTerminalData method - with proper return type
    jest.spyOn(component, 'loadTerminalData').mockImplementation(() => {});
    
    // Call ngOnInit manually to test the initialization
    component.ngOnInit();
    
    // Check that the plant ID and login user are set correctly
    expect(component.plantId).toBe('*');
    expect(component.loginUser).toBe('X');
    
    // Verify that loadTerminalData was called
    expect(component.loadTerminalData).toHaveBeenCalled();
  });

  it('should set column definitions correctly', () => {
    // Set a plant ID
    component.plantId = '*';
    
    // Call the method to set column definitions
    component.setColumnDefs();
    
    // Check that column definitions have been set
    expect(component.columnDefs.length).toBeGreaterThan(0);
    
    // Verify specific column properties
    expect(component.columnDefs[0].field).toBe('Plant');
    expect(component.columnDefs[0].hide).toBe(false); // since plantId === '*'
  });

  it('should call getTerminalReportData and set grid data', () => {
    // Call the method
    component.loadTerminalData();
    
    // Verify the service method was called with the default parameter
    expect(mockManagerService.getTerminalReportData).toHaveBeenCalledWith(ManagerDashboard.isForklift);
    
    // Check the grid data has been set correctly
    expect(component.gridData.length).toBe(1);
    expect(component.gridData[0].Plant).toBe('P1');
  });

  it('should apply default column state in onGridReady', () => {
    // Create mock column API
    const mockColumnApi = {
      applyColumnState: jest.fn()
    };
    
    // Create mock params for onGridReady
    const mockParams = {
      api: {},
      columnApi: mockColumnApi
    };

    // Call the onGridReady method
    component.onGridReady(mockParams);
    
    // Verify the grid API is set
    expect(component.gridApi).toBe(mockParams.api);
    
    // Check that the column state was applied
    expect(mockColumnApi.applyColumnState).toHaveBeenCalled();
    
    // Verify the correct column state was passed - with proper typing
    const stateArg = mockColumnApi.applyColumnState.mock.calls[0][0] as {state: ColumnState[]};
    expect(stateArg.state[0].colId).toBe('UnAvlb');
    expect(stateArg.state[0].sort).toBe('desc');
  });

  it('should call loadTerminalData with isForklift on checkbox change - true', () => {
    // Spy on the loadTerminalData method
    jest.spyOn(component, 'loadTerminalData').mockImplementation(() => {});
    
    // Call the checkbox change handler with true
    component.onCheckboxOptionChange(true);
    
    // Verify loadTerminalData was called with the correct parameter
    expect(component.loadTerminalData).toHaveBeenCalledWith(
      ManagerDashboard.isForklift
    );
  });

  it('should call loadTerminalData with empty string on checkbox change - false', () => {
    // Spy on the loadTerminalData method
    jest.spyOn(component, 'loadTerminalData').mockImplementation(() => {});
    
    // Call the checkbox change handler with false
    component.onCheckboxOptionChange(false);
    
    // Verify loadTerminalData was called with an empty string
    expect(component.loadTerminalData).toHaveBeenCalledWith('');
  });

  it('should unsubscribe from subscriptions on destroy', () => {
    // Create spies for the unsubscribe methods
    jest.spyOn(component.terminalSubscription, 'unsubscribe');
    jest.spyOn(component.plantsSubscription, 'unsubscribe');

    // Call ngOnDestroy
    component.ngOnDestroy();
    
    // Verify both unsubscribe methods were called
    expect(component.terminalSubscription.unsubscribe).toHaveBeenCalled();
    expect(component.plantsSubscription.unsubscribe).toHaveBeenCalled();
  });
  
  it('should properly handle the valueGetter for Plant column', () => {
    // Call setColumnDefs to ensure column definitions are set
    component.setColumnDefs();
    
    // Find the Plant column
    const plantColumn = component.columnDefs.find((col: any) => col.field === 'Plant');
    
    // Create mock params for the valueGetter
    const params = {
      data: { Plant: 'P1', Name1: 'Test Plant' }
    };
    
    // Check that the valueGetter returns the expected string
    expect(plantColumn.valueGetter(params)).toBe('P1 - Test Plant');
  });
  
  it('should update column definitions when plantId changes', () => {
    // Set a different plant ID
    component.plantId = 'P1';
    
    // Call setColumnDefs
    component.setColumnDefs();
    
    // Find the Plant column
    const plantColumn = component.columnDefs.find((col: any) => col.field === 'Plant');
    
    // Verify the hide property is set correctly based on the plant ID
    expect(plantColumn.hide).toBe(true); // should be hidden when plantId !== '*'
  });
});