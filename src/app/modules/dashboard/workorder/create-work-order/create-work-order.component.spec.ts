import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { CreateWorkOrderComponent } from './create-work-order.component';
import {
  ChangeDetectorRef,
  CUSTOM_ELEMENTS_SCHEMA,
  NO_ERRORS_SCHEMA,
} from '@angular/core';
import { BehaviorSubject, of, Subject, throwError } from 'rxjs';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ManagerService } from '../../../../services/manager.service';
import { CommonUtilitiesService } from '../../../../shared/services/common-utilities.service';
import { ToasterService } from '../../../../shared/services/toaster.service';
import { SweetAlertService } from '../../../../shared/services/sweet-alert.service';
import { ACTIONS, General, Maintactytype, OrderNotifyCode, TabsEnum } from '../../../../shared/enums/common.enums';

describe('CreateWorkOrderComponent', () => {
  let component: CreateWorkOrderComponent;
  let fixture: ComponentFixture<CreateWorkOrderComponent>;

  let managerServiceMock: any;
  let commonUtilitiesServiceMock: any;
  let toasterServiceMock: any;
  let sweetAlertServiceMock: any;
  let routerMock: any;

  beforeEach(async () => {
    managerServiceMock = {
      getEquipment: jest.fn().mockReturnValue(of([])),
      getSubEquipment: jest.fn().mockReturnValue(of([])),
      getCategories: jest.fn().mockReturnValue(of({ results: [] })),
      getRequestType: jest.fn().mockReturnValue(of({ results: [] })),
      getIssueCodeSet: jest.fn().mockReturnValue(of({ results: [] })),
      getCauseCodeSet: jest.fn().mockReturnValue(of({ results: [] })),
      getActivitycodeSet: jest.fn().mockReturnValue(of({ results: [] })),
      getReportedBySet: jest.fn().mockReturnValue(of({ results: [] })),
      getWOStatusCodeSet: jest.fn().mockReturnValue(of({ results: [] })),
      createWorkOrder: jest.fn().mockReturnValue(of({ d: { OrderId: '1234' } })),
      getpartCodeSet: jest.fn().mockReturnValue(of({ results: [] })),
      uploadAttachments: jest.fn() 
    };

    routerMock = {
      navigate: jest.fn(),
      getCurrentNavigation: jest.fn().mockReturnValue({
        extras: { state: { type: 'Create', woType: '028' } },
      }),
      filesSubject: of([]),
    };

    const filesSubjectMock = new BehaviorSubject<any[]>([]);

    commonUtilitiesServiceMock = {
      plantSubject$: of({
        plantInfo: { Plant1: 'Plant1', Name1: 'PlantName' },
      }),
      filesSubject: filesSubjectMock,
      dashboardTabSubject$: of({ tabIndex: { tabIndex: 1 } }),
      convertDate: jest.fn().mockImplementation((date) => date),
      convertDateToCalenderFormate: jest.fn(),
    };

    toasterServiceMock = {
      showSuccess: jest.fn(),
    };

    sweetAlertServiceMock = {
      openConfirmationDialog: jest.fn().mockReturnValue(of('OK')),
      openSuccessDialog: jest.fn(),
      openAttachErrorDialog: jest.fn()
    };

    await TestBed.configureTestingModule({
      imports: [ReactiveFormsModule],
      declarations: [CreateWorkOrderComponent],
      providers: [
        FormBuilder,
        ChangeDetectorRef,
        { provide: Router, useValue: routerMock },
        { provide: ManagerService, useValue: managerServiceMock },
        { provide: CommonUtilitiesService, useValue: commonUtilitiesServiceMock },
        { provide: ToasterService, useValue: toasterServiceMock },
        { provide: SweetAlertService, useValue: sweetAlertServiceMock },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(CreateWorkOrderComponent);
    component = fixture.componentInstance;

    component.cdr = { detectChanges: jest.fn() } as any;

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  //subscribeToTabChanges()
  it('should update woType and defaultType when tabIndex is FD', () => {
    const dashboardTabSubject$ = new BehaviorSubject<any>(null);
    commonUtilitiesServiceMock.dashboardTabSubject$ = dashboardTabSubject$;
    component.subscribeToTabChanges();
    dashboardTabSubject$.next({ tabIndex: TabsEnum.FD });
    expect(component.woType).toBe('028');
    expect(component.defaultType).toBe('Facilities');
  });

  //Setsummarydata()
  it('should patch form and call category and equipment change handlers', () => {
    component.woType = '028';
    component.defaultType = 'Facilities';

    component.categoryList = [
      {
        Codegruppe: 'CAT1',
        __metadata: { id: '', uri: '', type: '' },
        Katalogart: '',
        Code: '',
        Sprache: '',
        Kurztext: '',
        Inaktiv: '',
        Status: '',
        selected: false,
      },
    ];
    component.equipmentList = [
      {
        __metadata: { id: '1', uri: '/api/equipments/1', type: 'Equipment' },
        DESC: 'Pump',
        EQKTX: 'Type A',
        EQUNR: 'EQ123',
        SWERK: 'Plant1',
        TPLNR: 'TPL123',
        selected: false,
      },
    ];
    component.woorderStatusCodes = [
      {
        Status: 'ACTIVE',
        __metadata: { id: '', uri: '', type: '' },
        StatusTxt: '',
        selected: false,
      },
    ];
    component.issueCodes = [
      {
        Code: 'ISSUE001',
        __metadata: { id: '', uri: '', type: '' },
        Katalogart: '',
        Codegruppe: '',
        Sprache: '',
        Kurztext: '',
        Inaktiv: '',
        Status: '',
        selected: false,
      },
    ];
    component.causeCodes = [
      {
        Code: 'CAUSE001',
        __metadata: { id: '', uri: '', type: '' },
        Katalogart: '',
        Codegruppe: '',
        Sprache: '',
        Kurztext: '',
        Inaktiv: '',
        Status: '',
        selected: false,
      },
    ];
    component.activityCodes = [
      {
        Code: 'ACT001',
        __metadata: { id: '', uri: '', type: '' },
        Katalogart: '',
        Codegruppe: '',
        Sprache: '',
        Kurztext: '',
        Inaktiv: '',
        Status: '',
        selected: false,
      },
    ];
    component.reportedBy = [
      {
        RacifId: 'USER01',
        __metadata: { id: '', uri: '', type: '' },
        NameText: '',
        Plant: '',
        selected: false,
      },
    ];
    component.requestType = [
      {
        Code: 'R01',
        __metadata: { id: '', uri: '', type: '' },
        Katalogart: '',
        Codegruppe: '',
        Sprache: '',
        Kurztext: '',
        Inaktiv: '',
        Status: '',
        selected: false,
      },
    ];

    component.woCenter = 'CENTER1';
    component.workOrderForm = component.fb.group({
      previousData: [''],
      interval: [''],
      workOrderType: [''],
      equipment: [''],
      shortDescription: [''],
      wostatus: [[]],
      dateIssueDetected: [''],
      equipWentDown: [''],
      estReturnToService: [''],
      workCenter: [''],
      requestType: [''],
      reportedBy: [''],
      basicSatrtDate: [''],
      basicEndDate: [''],
      issue: [''],
      category: [''],
      priority: [''],
      workOrderCenter: [''],
      cause: [''],
      activity: [''],
      additionalDetails: ['']
    });
  
    component.workorderSummaryData = {
      Category: 'CAT1',
      EquiDescrip: 'EQ_DESC',
      SuperiorEquipNum: '',
      Equipment: 'EQ1',
      LongText: 'Prev Data',
      ShortText: 'STS1',
      WOStatus: 'STS1',
      NotifDateTime: '20250101',
      Eqp_Dwn_Date_time: '20250102',
      Est_Return_Service_Date_Time: '20250103',
      WorkCenter: 'WC',
      Coding: 'RT1',
      ReportedBy: 'RPT1',
      StartDate: '20250104',
      FinishDate: '20250105',
      Issue_Code: 'IC1',
      Priority: 'P1',
      Cause_Code: 'CC1',
      Actvity_Code: 'AC1'
    };
  
    jest.spyOn(component, 'onCategoryChange');
    jest.spyOn(component, 'onEquipmentChange');
    jest.spyOn(component, 'setActivityTypeForWorkOrderType');
    jest.spyOn(commonUtilitiesServiceMock, 'convertDateToCalenderFormate').mockReturnValue('formatted-date');
  
    component.setSummaryData();
  
    expect(component.onCategoryChange).toHaveBeenCalledWith(component.categoryList[0]);
    expect(component.onEquipmentChange).toHaveBeenCalledWith('EQ_DESC');
    expect(component.workOrderForm.get('previousData')?.value).toBe('Prev Data');
    expect(component.workOrderForm.get('shortDescription')?.value).toBe('STS1');
    expect(component.setActivityTypeForWorkOrderType).toHaveBeenCalledWith('028');
  });

  it('should patch form and call category and equipment change handlers diff wo type', () => {
    component.woType = '024';
    component.defaultType = 'Facilities';

    component.categoryList = [
      {
        Codegruppe: 'CAT1',
        __metadata: { id: '', uri: '', type: '' },
        Katalogart: '',
        Code: '',
        Sprache: '',
        Kurztext: '',
        Inaktiv: '',
        Status: '',
        selected: false,
      },
    ];
    component.equipmentList = [
      {
        __metadata: { id: '1', uri: '/api/equipments/1', type: 'Equipment' },
        DESC: 'Pump',
        EQKTX: 'Type A',
        EQUNR: 'EQ1',
        SWERK: 'Plant1',
        TPLNR: 'TPL123',
        selected: false,
      },
    ];
    component.woorderStatusCodes = [
      {
        Status: 'ACTIVE',
        __metadata: { id: '', uri: '', type: '' },
        StatusTxt: '',
        selected: false,
      },
    ];
    component.issueCodes = [
      {
        Code: 'ISSUE001',
        __metadata: { id: '', uri: '', type: '' },
        Katalogart: '',
        Codegruppe: '',
        Sprache: '',
        Kurztext: '',
        Inaktiv: '',
        Status: '',
        selected: false,
      },
    ];
    component.causeCodes = [
      {
        Code: 'CAUSE001',
        __metadata: { id: '', uri: '', type: '' },
        Katalogart: '',
        Codegruppe: '',
        Sprache: '',
        Kurztext: '',
        Inaktiv: '',
        Status: '',
        selected: false,
      },
    ];
    component.activityCodes = [
      {
        Code: 'ACT001',
        __metadata: { id: '', uri: '', type: '' },
        Katalogart: '',
        Codegruppe: '',
        Sprache: '',
        Kurztext: '',
        Inaktiv: '',
        Status: '',
        selected: false,
      },
    ];
    component.reportedBy = [
      {
        RacifId: 'USER01',
        __metadata: { id: '', uri: '', type: '' },
        NameText: '',
        Plant: '',
        selected: false,
      },
    ];
    component.requestType = [
      {
        Code: 'R01',
        __metadata: { id: '', uri: '', type: '' },
        Katalogart: '',
        Codegruppe: '',
        Sprache: '',
        Kurztext: '',
        Inaktiv: '',
        Status: '',
        selected: false,
      },
    ];

    component.woCenter = 'CENTER1';
    component.workOrderForm = component.fb.group({
      previousData: [''],
      interval: [''],
      workOrderType: [''],
      equipment: [''],
      shortDescription: [''],
      wostatus: [[]],
      dateIssueDetected: [''],
      equipWentDown: [''],
      estReturnToService: [''],
      workCenter: [''],
      requestType: [''],
      reportedBy: [''],
      basicSatrtDate: [''],
      basicEndDate: [''],
      issue: [''],
      category: [''],
      priority: [''],
      workOrderCenter: [''],
      cause: [''],
      activity: [''],
      additionalDetails: ['']
    });
  
    component.workorderSummaryData = {
      Category: 'CAT1',
      EquiDescrip: 'EQ_DESC',
      SuperiorEquipNum: '',
      Equipment: 'EQ1',
      LongText: 'Prev Data',
      ShortText: 'STS1',
      WOStatus: 'STS1',
      NotifDateTime: '20250101',
      Eqp_Dwn_Date_time: '20250102',
      Est_Return_Service_Date_Time: '20250103',
      WorkCenter: 'WC',
      Coding: 'RT1',
      ReportedBy: 'RPT1',
      StartDate: '20250104',
      FinishDate: '20250105',
      Issue_Code: 'IC1',
      Priority: 'P1',
      Cause_Code: 'CC1',
      Actvity_Code: 'AC1'
    };
  
    jest.spyOn(component, 'onCategoryChange');
    jest.spyOn(component, 'onEquipmentChange');
    jest.spyOn(component, 'setActivityTypeForWorkOrderType');
    jest.spyOn(commonUtilitiesServiceMock, 'convertDateToCalenderFormate').mockReturnValue('formatted-date');
  
    component.setSummaryData();
  
    expect(component.onCategoryChange).toHaveBeenCalledWith(component.categoryList[0]);
    expect(component.onEquipmentChange).toHaveBeenCalledWith(component.equipmentList[0]);
    expect(component.workOrderForm.get('previousData')?.value).toBe('Prev Data');
    expect(component.workOrderForm.get('shortDescription')?.value).toBe('STS1');
    expect(component.setActivityTypeForWorkOrderType).toHaveBeenCalledWith('024');
  });


  it('should call submit() when createNewWO() is confirmed with "Create" type', () => {
    component.type = General.Create;
    const openConfirmationDialogSpy = jest.spyOn(sweetAlertServiceMock, 'openConfirmationDialog')
      .mockReturnValue(of('OK'));
    const submitSpy = jest.spyOn(component, 'submit');
    component.createNewWO();
    expect(openConfirmationDialogSpy).toHaveBeenCalledWith(
      'Confirmation',
      'Create Work Order?'
    );
    expect(submitSpy).toHaveBeenCalled();
  });

  it('should call submit() when createNewWO() is confirmed with "Update" type', () => {
    component.type = General.Update;
    const openConfirmationDialogSpy = jest
      .spyOn(sweetAlertServiceMock, 'openConfirmationDialog')
      .mockReturnValue(of('OK'));
    const submitSpy = jest.spyOn(component, 'submit');
    component.createNewWO();
    expect(openConfirmationDialogSpy).toHaveBeenCalledWith(
      'Confirmation',
      'Update Work Order?'
    );
    expect(submitSpy).toHaveBeenCalled();
  });

  it('should reset the form if cancelWO() is confirmed and no workorderSummaryData is present', () => {
    const openWarningDialogSpy = jest
      .spyOn(sweetAlertServiceMock, 'openConfirmationDialog')
      .mockReturnValue(of('OK'));
    component.workorderSummaryData = null;
    component.initializeForm = jest.fn();
    component.cancelWO();
    expect(openWarningDialogSpy).toHaveBeenCalledWith(
      'Warning',
      'The changes will get Cleared'
    );
    expect(component.initializeForm).toHaveBeenCalled();
  });

  it('should navigate to /workorder/summary if cancelWO() is confirmed and workorderSummaryData is present', () => {
    jest.spyOn(sweetAlertServiceMock, 'openConfirmationDialog').mockReturnValue(of('OK'));
    component.workorderSummaryData = { OrderId: '12345' };
    component.cancelWO();
    expect(routerMock.navigate).toHaveBeenCalledWith(['/workorder/summary'], {
      state: { workorderNo: '12345' },
    });
  });

  //initializeForm()
  //woType = '020'
  it('should initialize the form with default values', () => {
    component.woType = '020';
    component.defaultType = 'SomeType';
    component.woCenter = 'WC1';
    component.priorityList = [{ label: 'MEDIUM', value: 'M' }];
    component.getPriorityForWorkOrderType = jest.fn().mockReturnValue({ label: 'MEDIUM', value: 'M' });
    component.setActivityTypeForWorkOrderType = jest.fn();
  
    component.initializeForm();
  
    expect(component.workOrderForm).toBeTruthy();
    expect(component.workOrderForm.get('workOrderType')?.value).toBe('SomeType');
    expect(component.workOrderForm.get('priority')?.value).toEqual({ label: 'MEDIUM', value: 'M' });
    expect(component.setActivityTypeForWorkOrderType).toHaveBeenCalledWith('020');
  });

  //woType = '024'
  it('should configure the form for woType 024', () => {
    component.woType = '024';
    component.defaultType = 'Type024';
    component.woCenter = 'WC1';
    component.priorityList = [{ label: 'MEDIUM', value: 'M' }];
    component.getPriorityForWorkOrderType = jest.fn().mockReturnValue({ label: 'MEDIUM', value: 'M' });
  
    component.initializeForm();
  
    expect(component.workOrderForm.get('interval')?.enabled).toBe(true);
    expect(component.workOrderForm.get('interval')?.validator).toBeTruthy();
    expect(component.workOrderForm.get('subEquipment')?.disabled).toBe(true);
    expect(component.workOrderForm.get('equipment')?.value).toBe('');
    expect(component.workOrderForm.get('shortDescription')?.validator).toBeNull();
  });

  //woType = '028'
  it('should configure facilities form for woType 028', () => {
    component.woType = '028';
    component.defaultType = 'Facilities';
    component.plantInfo = { Name1: 'ABC' };
  
    component.initializeForm();
  
    expect(component.equipmentFacility).toBe('FEM-ABC Terminal');
    expect(component.workOrderForm.get('equipment')?.value).toBe('FEM-ABC Terminal');
    expect(component.workOrderForm.get('equipment')?.validator).toBeNull();
    expect(component.workOrderForm.get('shortDescription')?.validator).toBeTruthy();
  });

  //woType = '021'
  it('should set validators for issue and cause for woType 021', () => {
    component.woType = '021';
    component.defaultType = 'SomeType';
  
    component.initializeForm();
  
    expect(component.workOrderForm.get('issue')?.validator).toBeTruthy();
    expect(component.workOrderForm.get('cause')?.validator).toBeTruthy();
    expect(component.workOrderForm.get('basicSatrtDate')?.value).toBeInstanceOf(Date);
  });

  //woType = '020' and '022'
  it.each(['020', '022'])('should require shortDescription for woType %s', (woType) => {
    component.woType = woType;
    component.defaultType = 'TypeA';
  
    component.initializeForm();
  
    expect(component.workOrderForm.get('shortDescription')?.validator).toBeTruthy();
    expect(component.workOrderForm.get('basicEndDate')?.value).toBeInstanceOf(Date);
  });

  it('should set validators for issue and cause for woType 028', () => {
    component.defaultType = '';
    component.woType = 'Facilities';
    component.initializeForm();
    expect(component.workOrderForm.get('workOrderCenter')?.value).toBe('FACILITY');
  });

  //getPriorityForWorkOrderType()
  //woType = '021' or '020' returns VERY HIGH
  it.each(['021', '020'])('should return VERY HIGH priority for woType %s', (woType) => {
    const result = component.getPriorityForWorkOrderType(woType);
    expect(result).toEqual({ value: "1", label: "VERY HIGH" });
  });

  //woType = '024' returns empty string
  it('should return empty string for woType 024', () => {
    const result = component.getPriorityForWorkOrderType('024');
    expect(result).toBe('');
  });

  //woType = '022' | '028' | '031' returns MEDIUM
  it.each(['022', '028', '031'])('should return MEDIUM priority for woType %s', (woType) => {
    const result = component.getPriorityForWorkOrderType(woType);
    expect(result).toEqual({ value: "3", label: "MEDIUM" });
  });

  //Test unknown woType returns MEDIUM by default
  it('should return MEDIUM priority for unknown woType', () => {
    const result = component.getPriorityForWorkOrderType('999');
    expect(result).toEqual({ value: "3", label: "MEDIUM" });
  });

  //setActivityTypeForWorkOrderType()
  describe('setActivityTypeForWorkOrderType', () => {
    it('should set ActivityType and OrderType for Breakdown (021)', () => {
      component.setActivityTypeForWorkOrderType('021');
      expect(component.ActivityType).toBe(Maintactytype.BreakdownCode); // '021'
      expect(component.OrderType).toBe(OrderNotifyCode.RestOrderType); // 'NM02'
    });
  
    it('should set ActivityType and OrderType for Damage (020)', () => {
      component.setActivityTypeForWorkOrderType('020');
      expect(component.ActivityType).toBe(Maintactytype.DamageCode); // '020'
      expect(component.OrderType).toBe(OrderNotifyCode.RestOrderType); // 'NM02'
    });
  
    it('should set ActivityType and OrderType for Preventive (024)', () => {
      component.setActivityTypeForWorkOrderType('024');
      expect(component.ActivityType).toBe(Maintactytype.PreventiveActivityTypeCode); // '024'
      expect(component.OrderType).toBe(OrderNotifyCode.PreventiveOrderType); // 'NM01'
    });
  
    it('should set ActivityType and OrderType for Corrective (022)', () => {
      component.setActivityTypeForWorkOrderType('022');
      expect(component.ActivityType).toBe(Maintactytype.CorrectiveCode); // '022'
      expect(component.OrderType).toBe(OrderNotifyCode.RestOrderType); // 'NM02'
    });
  
    it('should set ActivityType and OrderType for Facility (028)', () => {
      component.setActivityTypeForWorkOrderType('028');
      expect(component.ActivityType).toBe(Maintactytype.FacilityCode); // '028'
      expect(component.OrderType).toBe(OrderNotifyCode.FacilitiesOrderType); // 'NM03'
    });
  
    it('should set ActivityType and OrderType for Daily Inspection (031)', () => {
      component.setActivityTypeForWorkOrderType('031');
      expect(component.ActivityType).toBe(Maintactytype.DailyInspection); // '031'
      expect(component.OrderType).toBe(OrderNotifyCode.InspectorOrderType); // 'NM02'
    });
  
    it('should clear ActivityType and leave OrderType unchanged for unknown type', () => {
      component.OrderType = 'NM01'; // preset to check unchanged state
      component.setActivityTypeForWorkOrderType('999');
      expect(component.ActivityType).toBe('');
      expect(component.OrderType).toBe('NM01'); // OrderType remains unchanged
    });
  });

  //onPriorityChange()
  ['1', '2'].forEach(priorityValue => {
    const today = new Date();
    const nextDate = new Date();
    nextDate.setDate(today.getDate() + 1);
    it(`should set start and end dates to today for priority '${priorityValue}'`, () => {
      component.onPriorityChange({ value: priorityValue });
      expect(component.workOrderForm.get('basicSatrtDate')?.value.toDateString()).toBe(today.toDateString());
      expect(component.workOrderForm.get('basicEndDate')?.value.toDateString()).toBe(today.toDateString());
    });
  });

  ['3', '4', '999'].forEach(priorityValue => {
    const today = new Date();
    const nextDate = new Date();
    nextDate.setDate(today.getDate() + 1);
    it(`should set start date to today and end date to next day for priority '${priorityValue}'`, () => {
      component.onPriorityChange({ value: priorityValue });
      expect(component.workOrderForm.get('basicSatrtDate')?.value.toDateString()).toBe(today.toDateString());
      expect(component.workOrderForm.get('basicEndDate')?.value.toDateString()).toBe(nextDate.toDateString());
    });
  });

  //onWorkOrderTypeChange()
  it('should update woType, defaultType and call dependent methods', () => {
    const selectedWorkOrderType = { key: '021' };
    component.setActivityTypeForWorkOrderType = jest.fn();
    component.initializeForm = jest.fn();

    component.onWorkOrderTypeChange(selectedWorkOrderType);
    expect(component.woType).toBe('021');
    expect(component.defaultType).toEqual({ "key": "021", "text": "Breakdown" });
    expect(component.setActivityTypeForWorkOrderType).toHaveBeenCalledWith(component.woType);
    expect(component.initializeForm).toHaveBeenCalled();
  });

  it('should set defaultType to undefined if no match found', () => {
    const selectedWorkOrderType = { key: '999' };
    component.setActivityTypeForWorkOrderType = jest.fn();
    component.initializeForm = jest.fn();

    component.onWorkOrderTypeChange(selectedWorkOrderType);
    expect(component.woType).toBe('999');
    expect(component.defaultType).toBeUndefined();
    expect(component.setActivityTypeForWorkOrderType).toHaveBeenCalledWith(component.woType);
    expect(component.initializeForm).toHaveBeenCalled();
  });
  

  //onCategoryChange()
  describe('onCategoryChange', () => {

    it('should clear and disable categoryPart when no category is provided', () => {
      component.onCategoryChange(null);
      expect(component.workOrderForm.get('categoryPart')?.disabled).toBe(true);
      expect(component.workOrderForm.get('categoryPart')?.value).toBe(null);
      expect(component.cdr.detectChanges).toHaveBeenCalled();
    });
  
    it('should fetch part codes and enable categoryPart if multiple parts are returned', () => {
      const mockCategory = { Codegruppe: 'CAT1' };
      const mockParts = [{ Code: 'P1' }, { Code: 'P2' }];
      const response = { results: mockParts };
  
      jest.spyOn(managerServiceMock, 'getpartCodeSet').mockReturnValue(of(response));
      
      component.workorderSummaryData = { Part: 'P2' };
      component.onCategoryChange(mockCategory);
      
      expect(component.workOrderForm.get('categoryPart')?.disabled).toBe(false);
      expect(component.workOrderForm.get('categoryPart')?.value).toBe(mockParts[1]);
      expect(component.cdr.detectChanges).toHaveBeenCalled();
    });
  
    it('should disable and clear categoryPart if fewer than 2 parts are returned', () => {
      const mockCategory = { Codegruppe: 'CAT1' };
      const mockParts = [{ Code: 'P1' }];
      const response = { results: mockParts };
      jest.spyOn(managerServiceMock, 'getpartCodeSet').mockReturnValue(of(response));
      
      component.onCategoryChange(mockCategory);
  
      expect(component.workOrderForm.get('categoryPart')?.disabled).toBe(true);
      expect(component.workOrderForm.get('categoryPart')?.value).toBe(null);
      expect(component.cdr.detectChanges).toHaveBeenCalled();
    });
  
    it('should default categoryPartList to [] if response has no results', () => {
      const mockCategory = { Codegruppe: 'CAT1' };
      const response = { results: null };
      jest.spyOn(managerServiceMock, 'getpartCodeSet').mockReturnValue(of(response));
      
      component.onCategoryChange(mockCategory);
  
      expect(component.categoryPartList).toEqual([]);
      expect(component.workOrderForm.get('categoryPart')?.disabled).toBe(true);
      expect(component.workOrderForm.get('categoryPart')?.value).toBe(null);
      expect(component.cdr.detectChanges).toHaveBeenCalled();
    });

  })

  //onEquipmentChange()
  it('should disable subEquipment and clear list when selectedEquipment is null', () => {
    component.subEquipmentList = [{} as any]; // pre-populated to test clearing
    component.onEquipmentChange(null);
    expect(component.workOrderForm.get('subEquipment')?.disabled).toBe(true);
    expect(component.subEquipmentList).toEqual([]);
    expect(component.cdr.detectChanges).toHaveBeenCalled();
  });

  it('should enable subEquipment when multiple sub-equipment are returned', fakeAsync(() => {
    const selectedEquipment = { EQUNR: 'EQ001' };
    const mockSubEquipments = [{ EQUNR: 'EQ001' }, { EQUNR: 'EQ002' }];
    jest.spyOn(managerServiceMock, 'getSubEquipment').mockReturnValue(of(mockSubEquipments));
  
    component.onEquipmentChange(selectedEquipment);
    tick();
  
    expect(component.subEquipmentList).toEqual(mockSubEquipments);
    expect(component.workOrderForm.get('subEquipment')?.enabled).toBe(true);
    expect(component.cdr.detectChanges).toHaveBeenCalled();
  }));

  it('should disable subEquipment when zero or one sub-equipment returned', fakeAsync(() => {
    const selectedEquipment = { EQUNR: 'EQ001' };
    const mockSubEquipments = [{ EQUNR: 'EQ001' }];
    jest.spyOn(managerServiceMock, 'getSubEquipment').mockReturnValue(of(mockSubEquipments));
    component.onEquipmentChange(selectedEquipment);
    tick();
    expect(component.subEquipmentList).toEqual(mockSubEquipments);
    expect(component.workOrderForm.get('subEquipment')?.disabled).toBe(true);
    expect(component.cdr.detectChanges).toHaveBeenCalled();
  }));

  it('should disable subEquipment and clear list on service error', fakeAsync(() => {
    const selectedEquipment = { EQUNR: 'EQ001' };
    jest.spyOn(managerServiceMock, 'getSubEquipment').mockReturnValue(throwError(() => new Error('Service failed')));
    component.onEquipmentChange(selectedEquipment);
    tick();
    expect(component.subEquipmentList).toEqual([]);
    expect(component.workOrderForm.get('subEquipment')?.disabled).toBe(true);
    expect(component.cdr.detectChanges).toHaveBeenCalled();
  }));


  //submit() method
  it('should call initializeWO and mark form as touched if form is invalid', () => {
    component.workOrderForm.get('shortDescription')?.setValue('');
    component.initializeWO = jest.fn();
    component.submit();
    expect(component.initializeWO).toHaveBeenCalled();
    expect(component.workOrderForm.touched).toBe(true);
  });

  it('should submit work order and navigate on success if no images', () => {
    const mockResponse = { d: { OrderId: 'WO123' } };
    managerServiceMock.createWorkOrder.mockReturnValue(of(mockResponse));
    component.images = [];
    component.workorderSummaryData = {
      Category: 'CAT1',
      EquiDescrip: 'EQ_DESC',
      SuperiorEquipNum: '',
      Equipment: 'EQ1',
      LongText: 'Prev Data',
      ShortText: 'STS1',
      WOStatus: 'STS1',
      NotifDateTime: '20250101',
      Eqp_Dwn_Date_time: '20250102',
      Est_Return_Service_Date_Time: '20250103',
      WorkCenter: 'WC',
      Coding: 'RT1',
      ReportedBy: 'RPT1',
      StartDate: '20250104',
      FinishDate: '20250105',
      Issue_Code: 'IC1',
      Priority: 'P1',
      Cause_Code: 'CC1',
      Actvity_Code: 'AC1',
    };

    component.workOrderForm.patchValue({
      workOrderType: ['Facilities'],
      equipment: ['FEM-AUSTELL Terminal'],
      subEquipment: [''],
      interval: [''],
      shortDescription: ['Test'],
      categoryPart: [{ value: '', disabled: false }],
      wostatus: [''],
      dateIssueDetected: [new Date()],
      equipWentDown: ['2'],
      estReturnToService: ['2'],
      workCenter: ['MECHANIC'],
      requestType: [''],
      reportedBy: [''],
      basicSatrtDate: [new Date()],
      basicEndDate: [new Date()],
      issue: [''],
      category: [''],
      priority: [{"key": "024", "text": "Preventive"}],
      workOrderCenter: ['Facilities'],
      cause: [''],
      activity: [''],
      additionalDetails: [''],
      previousData: [''],
    });

    component.submit();

    expect(toasterServiceMock.showSuccess).toHaveBeenCalledWith(
      'Work Order WO123 has been successfully Updated!'
    );
    expect(routerMock.navigate).toHaveBeenCalledWith(['/workorder/summary'], {
      state: { workorderNo: 'WO123' },
    });
  });

  describe('postAttachments()', () => {
    it('should not call uploadAllAttachments when no files are given', () => {
      const spy = jest.spyOn(component, 'uploadAllAttachments');
      component.postAttachments([], {});
      expect(spy).not.toHaveBeenCalled();
    });

    it('should process file and call uploadAllAttachments()', (done) => {
      const mockFile = new Blob(['test-content'], { type: 'text/plain' });
      Object.defineProperty(mockFile, 'name', { value: 'test.txt' });

      // Mock FileReader
      const mockReader = {
        onload: null,
        readAsBinaryString: jest.fn(function () {
          // Simulate async read
          setTimeout(() => {
            this.onload({ currentTarget: { result: 'test-content' } });
          }, 0);
        }),
      };
      (global as any).FileReader = jest.fn(() => mockReader);

      const spy = jest
        .spyOn(component as any, 'uploadAllAttachments')
        .mockImplementation(() => {});

      component.loginUser = 'I'; // Make sure loginUser is set
      component.postAttachments([mockFile], {});

      // Wait for onload and uploadAllAttachments to be triggered
      setTimeout(() => {
        expect(spy).toHaveBeenCalledWith(
          expect.arrayContaining([
            expect.objectContaining({
              FileName: 'I_test.txt',
              FileCont: expect.any(String),
              MimeType: 'text/plain',
            }),
          ]),
          {}
        );
        done();
      }, 10); // slightly more time to ensure async fires
    });
  });
  
    describe('uploadAllAttachments()', () => {
      it('should handle successful upload and show success dialog', fakeAsync(() => {
        const file = {
          FileName: 'I_file.txt',
          MsgType: 'S',
          Message: 'Uploaded',
        };
        const workOrder = { OrderId: '12345', DocKey: 'docKey' };
        managerServiceMock.uploadAttachments.mockReturnValue(
          of({ d: { DoctoFileMulti: { results: [file] } } })
        );

        component.uploadAllAttachments([file], workOrder);

        expect(sweetAlertServiceMock.openSuccessDialog).toHaveBeenCalledWith(
          'Success',
          expect.stringContaining('file.txt Uploaded')
        );
        tick(3000);
        // Fast-forward the timer
        expect(routerMock.navigate).toHaveBeenCalledWith(
          ['/workorder/summary'],
          {
            state: { workorderNo: '12345' },
          }
        );
      }));

      it('should retry failed uploads under retry limit', () => {
        const file = {
          FileName: 'M_file.txt',
          MsgType: 'E',
          Message: 'Failed',
        };
        const workOrder = { OrderId: '12345', DocKey: 'docKey' };
        component.attachmentCount = 1;
        managerServiceMock.uploadAttachments.mockReturnValue(
          of({ d: { DoctoFileMulti: { results: [file] } } })
        );

        const spy = jest
          .spyOn(component, 'postAttachments')
          .mockImplementation(() => {});

        component.uploadAllAttachments([file], workOrder);

        expect(spy).toHaveBeenCalledWith(
          expect.arrayContaining([
            expect.objectContaining({ FileName: 'M_file.txt' }),
          ]),
          workOrder
        );
      });

      it('should show error dialog and handle confirm retry', fakeAsync(() => {
        const file = {
          FileName: 'M_file.txt',
          MsgType: 'E',
          Message: 'Failed',
        };
        const workOrder = { OrderId: '12345', DocKey: 'docKey' };
        component.attachmentCount = 3;
        managerServiceMock.uploadAttachments.mockReturnValue(
          of({ d: { DoctoFileMulti: { results: [file] } } })
        );
        jest
          .spyOn(sweetAlertServiceMock, 'openAttachErrorDialog')
          .mockReturnValue(of(ACTIONS.PROCEED));
        const retrySpy = jest
          .spyOn(component, 'postAttachments')
          .mockImplementation(() => {});
        component.uploadAllAttachments([file], workOrder);

        expect(sweetAlertServiceMock.openAttachErrorDialog).toHaveBeenCalled();
        tick(3000);
        expect(routerMock.navigate).toHaveBeenCalledWith(
          ['/workorder/summary'],
          {
            state: { workorderNo: '12345' },
          }
        );
      }));
    });

    it('should reset images and navigate when user proceeds', () => {
      const workOrderResponse = { OrderId: 'WO123' };
      const files = [
        { FileName: 'I_test.png', MsgType: 'E', Message: 'error' },
      ];
      const filedata: any = [];

      component.failedFiles = [{ FileName: 'I_test.png' }];
      component.attachmentCount = 3;

      // Mocking the service response
      const uploadResponse = {
        d: {
          DoctoFileMulti: {
            results: files,
          },
        },
      };

      jest
        .spyOn(managerServiceMock, 'uploadAttachments')
        .mockReturnValue(of(uploadResponse));
      jest
        .spyOn(sweetAlertServiceMock, 'openAttachErrorDialog')
        .mockReturnValue(of(ACTIONS.PROCEED));
      const resetSpy = jest
        .spyOn(component, 'resetImages')
        .mockImplementation();
      const navigateSpy = jest
        .spyOn(routerMock, 'navigate')
        .mockImplementation();

      component.uploadAllAttachments(filedata, workOrderResponse);

      expect(resetSpy).toHaveBeenCalledWith([]);
      expect(navigateSpy).toHaveBeenCalledWith(['/workorder/summary'], {
        state: { workorderNo: 'WO123' },
      });
    });

    it('should retry failed file uploads when user does not proceed', () => {
      const workOrderResponse = { OrderId: 'WO123' };
      const files = [
        { FileName: 'I_test.png', MsgType: 'E', Message: 'error' },
      ];
      const filedata: any = [];

      component.failedFiles = [{ FileName: 'I_test.png' }];
      component.attachmentCount = 3;

      const uploadResponse = {
        d: {
          DoctoFileMulti: {
            results: files,
          },
        },
      };

      jest
        .spyOn(managerServiceMock, 'uploadAttachments')
        .mockReturnValue(of(uploadResponse));
      jest
        .spyOn(sweetAlertServiceMock, 'openAttachErrorDialog')
        .mockReturnValue(of('CANCEL'));
      const retrySpy = jest
        .spyOn(component, 'postAttachments')
        .mockImplementation();

      component.uploadAllAttachments(filedata, workOrderResponse);

      expect(component.fileArray).toEqual(files);
      expect(retrySpy).toHaveBeenCalledWith(files, workOrderResponse);
    });

    it('should call filesSubject.next with new files', () => {
      const newFiles = [{ name: 'test1.png' }, { name: 'test2.jpg' }];
      const nextSpy = jest.spyOn(
        commonUtilitiesServiceMock.filesSubject,
        'next'
      );
      component.utils = commonUtilitiesServiceMock as any;
      component.resetImages(newFiles);
      expect(nextSpy).toHaveBeenCalledWith(newFiles);
    });

    //Constructor
    it('should set defaultType to "Facilities" when woType is 028', () => {
      routerMock.getCurrentNavigation.mockReturnValue({
        extras: {
          state: {
            type: 'Update',
            woType: '028',
            workorderSummary: { id: 123 }
          }
        }
      });
  
      const comp = new CreateWorkOrderComponent(
        component.fb,
        routerMock,
        component['managerService'],
        component.utils,
        component.cdr,
        component['toasterService'],
        component['sweetAlertService']
      );
  
      expect(comp.type).toBe('Update');
      expect(comp.woType).toBe('028');
      expect(comp.defaultType).toBe('Facilities');
      expect(comp.workorderSummaryData).toEqual({ id: 123 });
    });
  
    it('should set defaultType to "Daily Inspection Defect" when woType is 031', () => {
      routerMock.getCurrentNavigation.mockReturnValue({
        extras: {
          state: { woType: '031' }
        }
      });
  
      const comp = new CreateWorkOrderComponent(
        component.fb,
        routerMock,
        component['managerService'],
        component.utils,
        component.cdr,
        component['toasterService'],
        component['sweetAlertService']
      );
  
      expect(comp.defaultType).toBe('Daily Inspection Defect');
    });
  
    it('should find defaultType from workOrderTypeList when woType exists (e.g., 022)', () => {
      routerMock.getCurrentNavigation.mockReturnValue({
        extras: {
          state: { woType: '022' }
        }
      });
  
      const comp = new CreateWorkOrderComponent(
        component.fb,
        routerMock,
        component['managerService'],
        component.utils,
        component.cdr,
        component['toasterService'],
        component['sweetAlertService']
      );
  
      expect(comp.defaultType).toEqual({ key: '022', text: 'Corrective' });
    });
  
    it('should fallback to second item in workOrderTypeList if woType not found', () => {
      routerMock.getCurrentNavigation.mockReturnValue({
        extras: {
          state: { woType: '999' } // Not in list
        }
      });
  
      const comp = new CreateWorkOrderComponent(
        component.fb,
        routerMock,
        component['managerService'],
        component.utils,
        component.cdr,
        component['toasterService'],
        component['sweetAlertService']
      );
  
      expect(comp.defaultType).toEqual(component.workOrderTypeList[1]); // 'Corrective'
    });
  
    it('should fallback to defaults when no state is present', () => {
      routerMock.getCurrentNavigation.mockReturnValue(undefined);
  
      const comp = new CreateWorkOrderComponent(
        component.fb,
        routerMock,
        component['managerService'],
        component.utils,
        component.cdr,
        component['toasterService'],
        component['sweetAlertService']
      );
  
      expect(comp.type).toBe(General.Create);
      expect(comp.woType).toBe('022');
      expect(comp.defaultType).toEqual(component.workOrderTypeList[1]); // 'Corrective'
    });

});
