import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EquipmentStatusUpdateComponent } from './equipment-status-update.component';
import { Router } from '@angular/router';
import { CommonUtilitiesService } from '../../../shared/services/common-utilities.service';
import { ManagerService } from '../../../services/manager.service';
import { SweetAlertService } from '../../../shared/services/sweet-alert.service';
import { ToasterService } from '../../../shared/services/toaster.service';
import { of } from 'rxjs';
import { FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { format } from 'date-fns';
import { ACTIONS, DATE_FORMATS, DAYJS_DATE_FORMATS, General, Maintactytype, OrderNotifyCode, OrderPriority, StatusType } from '../../../shared/enums/common.enums';
import { TEqpLongTxtSet } from '../../../shared/models/equipmetStatusLongText.interface';
import moment from 'moment';
import { WorkOrder, WorkOrderHeadToItem } from '../../../shared/models/equipmentStatus.interface';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from '@angular/core';

// Mock service responses
const mockSubStatusData = {
  d: {
    results: [
      { CATEGORY: 'Category1', STATUS: '1', STATUSTXT: 'Active' },
      { CATEGORY: 'Category2', STATUS: '2', STATUSTXT: 'Inactive' },
    ],
  },
};

const mockStatusListData = {
  d: {
    results: [
      { STATUS: '1', STATUSTXT: 'Active' },
      { STATUS: '2', STATUSTXT: 'Inactive' },
    ],
  },
};

const mockLongtextData: TEqpLongTxtSet = {
  d: {
    __metadata: { id: '1', uri: 'test', type: 'test' },
    WERKS: 'plant123',
    EQUNR: 'eq123',
    NEWLONGTXT: 'This is a mock long text for the equipment.',
  },
};

const mockApiResponse = {
  ActivityCode: '100',
  Est_Eqp_Ret_Date_Time: '2025-01-31T15:53',
  Equipment: 'EQ123',
  FinishDate: '20250131',
  LocWkCtr: 'LOC001',
  Maintplant: 'PLANT001',
  NotifDateTime: '2025-01-31T10:00',
  OrderId: 'WO123456',
  Priority: 'High',
  ShortText: 'Test Work Order',
  StartDate: '20250130',
  WOStatus: 'Open',
  Actvity_Code: 'A1',
  Actvity_Group: 'AG1',
  Cause_Code: 'C1',
  Cause_Group: 'CG1',
  Issue_Group: 'IG1',
  Issue_Code: 'IC1',
  Category: 'CAT1',
  Part: 'P1',
};

describe('EquipmentStatusUpdateComponent', () => {
  let component: EquipmentStatusUpdateComponent;
  let fixture: ComponentFixture<EquipmentStatusUpdateComponent>;

  // Mocks
  let mockRouter: Partial<Router>;
  let mockUtils: Partial<CommonUtilitiesService>;
  let mockManagerService: Partial<ManagerService>;
  let mockSweetAlertService: { openConfirmationDialog: jest.Mock };
  let mockToasterService: Partial<ToasterService>;

  beforeEach(async () => {

    mockRouter = {
      navigate: jest.fn(),
      getCurrentNavigation: jest.fn().mockReturnValue({
        extras: {
          state: { equipmentStatus: { STATUS: 'AVLB', AUFNR: '12345' } },
        },
      }),
    };

    mockUtils = {
      plantSubject$: of({ plantInfo: { Plant1: 'TestPlant' } }),
      convertDateToCalenderFormate: jest.fn().mockReturnValue('2024-01-01'),
      convertDate: jest.fn((date) => `converted-${date}`),
    };

    mockManagerService = {
      getEquipmentSubStatusData: jest.fn().mockReturnValue(of({ d: { results: [] } })),
      equipmentStatusListData: jest.fn().mockReturnValue(of({ d: { results: [] } })),
      getEquipmentStatusMoreData: jest.fn().mockReturnValue(of({ d: { NEWLONGTXT: 'Test' } })),
      updateEquipmentStatus: jest.fn().mockReturnValue(of({})),
      EquipmentStatusBackDate: jest.fn().mockReturnValue(of({})),
      createWorkOrder: jest.fn().mockReturnValue(of({ d: { OrderId: '1234' } })),
      equipmentStatusList: jest.fn().mockReturnValue(of({}))
    };

    mockSweetAlertService = {
      openConfirmationDialog: jest.fn().mockReturnValue(of('OK')),
    };

    mockToasterService = {
      showSuccess: jest.fn(),
    };

    await TestBed.configureTestingModule({
      declarations: [EquipmentStatusUpdateComponent],
      providers: [
        { provide: Router, useValue: mockRouter },
        { provide: CommonUtilitiesService, useValue: mockUtils },
        { provide: ManagerService, useValue: mockManagerService },
        { provide: SweetAlertService, useValue: mockSweetAlertService },
        { provide: ToasterService, useValue: mockToasterService },
      ],
      imports: [ReactiveFormsModule, FormsModule],
      schemas: [NO_ERRORS_SCHEMA, CUSTOM_ELEMENTS_SCHEMA]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(EquipmentStatusUpdateComponent);
    component = fixture.componentInstance;

    // Mock the service methods
    (mockManagerService.getEquipmentSubStatusData as jest.Mock).mockReturnValue(of(mockSubStatusData));
    (mockManagerService.equipmentStatusListData as jest.Mock).mockReturnValue(of(mockStatusListData));
    (mockManagerService.getEquipmentStatusMoreData as jest.Mock).mockReturnValue(of(mockLongtextData));

    // Mock the backDateEvent method
    jest.spyOn(component, 'backDateEvent').mockImplementation(() => {});

    fixture.detectChanges();

  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });


  it('should initialize the form correctly', () => {
    expect(component.equipmentStatusForm).toBeDefined();
    expect(component.equipmentStatusForm.controls['status']).toBeDefined();
    expect(component.equipmentStatusForm.controls['subStatus']).toBeDefined();
  });

  it('should handle saveEquipmentStatus correctly', () => {
    jest.spyOn(component, 'updateEquipStatus');
    component.equipmentStatusForm.patchValue({ status: 'AVLB' });
    component.saveEquipmentStatus();
    expect(component.updateEquipStatus).toHaveBeenCalled();
  });

  it('should navigate to /equipmentstatus when cancel() is called', () => {
    component.cancel();
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/equipmentstatus']);
  });

  //initializeForm()
  it('should initialize the form with default values when isBackDate is false', () => {
    component.isBackDate = false;
    component.previousData = 'someData';
    component.minFromDate = '2024-01-01';
    component.minReturnDate = '2024-01-02';

    component.initializeForm();
    expect(component.equipmentStatusForm.value).toEqual({
      status: '',
      subStatus: '',
      begdtTime: '2024-01-01',
      exrdtTime: '2024-01-02',
      reason: '',
      previousData: 'someData',
    });
  });

  it('should use selectedStatus when provided', () => {
    component.isBackDate = false;
    component.initializeForm('Active');
    expect(component.equipmentStatusForm.value.status).toBe('Active');
  });

  it('should set subStatus as required if isStatusAvailable is false', () => {
    component.isBackDate = false;
    component.isStatusAvailable = false;
    component.initializeForm();
    const control = component.equipmentStatusForm.get('subStatus');
    expect(control?.validator).toBeTruthy();
    expect(control?.hasValidator(Validators.required)).toBe(true);
  });

  it('should call backDateEvent when isBackDate is true', () => {
    jest.spyOn(component, 'backDateEvent');
    component.isBackDate = true;
    component.initializeForm();
    expect(component.backDateEvent).toHaveBeenCalled();
  });


  //fetchEquipmentStatusData()
  it('should update statusSubOptions and statusList with fetched data', () => {
    component.plantId = 'somePlantId';
    component.equipmentStatus = { EQUNR: 'equipment1', SUBSTATUS: '' };

    component.fetchEquipmentStatusData();

    // Expect the statusSubOptions and statusList to be updated correctly
    expect(component.statusSubOptions).toEqual([
      { STATUS: '1', STATUSTXT: 'Active' },
      { STATUS: '2', STATUSTXT: 'Inactive' },
    ]);

    expect(component.statusList).toEqual([
      { STATUS: '1', STATUSTXT: 'Active' },
      { STATUS: '2', STATUSTXT: 'Inactive' },
    ]);
  });

  it('should call fetchEquipmentStatusData when plantId is set', () => {
    jest.spyOn(component as any, 'fetchEquipmentStatusData');
    component.plantId = 'TestPlant';
    component['fetchEquipmentStatusData']();
    expect(component['fetchEquipmentStatusData']).toHaveBeenCalled();
  });

  it('should call backDateEvent if isBackDate is true', () => {
    component.isBackDate = true;
    const backDateEventSpy = jest.spyOn(component, 'backDateEvent');
    component.fetchEquipmentStatusData();
    expect(backDateEventSpy).toHaveBeenCalled();
  });

  it('should call setEquipmentStatus if isBackDate is false', () => {
    component.isBackDate = false;
    component.equipmentStatus = { EQUNR: 'equipment1', SUBSTATUS: '1' };
    const setEquipmentStatusSpy = jest.spyOn(component, 'setEquipmentStatus');
    component.fetchEquipmentStatusData();
    expect(setEquipmentStatusSpy).toHaveBeenCalledWith(component.equipmentStatus);
  });

  xit('should shift statusList and call backDateEvent if isBackDate is true', () => {
    component.isBackDate = true;
    component.statusList = ['Status1', 'Status2'];
    component.setEquipmentStatus();
    expect(component.backDateEvent).toHaveBeenCalled();
    expect(component.statusList.length).toBe(1);  // One item should be shifted
    expect(component.statusList[0]).toBe('Status2');
  });


  //fromApiResponse()
  it('should create a WorkOrder instance correctly', () => {

    const workOrder = component.fromApiResponse(mockApiResponse);

    expect(workOrder.ActivityType).toBe(mockApiResponse.ActivityCode);
    expect(workOrder.EndmlfnDateTime).toBe(mockApiResponse.Est_Eqp_Ret_Date_Time);
    expect(workOrder.Equipment).toBe(mockApiResponse.Equipment);
    expect(workOrder.FinishDate).toBe('2025-01-31');
    expect(workOrder.LocWkCtr).toBe(mockApiResponse.LocWkCtr);
    expect(workOrder.Maintplant).toBe(mockApiResponse.Maintplant);
    expect(workOrder.NotifDateTime).toBe(mockApiResponse.NotifDateTime);
    expect(workOrder.OrderId).toBe(mockApiResponse.OrderId);
    expect(workOrder.Priority).toBe(mockApiResponse.Priority);
    expect(workOrder.ShortText).toBe(mockApiResponse.ShortText);
    expect(workOrder.StartDate).toBe('2025-01-30');
    expect(workOrder.StrmlfnDateTime).toBe(mockApiResponse.NotifDateTime);
    expect(workOrder.WOStatus).toBe(mockApiResponse.WOStatus);
  });

  it('should set default values when optional properties are missing', () => {
    const modifiedApiResponse = { ...mockApiResponse };
    modifiedApiResponse.ActivityCode = undefined as unknown as string;
    modifiedApiResponse.LocWkCtr = undefined as unknown as string;

    const workOrder = component.fromApiResponse(modifiedApiResponse);
    expect(workOrder.ActivityType).toBe('022'); // Default ActivityCode
    expect(workOrder.LocWkCtr).toBe(General.MechUser); // Default LocWkCtr
  });

  it('should correctly format StartDate and FinishDate', () => {
    const workOrder = component.fromApiResponse(mockApiResponse);
    expect(workOrder.StartDate).toBe('2025-01-30');
    expect(workOrder.FinishDate).toBe('2025-01-31');
  });

  it('should initialize WOHeadertoWOOperation properly', () => {
    const workOrder = component.fromApiResponse(mockApiResponse);
    expect(workOrder.WOHeadertoWOOperation).toHaveLength(1);
    expect(workOrder.WOHeadertoWOOperation[0]).toBeInstanceOf(WorkOrderHeadToItem);
    expect(workOrder.WOHeadertoWOOperation[0].ActCode).toBe(mockApiResponse.Actvity_Code);
    expect(workOrder.WOHeadertoWOOperation[0].ActCodegrp).toBe(mockApiResponse.Actvity_Group);
    expect(workOrder.WOHeadertoWOOperation[0].CauseCode).toBe(mockApiResponse.Cause_Code);
    expect(workOrder.WOHeadertoWOOperation[0].CauseCodegrp).toBe(mockApiResponse.Cause_Group);
    expect(workOrder.WOHeadertoWOOperation[0].DCodegrp).toBe(mockApiResponse.Issue_Group);
    expect(workOrder.WOHeadertoWOOperation[0].Dcode).toBe(mockApiResponse.Issue_Code);
    expect(workOrder.WOHeadertoWOOperation[0].DlCodegrp).toBe(mockApiResponse.Category);
    expect(workOrder.WOHeadertoWOOperation[0].Dlcode).toBe(mockApiResponse.Part);
    expect(workOrder.WOHeadertoWOOperation[0].Orderid).toBe(mockApiResponse.OrderId);
  });

  //saveEquipmentStatus()
  it('should open confirmation dialog and call generateWorkorderData + createWO if confirmed', () => {
    const openConfirmationDialogSpy = jest.spyOn(mockSweetAlertService, 'openConfirmationDialog').mockReturnValue(of('OK'));
    component.generateWorkorderData = jest.fn();
    component.createWO = jest.fn();
    component.submitEquipmentStatus = jest.fn();
    component.updateEquipStatus = jest.fn();

    component.isStatusAvailable = false;
    component.isStatusLimited = false;
    component.workOrderId = '';
    component.isBackDate = false;
    
    component.saveEquipmentStatus();

    expect(component.generateWorkorderData).toHaveBeenCalled();
    expect(component.createWO).toHaveBeenCalled();
    expect(component.submitEquipmentStatus).not.toHaveBeenCalled();
    expect(component.updateEquipStatus).not.toHaveBeenCalled();
  });

  it('should open confirmation dialog and call submitEquipmentStatus if not confirmed', () => {
    const openConfirmationDialogSpy = jest.spyOn(mockSweetAlertService, 'openConfirmationDialog').mockReturnValue(of(ACTIONS.CANCEL));
    component.generateWorkorderData = jest.fn();
    component.createWO = jest.fn();
    component.submitEquipmentStatus = jest.fn();
    component.updateEquipStatus = jest.fn();

    component.isStatusAvailable = false;
    component.isStatusLimited = false;
    component.workOrderId = '';
    component.isBackDate = false;

    component.saveEquipmentStatus();

    expect(component.generateWorkorderData).not.toHaveBeenCalled();
    expect(component.createWO).not.toHaveBeenCalled();
    expect(component.submitEquipmentStatus).toHaveBeenCalled();
    expect(component.updateEquipStatus).not.toHaveBeenCalled();
  });

 //updateEquipStatus
 it('should not proceed if form is invalid', () => {
   component.equipmentStatusForm?.get('status')?.setValue('');
   const openConfirmationDialogSpy = jest.spyOn(mockSweetAlertService, 'openConfirmationDialog');
   component.updateEquipStatus();
   expect(openConfirmationDialogSpy).not.toHaveBeenCalled();
 });

 it('should call createWO and submitEquipmentStatus if AUFNR exists and not back date', () => {
    component.equipmentStatus = { AUFNR: '123', STATUS: 'OLD' };
    component.isBackDate = false;
    const openConfirmationDialogSpy = jest.spyOn(mockSweetAlertService, 'openConfirmationDialog').mockReturnValue(of(ACTIONS.OK));
    component.createWO = jest.fn();
    component.submitEquipmentStatus = jest.fn();
    component.equipmentStatusForm = component.fb.group({
      status: ['NEW'], 
      subStatus: [''],
      begdtTime: ['2024-05-12'],
      exrdtTime: ['2024-05-13'],
      reason: [''],
      previousData: ['previousData'],
    });

    component.updateEquipStatus();

    expect(openConfirmationDialogSpy).toHaveBeenCalledWith('Confirmation', 'Update the Equipment Status?');
    expect(component.createWO).toHaveBeenCalled();
    expect(component.submitEquipmentStatus).toHaveBeenCalled();
  });

  it('should call createWO only if status is different, status is not available or limited and not back date', () => {
    component.equipmentStatus = { STATUS: 'OLD' };
    component.isBackDate = false;
    component.isStatusAvailable = false;
    component.isStatusLimited = false;
    component.equipmentStatusForm = component.fb.group({
      status: ['NEW'], 
      subStatus: [''],
      begdtTime: ['2024-05-12'],
      exrdtTime: ['2024-05-13'],
      reason: [''],
      previousData: ['previousData'],
    });
    jest.spyOn(mockSweetAlertService, 'openConfirmationDialog').mockReturnValue(of(ACTIONS.OK));
    component.createWO = jest.fn();
    component.submitEquipmentStatus = jest.fn();
    component.updateEquipStatus();

    expect(component.createWO).toHaveBeenCalled();
    expect(component.submitEquipmentStatus).not.toHaveBeenCalled();
  });

  it('should call submitEquipmentStatus if back date or no AUFNR and conditions not met', () => {
    component.equipmentStatus = { STATUS: 'OLD' };
    component.isBackDate = true;
    const openConfirmationDialogSpy = jest.spyOn(mockSweetAlertService, 'openConfirmationDialog').mockReturnValue(of(ACTIONS.OK));
    component.equipmentStatusForm = component.fb.group({
      status: ['NEW'], 
      subStatus: [''],
      begdtTime: ['2024-05-12'],
      exrdtTime: ['2024-05-13'],
      reason: [''],
      previousData: ['previousData'],
    });
    component.createWO = jest.fn();
    component.submitEquipmentStatus = jest.fn();
    component.updateEquipStatus();

    expect(component.createWO).not.toHaveBeenCalled();
    expect(component.submitEquipmentStatus).toHaveBeenCalled();
    expect(openConfirmationDialogSpy).toHaveBeenCalledWith('Confirmation', 'Update the Equipment Status of Back Date event?');
  });

  it('should do nothing if user cancels confirmation', () => {
    component.equipmentStatus = { AUFNR: '123', STATUS: 'OLD' };
    component.isBackDate = false;
    jest.spyOn(mockSweetAlertService, 'openConfirmationDialog').mockReturnValue(of(ACTIONS.CANCEL));
    component.equipmentStatusForm = component.fb.group({
      status: ['NEW'], 
      subStatus: [''],
      begdtTime: ['2024-05-12'],
      exrdtTime: ['2024-05-13'],
      reason: [''],
      previousData: ['previousData'],
    });
    component.createWO = jest.fn();
    component.submitEquipmentStatus = jest.fn();
    component.updateEquipStatus();
    expect(component.createWO).not.toHaveBeenCalled();
    expect(component.submitEquipmentStatus).not.toHaveBeenCalled();
  });

  it('should generate work order with correct values and call getActivityType', () => {

    component.plantId = 'PLANT123';
    component.equipmentStatus = {
      EQUNR: 'EQ123',
      BEGDTTIME: '2024-05-01T08:00:00',
      EXRDTTIME: '2024-05-02T18:00:00',
      REASON: 'Equipment breakdown'
    };

    component.equipmentStatusForm = {
      controls: {
        begdtTime: { value: '2024-05-10' },
        exrdtTime: { value: '2024-05-11' },
        reason: { value: 'Urgent maintenance needed' },
        status: ['NEW'], 
      }
    } as any;

    component.getActivityType = jest.fn();

    component.generateWorkorderData();

    expect(component.workOrder.Maintplant).toBe('PLANT123');
    expect(component.workOrder.Equipment).toBe('EQ123');
    expect(component.workOrder.StrmlfnDateTime).toBe('converted-2024-05-10');
    expect(component.workOrder.EndmlfnDateTime).toBe('converted-2024-05-11');
    expect(component.workOrder.NewLongText).toBe('Urgent maintenance needed');
    expect(component.workOrder.ShortText).toBe('Urgent maintenance needed'.slice(0, 40));

    expect(component.workOrder.StartDate).toBe(format(new Date(), 'yyyy-MM-dd'));
    expect(component.workOrder.LocWkCtr).toBe(General.MechUser);
    expect(component.workOrder.WOHeadertoWOOperation.length).toBe(1);
    expect(component.workOrder.WOHeadertoWOOperation[0]).toBeInstanceOf(WorkOrderHeadToItem);
    expect(component.workOrder.Reportedby).toBe('');
    expect(component.getActivityType).toHaveBeenCalled();
  });

  it('should update workOrder, call createWorkOrder, and call submitEquipmentStatus with returned OrderId', () => {
    (mockManagerService.createWorkOrder as jest.Mock).mockReturnValue(of({ d: { OrderId: 'WO123' } }));
    component.equipmentStatusForm = {
      controls: {
        reason: { value: 'Updated reason from form' }
      }
    } as any;

    component.equipmentStatus = { EQUNR: 'EQ123' };

    component.workOrder = {
      NewLongText: 'Old reason',
      Equipment: ''
    } as any;

    component.submitEquipmentStatus = jest.fn();
    
    component.createWO();
    expect(component.workOrder.NewLongText).toBe('Updated reason from form');
    expect(component.workOrder.Equipment).toBe('EQ123');
    expect(mockManagerService.createWorkOrder).toHaveBeenCalledWith(component.workOrder);
    expect(component.submitEquipmentStatus).toHaveBeenCalledWith('WO123');
  });

  //updateEquipmentStatus()
  it('should return early if form is invalid', () => {
    component.equipmentStatusForm?.get('status')?.setValue('');
   const openConfirmationDialogSpy = jest.spyOn(mockSweetAlertService, 'openConfirmationDialog');
   component.updateEquipStatus();
   expect(openConfirmationDialogSpy).not.toHaveBeenCalled();
  });

  it('should show confirmation dialog and call submitEquipmentStatus when user confirms', () => {
    // Mock form valid
    component.equipmentStatusForm = component.fb.group({
      status: ['NEW'], 
      subStatus: [''],
      begdtTime: ['2024-05-12'],
      exrdtTime: ['2024-05-13'],
      reason: [''],
      previousData: ['previousData'],
    });

    // Mock dialog returning OK
    const openConfirmationDialogSpy = jest.spyOn(mockSweetAlertService, 'openConfirmationDialog').mockReturnValue(of(ACTIONS.OK));
    component.submitEquipmentStatus = jest.fn();
    component.updateEquipmentStatus();

    expect(openConfirmationDialogSpy).toHaveBeenCalledWith('Confirmation', 'Update the Equipment Status?');
    expect(component.submitEquipmentStatus).toHaveBeenCalled();
  });

  //getActivityType method()
  it('should set ActivityType and Priority for BreakdownShort', () => {
    component.equipmentStatusForm.controls['status'].setValue({ STATUS: StatusType.BreakdownShort });
    component.workOrder = new WorkOrder();
    component.getActivityType();

    expect(component.workOrder.ActivityType).toBe(Maintactytype.BreakdownCode);
    expect(component.workOrder.Priority).toBe(OrderPriority.ONE);
  });

  it('should set ActivityType and Priority for DamageShort', () => {
    component.equipmentStatusForm.controls['status'].setValue({ STATUS: StatusType.DamageShort });
    component.workOrder = new WorkOrder();
    component.getActivityType();

    expect(component.workOrder.ActivityType).toBe(Maintactytype.DamageCode);
    expect(component.workOrder.Priority).toBe(OrderPriority.ONE);
  });

  it('should set ActivityType and Priority for CorrectiveShort', () => {
    component.equipmentStatusForm.controls['status'].setValue({ STATUS: StatusType.CorrectiveShort });
    component.workOrder = new WorkOrder();
    component.getActivityType();

    expect(component.workOrder.ActivityType).toBe(Maintactytype.CorrectiveCode);
    expect(component.workOrder.Priority).toBe(OrderPriority.THREE);
  });

  it('should set all properties for PreventiveShort', () => {
    component.equipmentStatusForm.controls['status'].setValue({ STATUS: StatusType.PreventiveShort });
    component.workOrder = new WorkOrder();
    component.getActivityType();

    expect(component.workOrder.ActivityType).toBe(Maintactytype.PreventiveActivityTypeCode);
    expect(component.workOrder.Priority).toBe(OrderPriority.THREE);
    expect(component.workOrder.OrderType).toBe(OrderNotifyCode.PreventiveOrderType);
    expect(component.workOrder.ShortText).toBe(General.WODefaultIntervalValue);
  });

  describe('dateValidationBegdt', () => {
    it('should set maxFromDate and begdtTime value', () => {
      component.equipmentStatusForm.controls['status'].setValue('XYZ');
      component.dateValidationBegdt('2024-05-12');
      expect(component.maxFromDate).toBe('2024-05-12');
      expect(component.equipmentStatusForm.controls['begdtTime'].value).toBe('2024-05-12');
    });

    it('should update minReturnDate if status is not AVLB', () => {
      component.equipmentStatusForm.controls['status'].setValue('XYZ')
      component.equipmentStatusForm.controls['begdtTime'].setValue('2024-05-12');
      component.dateValidationBegdt('2024-05-12');
      expect(component.minReturnDate).toBe('2024-05-12');
    });
  });

  describe('dateValidationExrdt', () => {
    it('should set exrdtTime value', () => {
      component.dateValidationExrdt('2024-05-15');
      expect(component.equipmentStatusForm.controls['exrdtTime'].value).toBe('2024-05-15');
    });
  });

  //backDateEvent()
  xit('should set all relevant properties correctly', () => {
    component.equipmentStatus = {
      BEGDTTIME: '2025-05-12T10:00:00'
    };

    component.backDateEvent();

    expect(component.OldFromDate).toContain('2025-05-12');
    // expect(component.equipmentStatusForm.reset).toHaveBeenCalledWith({
    //   status: '',
    //   subStatus: [],
    //   begdtTime: 'formatted-2025-05-12T10:00:00',
    //   exrdtTime: 'formatted-2025-05-12T10:00:00',
    //   reason: '',
    // });

    expect(component.isBackDate).toBe(true);

    const expectedFormattedPastDate = format(new Date('2000-01-01'), DAYJS_DATE_FORMATS.DATE_ISO_TIME_FORMATE);

    expect(component.minFromDate).toBe(expectedFormattedPastDate);
    expect(component.minReturnDate).toBe(expectedFormattedPastDate);
    expect(component.maxFromDate).toContain('formatted-2025-05-12');
    expect(component.maxReturnDate).toContain('formatted-2025-05-12');

    expect(component.isStatusAvailable).toBe(false);
    expect(component.isStatusLimited).toBe(false);
  });


  xit('should call updateEquipmentStatus and show success message when isBackDate is false and no workOrderId', () => {
    // Mocks & setup
    const mockUpdateEquipmentStatus = jest.fn().mockReturnValue(of({}));
    const mockShowSuccess = jest.fn();
    const mockNavigate = jest.fn();
    const mockConvertDate = jest.fn().mockImplementation(val => 'converted-' + val);

    const equipmentStatusFormMock: any = {
      controls: {
        status: { value: { STATUS: 'AVLB' } },
        subStatus: { value: [] },
        reason: { value: 'Test Reason' }
      },
      value: {
        begdtTime: '2024-05-12T15:35',
        exrdtTime: '2025-05-12T15:35',
        reason: 'Test Reason'
      }
    };
  
    const component: any = {
      equipmentStatusForm: equipmentStatusFormMock,
      equipmentStatus: {
        EQUNR: 'E001',
        EQKTX: 'Equipment Desc',
        BEGDTTIME: '2024-05-12T15:35',
        EXRDTTIME: '2025-05-12T15:35',
        STATUS: 'AVLB',
        AUFNR: '' // No work order id
      },
      plantId: 'PL001',
      isBackDate: false,
      utils: { convertDate: mockConvertDate },
      services: {
        updateEquipmentStatus: mockUpdateEquipmentStatus
      },
      toasterService: { showSuccess: mockShowSuccess },
      router: { navigate: mockNavigate }
    };
    
    component.submitEquipmentStatus();

    expect(mockManagerService.updateEquipmentStatus).toHaveBeenCalledWith(expect.objectContaining({
      WERKS: 'PL001',
      EqpStHdToEqpAvlStatus: expect.any(Array)
    }));

    expect(mockToasterService.showSuccess).toHaveBeenCalledWith('The Equipment status is successfully updated');
    expect(mockManagerService.equipmentStatusList).toHaveBeenCalledWith('PL001');
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/equipmentstatus']);
  });

});
