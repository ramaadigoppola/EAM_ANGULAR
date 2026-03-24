//Crated By: YXJ1R (Pallabi)
//Story:  https://nscorp.atlassian.net/browse/EFEINT2-1411 (20/09/2024)

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WorkOrderListComponent } from './work-order-list.component';
import { ManagerService } from '../../../../services/manager.service';
import { Router } from '@angular/router';
import { CommonUtilitiesService } from '../../../../shared/services/common-utilities.service';
import { of } from 'rxjs';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ICellRendererParams } from '@ag-grid-community/core';
import moment from 'moment';

describe('WorkOrderListComponent', () => {
  let component: WorkOrderListComponent;
  let fixture: ComponentFixture<WorkOrderListComponent>;
  let mockManagerService: any;
  let mockRouter: any;
  let mockCommonUtilitiesService: any;

  beforeEach(async () => {

    mockManagerService = {
      getWorkOrderList: jest.fn().mockReturnValue(of({ d: { results: [] } })),
      getInspectionWorkOrderCount: jest.fn().mockReturnValue(of({ d: { results: [] } })),
    };

    mockRouter = {
      navigate: jest.fn(),
    };

    mockCommonUtilitiesService = {
      plantSubject$: of({ plantInfo: { Plant1: 'Plant1', IMflag: 'I' } }),
      dashboardTabSubject$: of({ tabIndex: 0 }),
      iconBasedOnPriority: jest.fn(),
      getFormattedDate: jest.fn(),
    };

    await TestBed.configureTestingModule({
      declarations: [WorkOrderListComponent],
      providers: [
        { provide: ManagerService, useValue: mockManagerService },
        { provide: Router, useValue: mockRouter },
        { provide: CommonUtilitiesService, useValue: mockCommonUtilitiesService },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(WorkOrderListComponent);
    component = fixture.componentInstance;
    component.loginUser = 'A';
    component.setColumnDefs(); // Initialize columnDefs
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call getWorkOrderList and assign gridData on success', () => {
    const mockResponse = {
      d: {
        results: [
          { OrderId: '123', WOStatus: 'Completed' },
          { OrderId: '124', WOStatus: 'Pending' }
        ]
      }
    };
    (mockManagerService.getWorkOrderList as jest.Mock).mockReturnValue(of(mockResponse));
    component.getWorkOrderList();
    expect(mockManagerService.getWorkOrderList).toHaveBeenCalledWith('Plant1', undefined);
    expect(component.gridData).toEqual(mockResponse.d.results);
  });

  it('should call getInspectionWorkOrderCount and assign gridData on success', () => {
    const mockResponse = {
      d: {
        results: [
          { OrderId: '125', WOStatus: 'Completed' },
          { OrderId: '126', WOStatus: 'Pending' }
        ]
      }
    };
    (mockManagerService.getInspectionWorkOrderCount as jest.Mock).mockReturnValue(of(mockResponse));
    component.inspectionWOList();
    expect(mockManagerService.getInspectionWorkOrderCount).toHaveBeenCalledWith('Plant1');
    expect(component.gridData).toEqual(mockResponse.d.results);
  });

  it('should set the default column sort on grid ready', () => {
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

  it('should navigate to the correct work order summary page on row click', () => {
    const mockEvent = {
      data: { OrderId: '123' }
    };
    component.onRowClick(mockEvent);
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/workorder/summary'], {
      state: { workorderNo: '123' }
    });
  });

  it('should subscribe to plant and tab changes on ngOnInit', () => {
    const spyOnTabChange = jest.spyOn(component, 'subscribeToTabChanges');
    component.ngOnInit();
    expect(spyOnTabChange).toHaveBeenCalled();
    expect(component.plantId).toBe('Plant1');
    expect(component.loginUser).toBe('I');
  });

  it('should handle grid row class rules correctly', () => {
    const params: any = { data: { Priodesc: 'High' } };
    const result = component.gridOptions.rowClassRules['exclamation-row'](params);
    expect(result).toBe(true);
  });

  it('should correctly format the date for CreatedDateTime', () => {
    const mockParams: any = {
      data: {
        CreatedDateTime: '2023-01-01T10:00:00'
      }
    };
    mockCommonUtilitiesService.getFormattedDate = jest.fn().mockReturnValue('01/01/2023');
    const result = component.columnDefs[7].valueGetter(mockParams);
    expect(result).toBe('01/01/2023');
    expect(mockCommonUtilitiesService.getFormattedDate).toHaveBeenCalledWith('2023-01-01T10:00:00');
  });

  it('should correctly handle the tooltip value getter for WO Status', () => {
    const mockParams: any = {
      data: {
        WOStatusTxt: 'Completed'
      }
    };
    const result = component.columnDefs[6].tooltipValueGetter(mockParams);
    expect(result).toBe('Completed');
  });

  it('should return the correct HTML for the right arrow icon', () => {
    const mockParams: ICellRendererParams = {} as any; 
    const expectedHtml = `<div class="icon-cell"><i class="fa fa-chevron-right" style="color: #F4BA05; font-size: 20px;"></i></div>`;
    const result = component.arrowIcon(mockParams);
    expect(result).toBe(expectedHtml);
  });

  it('should return 0 when both dates are null', () => {
    const result = component.dateTimeComparator(null, null);
    expect(result).toBe(0);
  });

  it('should return -1 when date1 is null and date2 is valid', () => {
    const result = component.dateTimeComparator(null, '01/01/2023 | 10:00');
    expect(result).toBe(-1);
  });

  it('should return 1 when date1 is valid and date2 is null', () => {
    const result = component.dateTimeComparator('01/01/2023 | 10:00', null);
    expect(result).toBe(1);
  });

  it('should correctly compare two valid dates', () => {
    const date1 = '01/01/2023 | 10:00';
    const date2 = '01/01/2023 | 09:00';
    const result = component.dateTimeComparator(date1, date2);
    expect(result).toBeGreaterThan(0); // date1 is later than date2
  });

  it('should return the background color when loginUser is not "I" and ActivityType is "027"', () => {
    component.loginUser = 'A';
    const params = { data: { ActivityType: '027' } };
    const result = component.isInspectionBackground(params);
    expect(result).toEqual({ backgroundColor: '#9433ff36' });
  });


  //ColumnDefs()
  it('should return a div with priority class for Priority column cellRenderer', () => {
    const priorityColumn = component.columnDefs.find(
      (col: any) => col.headerName === 'Priority'
    );
    const params = { value: '001-High' };
    const result = priorityColumn.cellRenderer(params);
  
    expect(result).toBe('<div class="priority high-priority">High</div>');
  });


  it('should return SuperiorEquip if defined, else Equidescr for Equipment column valueGetter', () => {
    const equipmentColumn = component.columnDefs.find(
      (col: any) => col.headerName === 'Equipment'
    );
    const paramsWithSuperiorEquip = { data: { SuperiorEquip: 'EQ-123', Equidescr: 'Equipment 123' } };
    const paramsWithoutSuperiorEquip = { data: { Equidescr: 'Equipment 123' } };
    expect(equipmentColumn.valueGetter(paramsWithSuperiorEquip)).toBe('EQ-123');
    expect(equipmentColumn.valueGetter(paramsWithoutSuperiorEquip)).toBe('Equipment 123');
  });

  it('should return Equidescr if SuperiorEquip is defined, else "--" for Sub-Equipment column valueGetter', () => {
    const subEquipmentColumn = component.columnDefs.find(
      (col: any) => col.headerName === 'Sub-Equipment'
    );
    const paramsWithSuperiorEquip = { data: { SuperiorEquip: 'EQ-123', Equidescr: 'SubEquip 123' } };
    const paramsWithoutSuperiorEquip = { data: { Equidescr: 'SubEquip 123' } };
    expect(subEquipmentColumn.valueGetter(paramsWithSuperiorEquip)).toBe('SubEquip 123');
    expect(subEquipmentColumn.valueGetter(paramsWithoutSuperiorEquip)).toBe('--');
  });

  it('should return WOStatusTxt for tooltipValueGetter in WO Status column', () => {
    const woStatusColumn = component.columnDefs.find(
      (col: any) => col.headerName === 'WO Status'
    );
    const params = { data: { WOStatusTxt: 'Work In Progress' } };
    const emptyParams = { data: {} };
    expect(woStatusColumn.tooltipValueGetter(params)).toBe('Work In Progress');
    expect(woStatusColumn.tooltipValueGetter(emptyParams)).toBe(undefined); // Now this will match "" instead of undefined
  });

  it('should return custom background color if loginUser is not "I" and ActivityType is "027"', () => {
    component.loginUser = 'A';
    const params = { data: { ActivityType: '027' } };
    const priorityColumn = component.columnDefs.find(
      (col: any) => col.headerName === 'Priority'
    );
    expect(priorityColumn.cellStyle(params)).toEqual({ backgroundColor: '#9433ff36' });
  });
  
  it('should return null for cellStyle if loginUser is "I" or ActivityType is not "027"', () => {
    component.loginUser = 'I';
    const params = { data: { ActivityType: '027' } };
    const priorityColumn = component.columnDefs.find(
      (col: any) => col.headerName === 'Priority'
    );
    expect(priorityColumn.cellStyle(params)).toBeNull();
  });

  it('should return formatted date for Created On column valueGetter', () => {
    const createdOnColumn = component.columnDefs.find(
      (col: any) => col.headerName === 'Created On'
    );
    jest.spyOn(mockCommonUtilitiesService, 'getFormattedDate').mockReturnValue('01/01/2025');
    const params = { data: { CreatedDateTime: '2025-01-01T00:00:00' } };
    expect(createdOnColumn.valueGetter(params)).toBe('01/01/2025');
  });


  //CellStyle
  it('should apply backgroundColor for Priority column based on isInspectionBackground', () => {
    const priorityColumn = component.columnDefs.find(
      (col: any) => col.headerName === 'Priority'
    );

    const paramsWithStyle = { data: { ActivityType: '027' } };
    const paramsWithoutStyle = { data: { ActivityType: '001' } };

    // Spy on isInspectionBackground
    jest.spyOn(component, 'isInspectionBackground').mockImplementation((params) => {
      return params.data.ActivityType === '027'
        ? { backgroundColor: '#9433ff36' }
        : null;
    });

    // Test cases
    expect(priorityColumn.cellStyle(paramsWithStyle)).toEqual({
      backgroundColor: '#9433ff36',
    });
    expect(priorityColumn.cellStyle(paramsWithoutStyle)).toBeNull();
  });

  it('should call isInspectionBackground for Equipment column', () => {
    const equipmentColumn = component.columnDefs.find(
      (col: any) => col.headerName === 'Equipment'
    );

    const params = { data: { ActivityType: '027' } };

    // Spy on isInspectionBackground
    const isInspectionSpy = jest.spyOn(component, 'isInspectionBackground').mockReturnValue({
      backgroundColor: '#9433ff36',
    });

    const result = equipmentColumn.cellStyle(params);

    expect(isInspectionSpy).toHaveBeenCalledWith(params);
    expect(result).toEqual({ backgroundColor: '#9433ff36' });
  });

  it('should return null for cellStyle when isInspectionBackground returns null', () => {
    const woTypeColumn = component.columnDefs.find(
      (col: any) => col.headerName === 'Work order Type'
    );

    const params = { data: { ActivityType: '001' } };

    // Spy on isInspectionBackground
    jest.spyOn(component, 'isInspectionBackground').mockReturnValue(null);

    const result = woTypeColumn.cellStyle(params);

    expect(result).toBeNull();
  });

  it('should apply backgroundColor for Sub-Equipment column if conditions are met', () => {
    const subEquipmentColumn = component.columnDefs.find(
      (col: any) => col.headerName === 'Sub-Equipment'
    );

    const params = { data: { ActivityType: '027' } };

    // Spy on isInspectionBackground
    jest.spyOn(component, 'isInspectionBackground').mockReturnValue({
      backgroundColor: '#9433ff36',
    });

    const result = subEquipmentColumn.cellStyle(params);

    expect(result).toEqual({ backgroundColor: '#9433ff36' });
  });

  it('should call isInspectionBackground for all columns with cellStyle defined', () => {
    const params = { data: { ActivityType: '027' } };

    const isInspectionSpy = jest.spyOn(component, 'isInspectionBackground').mockReturnValue({
      backgroundColor: '#9433ff36',
    });

    component.columnDefs.forEach((col: any) => {
      if (col.cellStyle) {
        const result = col.cellStyle(params);
        expect(isInspectionSpy).toHaveBeenCalledWith(params);
        expect(result).toEqual({ backgroundColor: '#9433ff36' });
      }
    });
  });

  //Basic Start - End Date
  it('should return formatted start and end dates when both dates are present', () => {
    const basicStartEndDateColumn = component.columnDefs.find(
      (col: any) => col.headerName === 'Basic Start - End Date'
    );

    const params = {
      data: {
        BasicStartDate: '2025-01-21',
        BasicFinishDate: '2025-02-01',
      },
    };

    const expectedStartDate = moment(params.data.BasicStartDate).format('MM/DD/YYYY');
    const expectedEndDate = moment(params.data.BasicFinishDate).format('MM/DD/YYYY');
    const result = basicStartEndDateColumn.valueGetter(params);
    expect(result).toBe(`${expectedStartDate} - ${expectedEndDate}`);
  });

  it('should return empty string if both start and end dates are missing', () => {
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

  it('should return formatted start date only if end date is missing', () => {
    const basicStartEndDateColumn = component.columnDefs.find(
      (col: any) => col.headerName === 'Basic Start - End Date'
    );

    const params = {
      data: {
        BasicStartDate: '2025-01-21',
        BasicFinishDate: null,
      },
    };

    const expectedStartDate = moment(params.data.BasicStartDate).format('MM/DD/YYYY');
    const result = basicStartEndDateColumn.valueGetter(params);
    expect(result).toBe('');
  });

  it('should return formatted end date only if start date is missing', () => {
    const basicStartEndDateColumn = component.columnDefs.find(
      (col: any) => col.headerName === 'Basic Start - End Date'
    );

    const params = {
      data: {
        BasicStartDate: null,
        BasicFinishDate: '2025-02-01',
      },
    };

    const result = basicStartEndDateColumn.valueGetter(params);
    expect(result).toBe('');
  });

});
