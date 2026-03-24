import { TestBed } from '@angular/core/testing';
import { WorkplanComponent } from './workplan.component';
import { ManagerService } from '../../../../services/manager.service';
import { Router } from '@angular/router';
import { CommonUtilitiesService } from '../../../../shared/services/common-utilities.service';
import { WorkOrderService } from '../../../../services/work-order.service';
import { MatDialog } from '@angular/material/dialog';
import { of, Subject, Subscription } from 'rxjs';
import { TWorkOrdSummarySet } from '../../../../shared/models/workorder.interface';
import { ACTIONS } from '../../../../shared/enums/common.enums';
import { WorkOrderOperationComponent } from '../work-order-operation/work-order-operation.component';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from '@angular/core';

describe('WorkplanComponent', () => {
  let component: WorkplanComponent;
  let managerService: jest.Mocked<ManagerService>;
  let workOrderService: jest.Mocked<WorkOrderService>;
  let commonUtils: Partial<CommonUtilitiesService>;
  let dialogMock: any;
  let mockRouter: Partial<Router>;

  const mockWorkOrderSummary: TWorkOrdSummarySet = {
    __metadata: { id: '1', uri: 'uri', type: 'type' }, // Example metadata
    OrderId: '12345',
    Maintplant: 'Plant1',
    PlantName: 'Plant Name',
    Equipment: 'Equipment1',
    EquiDescrip: 'Equipment Description',
    ShortText: 'Short Text',
    Priority: 'High',
    PriorityText: 'High Priority',
    CreatedByID: 'User1',
    CreatedByName: 'User Name',
    WoType: 'Type1',
    LongText: 'Long Description',
    StartDate: '2025-01-01',
    FinishDate: '2025-01-15',
    WorkCenter: 'Work Center',
    SuperiorEquipNum: '123',
    SuperiorEquip: 'Superior Equipment',
    Notif_Number: 'Notif123',
    Code_Group: 'Code Group',
    Coding: 'Coding',
    Request_Type: 'Request Type',
    Item_Key: 'Item Key',
    Category: 'Category1',
    Item_Categ_Text: 'Item Category',
    Part: 'Part1',
    Part_Text: 'Part Text',
    Issue_Group: 'Issue Group',
    Issue_Code: 'Issue Code',
    Issue_Text: 'Issue Text',
    Cause_Group: 'Cause Group',
    Cause_Code: 'Cause Code',
    Cause_Categtext: 'Cause Category',
    Actvity_Group: 'Activity Group',
    Actvity_Code: 'Activity Code',
    Actvity_Categtext: 'Activity Category',
    CreatedDateTime: '2025-01-01T10:00:00',
    Eqp_Dwn_Date_time: '2025-01-01T12:00:00',
    Est_Eqp_Ret_Date_Time: '2025-01-02T12:00:00',
    NotifDateTime: '2025-01-01T10:00:00',
    Crane_Went_Down_Date_Time: '2025-01-01T12:00:00',
    Est_Return_Service_Date_Time: '2025-01-02T12:00:00',
    ReportedBy: 'ReportedByUser',
    ReportedByName: 'Reported User',
    ActivityCode: 'Activity Code',
    Etag: 'etag',
    WOStatus: 'Open',
    RemStatus: 'Active',
    TotScore: '100',
    RndOfInsp: 'Round1',
    EqpReading: '1000',
  };

  beforeEach(() => {
    managerService = {
      getWorkOrderSummary: jest.fn().mockReturnValue(of(mockWorkOrderSummary)),
    } as unknown as jest.Mocked<ManagerService>;

    workOrderService = {
      getWorkOrderOperations: jest.fn().mockReturnValue(of({ d: { results: [] } })),
    } as unknown as jest.Mocked<WorkOrderService>;

    commonUtils = {
      plantSubject$: new Subject(),
    };

    dialogMock = {
      open: jest.fn().mockReturnValue({
        afterClosed: jest.fn().mockReturnValue(of(ACTIONS.OK)),
      }),
    };  

    mockRouter = {
      getCurrentNavigation: jest.fn().mockReturnValue({
        extras: {
          state: {
            workorderNo: '123',
            isWOComplete: false,
          },
        },
      }),
    };

    TestBed.configureTestingModule({
      declarations: [WorkplanComponent],
      providers: [
        { provide: ManagerService, useValue: managerService },
        { provide: WorkOrderService, useValue: workOrderService },
        { provide: CommonUtilitiesService, useValue: commonUtils },
        { provide: MatDialog, useValue: dialogMock },
        { provide: Router, useValue: mockRouter },
      ],
      schemas: [NO_ERRORS_SCHEMA, CUSTOM_ELEMENTS_SCHEMA]
    });

    component = TestBed.createComponent(WorkplanComponent).componentInstance;

  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should call setColumnDefs, getWorkOrderSummary, and getWorkOrderOperations', () => {
      const setColumnDefsSpy = jest.spyOn(component, 'setColumnDefs');
      const getWorkOrderSummarySpy = jest.spyOn(component, 'getWorkOrderSummary');
      const getWorkOrderOperationsSpy = jest.spyOn(component, 'getWorkOrderOperations');

      component.ngOnInit();

      expect(setColumnDefsSpy).toHaveBeenCalled();
      expect(getWorkOrderSummarySpy).toHaveBeenCalled();
      expect(getWorkOrderOperationsSpy).toHaveBeenCalled();
    });

    it('should subscribe to plantSubject$ and update loginUser', () => {
      const plantSubject$ = commonUtils.plantSubject$ as Subject<any>;

      component.ngOnInit();
      plantSubject$.next({ plantInfo: { IMflag: 'I' } });

      expect(component.loginUser).toBe('I');
    });
  });

  describe('getWorkOrderSummary', () => {
    it('should call managerService.getWorkOrderSummary and set woSummaryData', () => {
      component.getWorkOrderSummary();
      expect(managerService.getWorkOrderSummary).toHaveBeenCalledWith('123');
      expect(component.woSummaryData).toEqual(mockWorkOrderSummary);
    });
  });

  describe('getWorkOrderOperations', () => {
    it('should call workOrderService.getWorkOrderOperations and update gridData, plannedHours, and actualHours', () => {
      const mockOperations = [
        { PlannedHours: '5', ActualHours: '2' },
        { PlannedHours: '3', ActualHours: '1' },
      ];
      workOrderService.getWorkOrderOperations.mockReturnValue(of({ d: { results: mockOperations } }));
      component.getWorkOrderOperations();
      expect(workOrderService.getWorkOrderOperations).toHaveBeenCalledWith('123');
      expect(component.gridData).toEqual(mockOperations);
      expect(component.plannedHours).toBe(8); // Sum of PlannedHours
      expect(component.actualHours).toBe(3); // Sum of ActualHours
    });
  });

  describe('setColumnDefs', () => {
    it('should set columnDefs based on loginUser value', () => {
      component.loginUser = 'I';
      component.setColumnDefs();
      const priorityColumn = component.columnDefs.find((col: any) => col.field === 'Priority');
      const workersColumn = component.columnDefs.find((col: any) => col.field === 'Workers');
      expect(priorityColumn.hide).toBe(false);
      expect(workersColumn.hide).toBe(true);
    });
  });

  describe('getPriorityDisplay', () => {
    it('should return correct class and update displayPriority', () => {
      const result = component.getPriorityDisplay('1-High');
      expect(result).toBe('high-priority');
      expect(component.displayPriority).toBe('H');
    });
  });

  describe('arrowIcon', () => {
    it('should return HTML for the right arrow icon', () => {
      const result = component.arrowIcon();
      expect(result).toContain('<i class="fa fa-chevron-right"');
    });
  });

  describe('operationsDialog', () => {
    it('should call showAttachmentDropdown if action is "images" and attachments exist', () => {
      const event = {
        event: {
          target: {
            getAttribute: jest.fn().mockReturnValue('images'),
          },
        },
        data: {
          FileMulti: {
            results: [{ name: 'file1' }, { name: 'file2' }],
          },
        },
      };
      const showAttachmentDropdownSpy = jest.spyOn(component, 'showAttachmentDropdown');
      component.operationsDialog(event);
      expect(showAttachmentDropdownSpy).toHaveBeenCalledWith(event.data.FileMulti.results);
    });
  
    it('should open a dialog with appropriate data if action is not "images"', () => {
      const event = {
        event: {
          target: {
            getAttribute: jest.fn().mockReturnValue('other'),
          },
        },
        data: {
          OperationId: '123',
          Details: 'Some details',
        },
      };
  
      component.workorderNo = 'WO123';
      component.operationsDialog(event);
      expect(dialogMock.open).toHaveBeenCalledWith(WorkOrderOperationComponent, {
        disableClose: true,
        maxHeight: '100vh',
        width: '65%',
        data: {
          title: 'OPERATION ID: 123',
          action: ACTIONS.UPDATE,
          rowData: event.data,
          OrderId: 'WO123',
        },
      });
    });
  
    it('should call getWorkOrderOperations after dialog is closed with result ACTIONS.OK', () => {
      const event = {
        event: {
          target: {
            getAttribute: jest.fn().mockReturnValue('other'),
          },
        },
        data: null,
      };
  
      const getWorkOrderOperationsSpy = jest.spyOn(component, 'getWorkOrderOperations');
      component.operationsDialog(event);
      expect(getWorkOrderOperationsSpy).toHaveBeenCalled();
    });
  
    it('should not call getWorkOrderOperations if dialog is closed with result other than ACTIONS.OK', () => {
      
      dialogMock.open.mockReturnValue({
        afterClosed: jest.fn().mockReturnValue(of('CANCEL')),
      });
  
      const event = {
        event: {
          target: {
            getAttribute: jest.fn().mockReturnValue('other'),
          },
        },
        data: null,
      };
      const getWorkOrderOperationsSpy = jest.spyOn(component, 'getWorkOrderOperations');
      component.operationsDialog(event);
      expect(getWorkOrderOperationsSpy).not.toHaveBeenCalled();
    });

  });

//columnDefs
 it('should render correct Details cell with IN PROCESS status', () => {
    const params = { data: { Status: 'IN PROCESS' }, value: 'Task details' };
    component.setColumnDefs();
    const detailsCol = component.columnDefs.find((col: any) => col.field === 'Details');
    const result = detailsCol.cellRenderer(params);
    expect(result).toContain('fa-circle');
    expect(result).toContain('#008000');
    expect(result).toContain('Task details');
  });

  it('should render correct Details cell with COMPLETE status', () => {
    const params = { data: { Status: 'COMPLETE' }, value: 'Completed task' };
    component.setColumnDefs();
    const detailsCol = component.columnDefs.find((col: any) => col.field === 'Details');
    const result = detailsCol.cellRenderer(params);
    expect(result).toContain('Completed.png');
    expect(result).toContain('Completed task');
  });

  it('should call isPriorityBackground from cellStyle', () => {
    component.isPriorityBackground = jest.fn();
    const params = { data: { Priority: '1' } };
    component.setColumnDefs();
    const detailsCol = component.columnDefs.find((col: any) => col.field === 'Details');
    detailsCol.cellStyle(params);
    expect(component.isPriorityBackground).toHaveBeenCalledWith(params);
  });

  it('should format Priority value correctly for priority 5', () => {
    const params = { data: { Priority: '5' } };
    component.setColumnDefs();
    const priorityCol = component.columnDefs.find((col: any) => col.field === 'Priority');
    const result = priorityCol.valueFormatter(params);
    expect(result).toBe('Priority: 5 | High | 5 Days');
  });

  it('should format Priority value correctly for priority 999', () => {
    const params = { data: { Priority: '999' } };
    component.setColumnDefs();
    const priorityCol = component.columnDefs.find((col: any) => col.field === 'Priority');
    const result = priorityCol.valueFormatter(params);
    expect(result).toBe('Priority: 0 | Note | 0 Days');
  });

  it('should format Workers value correctly', () => {
    const params = { data: { Workers: 4, PlannedHours: 10 } };
    component.setColumnDefs();
    const workersCol = component.columnDefs.find((col: any) => col.field === 'Workers');
    const result = workersCol.valueFormatter(params);
    expect(result).toBe('Workers: 4 | Planned Hours: 10');
  });

  it('should format OperationId value correctly', () => {
    const params = { value: '1234' };
    component.setColumnDefs();
    const opIdCol = component.columnDefs.find((col: any) => col.field === 'OperationId');
    const result = opIdCol.valueFormatter(params);
    expect(result).toBe('ID: 1234');
  });

  it('should render paperclip icon if FileMulti exists', () => {
    const params = { data: { FileMulti: { results: [1, 2] } } };
    component.setColumnDefs();
    const attachCol = component.columnDefs.find((col: any) => col.field === 'FileMulti');
    const result = attachCol.cellRenderer(params);
    expect(result).toContain('fa-paperclip');
  });

  it('should render empty string if FileMulti is empty', () => {
    const params = { data: { FileMulti: { results: [] } } };
    component.setColumnDefs();
    const attachCol = component.columnDefs.find((col: any) => col.field === 'FileMulti');
    const result = attachCol.cellRenderer(params);
    expect(result).toBe('');
  });

  it('should call isPriorityBackground in icon column cellStyle', () => {
    component.isPriorityBackground = jest.fn();
    const params = { data: {} };
    component.setColumnDefs();
    const iconCol = component.columnDefs.find((col: any) => col.headerName === 'icon');
    iconCol.cellStyle(params);
    expect(component.isPriorityBackground).toHaveBeenCalledWith(params);
  });

  //isPriorityBackground()
  it('should return background color when Priority is 5 and RepType is 027', () => {
    const params = { data: { Priority: '5', RepType: '027' } };
    const result = component.isPriorityBackground(params);
    expect(result).toEqual({ backgroundColor: '#9433ff36' });
  });

  it('should return null when Priority is not 5', () => {
    const params = { data: { Priority: '1', RepType: '027' } };
    const result = component.isPriorityBackground(params);
    expect(result).toBeNull();
  });

});
