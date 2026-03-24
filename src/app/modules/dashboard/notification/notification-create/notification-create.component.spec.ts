import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NotificationCreateComponent } from './notification-create.component';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ManagerService } from '../../../../services/manager.service';
import { CommonUtilitiesService } from '../../../../shared/services/common-utilities.service';
import { ToasterService } from '../../../../shared/services/toaster.service';
import { SweetAlertService } from '../../../../shared/services/sweet-alert.service';
import { of } from 'rxjs';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { General, Maintactytype, OrderPriority, OrderTypes } from '../../../../shared/enums/common.enums';
import { Notification, NotifItem } from '../../../../shared/models/notification.interface';
import moment from 'moment';

describe('NotificationCreateComponent', () => {
  let component: NotificationCreateComponent;
  let fixture: ComponentFixture<NotificationCreateComponent>;

  let mockManagerService = {
    getEquipment: jest.fn().mockReturnValue(of([])),
    getCategories: jest.fn().mockReturnValue(of({ results: [] })),
    getRequestType: jest.fn().mockReturnValue(of({ results: [] })),
    getIssueCodeSet: jest.fn().mockReturnValue(of({ results: [] })),
    getCauseCodeSet: jest.fn().mockReturnValue(of({ results: [] })),
    getActivitycodeSet: jest.fn().mockReturnValue(of({ results: [] })),
    getReportedBySet: jest.fn().mockReturnValue(of({ results: [] })),
    createNotification: jest.fn().mockReturnValue(of({ d: { NotifNo: '12345' } })),
    getSubEquipment: jest.fn().mockReturnValue(of([])),
    getpartCodeSet: jest.fn().mockReturnValue(of([])),
  };

  let routerMock = {
    navigate: jest.fn(),
    getCurrentNavigation: jest.fn().mockReturnValue({
      extras: { state: { type: 'Create', woType: 'corrective', notificationSummary: null } },
    }),
  };

  let mockUtils = {
    plantSubject$: of({ plantInfo: { Plant1: 'Plant1' } }),
    convertDateToCalenderFormate: jest.fn().mockReturnValue(new Date()),
    convertDate: jest.fn()
  };

  let mockToasterService = {
    showSuccess: jest.fn()
  };

  let mockSweetAlertService = {
    openConfirmationDialog: jest.fn().mockReturnValue(of('OK'))
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [NotificationCreateComponent],
      imports: [ReactiveFormsModule],
      providers: [
        FormBuilder,
        { provide: Router, useValue: routerMock },
        { provide: ManagerService, useValue: mockManagerService },
        { provide: CommonUtilitiesService, useValue: mockUtils },
        { provide: ToasterService, useValue: mockToasterService },
        { provide: SweetAlertService, useValue: mockSweetAlertService },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(NotificationCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    component.notificationSummaryData = {
      NotifHdr_to_NotifItem: { results: [{ DlCodegrp: 'CODEGRP1', DlCode: 'DL1', DCode: 'DCODE1', CauseCode: 'CAUSE1', ActCode: 'ACT1' }] },
      SuperiorEquipNum: 'EQ1',
      Equip_Number: 'EQ2',
      NotifTypeDesc: 'Corrective',
      Description: 'Test Description',
      NotifDateTime: '2024-01-01',
      CraneWentDownDateTime: '2024-01-02',
      EstReturnServiceDateTime: '2024-01-03',
      Code_group: 'CG1',
      ReportedBy: 'RB1',
      Priority: 'High',
      Notif_Number: '12345',
    };

    component.categoryList = [{
      Codegruppe: 'CODEGRP1', Code: 'CAT1',
      __metadata: {id: '', uri:'', type:''},
      Katalogart: '',
      Sprache: '',
      Kurztext: '',
      Inaktiv: '',
      Status: '',
      selected: false
    }];
    component.equipmentList = [{
      EQUNR: 'EQ1',
      __metadata: {id: '', uri:'', type:''},
      DESC: '',
      EQKTX: '',
      SWERK: '',
      TPLNR: '',
      selected: false
    }, {
      EQUNR: 'EQ2',
      __metadata: {id: '', uri:'', type:''},
      DESC: '',
      EQKTX: '',
      SWERK: '',
      TPLNR: '',
      selected: false
    }];
    component.categoryPartList = [{
      Code: 'DL1',
      __metadata: {id: '', uri:'', type:''},
      Katalogart: '',
      Codegruppe: '',
      Sprache: '',
      Kurztext: '',
      Inaktiv: '',
      Status: '',
      selected: false
    }];
    component.requestType = [{
      Codegruppe: 'CG1', Code: 'RT1',
      __metadata: {id: '', uri:'', type:''},
      Katalogart: '',
      Sprache: '',
      Kurztext: '',
      Inaktiv: '',
      Status: '',
      selected: false
    }];
    component.reportedBy = [{ 
      RacifId: 'RB1', NameText: 'John Doe', Plant:'', selected: false ,
      __metadata: {id: '', uri:'', type:''},
    }];
    component.issueCodes = [{
      Code: 'DCODE1', Codegruppe: 'ICG1',
      __metadata: {id: '', uri:'', type:''},
      Katalogart: '',
      Sprache: '',
      Kurztext: '',
      Inaktiv: '',
      Status: '',
      selected: false
    }];
    component.causeCodes = [{
      Code: 'CAUSE1', Codegruppe: 'CCG1',
      __metadata: {id: '', uri:'', type:''},
      Katalogart: '',
      Sprache: '',
      Kurztext: '',
      Inaktiv: '',
      Status: '',
      selected: false
    }];
    component.activityCodes = [{
      Code: 'ACT1', Codegruppe: 'ACG1',
      __metadata: {id: '', uri:'', type:''},
      Katalogart: '',
      Sprache: '',
      Kurztext: '',
      Inaktiv: '',
      Status: '',
      selected: false
    }];

    component.notificationForm = new FormBuilder().group({
      notificationType: [''],
      equipment: [''],
      subEquipment: [''],
      shortDescription: [''],
      category: [''],
      categoryPart: [''],
      dateIssueDetected: [''],
      equipWentDown: [''],
      estReturnToService: [''],
      requestType: [''],
      reportedBy: [''],
      issue: [''],
      cause: [''],
      activity: [''],
      previousData: [''],
    });

  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize the notification form on ngOnInit', () => {
    component.ngOnInit();
    expect(component.notificationForm).toBeDefined();
    expect(component.notificationForm.controls['notificationType']).toBeDefined();
    expect(component.notificationForm.controls['equipment']).toBeDefined();
  });

  it('should call getNotificationData on ngOnInit', () => {
    const getNotificationDataSpy = jest.spyOn(component, 'getNotificationData');
    component.ngOnInit();
    expect(getNotificationDataSpy).toHaveBeenCalled();
  });

  it('should fetch equipment data and update equipmentList', () => {
    const mockEquipment = [{ id: 1, name: 'Equipment1' }, { id: 2, name: 'Equipment2' }];
    const mockPlantInfo = { Plant1: 'PlantA' };
    mockUtils.plantSubject$ = of({ plantInfo: mockPlantInfo });
    mockManagerService.getEquipment.mockReturnValue(of(mockEquipment));
    component.getNotificationData();
    expect(mockManagerService.getEquipment).toHaveBeenCalledWith('PlantA');
    expect(component.equipmentList).toEqual(mockEquipment);
  });

  it('should call onCategoryChange and update categoryPartList', () => {
    const mockCategory = { Codegruppe: 'CAT01' };
    const mockResponse = { results: [{ Code: 'PART1' }, { Code: 'PART2' }] };
    mockManagerService.getpartCodeSet = jest.fn().mockReturnValue(of(mockResponse));
    component.onCategoryChange(mockCategory);
    expect(mockManagerService.getpartCodeSet).toHaveBeenCalledWith('CAT01');
    expect(component.categoryPartList).toEqual(mockResponse.results);
    expect(component.notificationForm.get('categoryPart')?.enabled).toBe(true);
  });

  it('should disable categoryPart if no category is selected', () => {
    component.onCategoryChange(null);
    expect(component.categoryPartList).toEqual([]);
    expect(component.notificationForm.get('categoryPart')?.enabled).toBe(false);
  });

  xit('should submit the notification form successfully', () => {
    const mockNotificationId = 123456;
    const successMessage = `Corrective Notification ${mockNotificationId} has been successfully Created!`;
    component.plantInfo = { Plant1: 'Plant1' };

    mockManagerService.createNotification.mockReturnValue(of({ id: mockNotificationId }));
    component.type = General.Create; // Ensure it's in "create" mode

    component.notificationForm.setValue({
      notificationType: 'Corrective', // Example value
      equipment: 'Test Equipment',
      subEquipment: 'Sub Equipment 1',
      shortDescription: 'Short description of the issue',
      category: 'Category A',
      categoryPart: '', // Optional fields can be left blank or use default values
      dateIssueDetected: new Date(),
      equipWentDown: '2025-01-01', // Example date
      estReturnToService: '2025-01-02', // Example date
      requestType: '',
      reportedBy: '',
      issue: '',
      cause: '',
      activity: '',
      additionalDetails: '',
      previousData: '',
    });

    const formValue = component.notificationForm.value;
    let notification = new Notification();

    notification.Equipment = formValue.subEquipment?.EQUNR ?? formValue.equipment?.EQUNR;
    notification.MalfunendDateTime = '2025-01-01';
    notification.StrmlfnDateTime = '2025-01-02';
    notification.NotifDateTime = '2025-01-05';
    notification.ShortText = formValue.shortDescription;
    notification.Reportedby = formValue.reportedBy;
    notification.Maintplant = component.plantInfo.Plant1;
    notification.Maintactytype = Maintactytype.DamageCode;
    notification.Priority = OrderPriority.ONE;

    notification.CodeGroup = formValue.requestType?.Codegruppe;
    notification.Coding = formValue.requestType?.Code;

    notification.NoLongText = ` \n${formValue.additionalDetails}\n`;
    
    if (!notification.NotifHeader_to_NotifItem) {
      notification.NotifHeader_to_NotifItem = [];
    }
    
    if (!notification.NotifHeader_to_NotifItem[0]) {
      notification.NotifHeader_to_NotifItem[0] = new NotifItem();
    }

    notification.NotifHeader_to_NotifItem[0].DlCodegrp = formValue.category?.Codegruppe || '';
    // part
    notification.NotifHeader_to_NotifItem[0].Dlcode = formValue.categoryPart?.Code || '';
    // issue
    notification.NotifHeader_to_NotifItem[0].DCodegrp = formValue.issue?.Codegruppe || '';
    notification.NotifHeader_to_NotifItem[0].Dcode = formValue.issue?.Code || '';
    // cause
    notification.NotifHeader_to_NotifItem[0].CauseCodegrp = formValue.cause?.Codegruppe || '';
    notification.NotifHeader_to_NotifItem[0].CauseCode = formValue.cause?.Code || '';
    // activity
    notification.NotifHeader_to_NotifItem[0].ActCodegrp = formValue.activity?.Codegruppe || '';
    notification.NotifHeader_to_NotifItem[0].ActCode = formValue.activity?.Code || '';
    notification.NotifNo = '12345';
    component.notification = notification;
    
    component.submit();
  
    expect(mockManagerService.createNotification).toHaveBeenCalledWith({
      notification
    });
  
    expect(mockToasterService.showSuccess).toHaveBeenCalledWith(successMessage);

  });

  xit('should not submit an invalid form', () => {
    component.notificationForm.patchValue({
      notificationType: { name: 'Corrective', value: 'corrective' },
      equipment: '',
    });
    component.submit();
    expect(mockManagerService.createNotification).not.toHaveBeenCalled();
    expect(component.notificationForm.valid).toBe(false);
  });

  it('should set notification object with summary data', () => {
    jest.spyOn(mockUtils, 'convertDateToCalenderFormate').mockImplementation((date) => new Date(date));
    component.setSummaryData();
    expect(component.notification.OrderId).toBe('12345');
    expect(component.notification.Maintactytype).toBe('');
    expect(component.notification.Priority).toBe('High');
  });

  it('should patch form data correctly', () => {
    jest.spyOn(mockUtils, 'convertDateToCalenderFormate').mockImplementation((date) => new Date(date));
    component.setSummaryData();
    expect(component.notificationForm.get('notificationType')?.value).toEqual({ name: 'Corrective', key: '022' });
    expect(component.notificationForm.get('shortDescription')?.value).toBe('Test Description');
    expect(component.notificationForm.get('dateIssueDetected')?.value).toEqual(new Date('2024-01-01'));
    expect(component.notificationForm.get('equipWentDown')?.value).toEqual(new Date('2024-01-02'));
    expect(component.notificationForm.get('estReturnToService')?.value).toEqual(new Date('2024-01-03'));
  });

  xit('should call onCategoryChange and onEquipmentChange with correct parameters', () => {
    const onCategoryChangeSpy = jest.spyOn(component, 'onCategoryChange');
    const onEquipmentChangeSpy = jest.spyOn(component, 'onEquipmentChange');
    component.setSummaryData();
    expect(onCategoryChangeSpy).toHaveBeenCalledWith({ Codegruppe: 'CODEGRP1', Code: 'CAT1' });
    expect(onEquipmentChangeSpy).toHaveBeenCalledWith({ EQUNR: 'EQ1' });
  });

  it('should update minimum dates correctly', () => {
    jest.spyOn(mockUtils, 'convertDateToCalenderFormate').mockImplementation((date) => new Date(date));
    component.setSummaryData();
    expect(component.minEquipWentDownDate).toEqual(new Date('2024-01-01'));
    expect(component.minEstReturnToServiceDate).toEqual(new Date('2024-01-03'));
  });

  describe('createNotification()', () => {
    it('should open confirmation dialog and call submit on OK', () => {
      const openConfirmationDialogSpy = jest.spyOn(mockSweetAlertService, 'openConfirmationDialog').mockReturnValue(of('OK'));
      const submitSpy = jest.spyOn(component, 'submit');
      component.createNotification();
      expect(openConfirmationDialogSpy).toHaveBeenCalledWith(
        'Confirmation',
        'Update Corrective Notification?'
      );
      expect(submitSpy).toHaveBeenCalled();
    });

    it('should not call submit if user selects cancel', () => {
      jest.spyOn(mockSweetAlertService, 'openConfirmationDialog').mockReturnValue(of('CANCEL'));
      const submitSpy = jest.spyOn(component, 'submit');
      component.createNotification();
      expect(submitSpy).not.toHaveBeenCalled();
    });
  });

  describe('notificationCancel()', () => {
    it('should open warning dialog and navigate to summary on OK', () => {
      const openConfirmationDialogSpy = jest.spyOn(mockSweetAlertService, 'openConfirmationDialog').mockReturnValue(of('OK'));
      const navigateSpy = jest.spyOn(routerMock, 'navigate');
      component.notificationCancel();
      expect(openConfirmationDialogSpy).toHaveBeenCalledWith(
        'Warning',
        'The changes will be reset once navigated, Continue?'
      );
      expect(navigateSpy).toHaveBeenCalledWith(['/notification/summary'], {
        state: { notifyNo: '12345' },
      });
    });

  });

  it('should set notificationName, Maintactytype, and Priority for Damage', () => {
    const type = { name: OrderTypes.Damage, key: '020' };
    component.getNotificationType(type);

    expect(component.notificationName).toBe(OrderTypes.Damage);
    expect(component.notification.Maintactytype).toBe(Maintactytype.DamageCode);
    expect(component.notification.Priority).toBe(OrderPriority.ONE);
  });

  it('should set notificationName, Maintactytype, and Priority for Breakdown', () => {
    const type = { name: OrderTypes.Breakdown, key: '021' };
    component.getNotificationType(type);

    expect(component.notificationName).toBe(OrderTypes.Breakdown);
    expect(component.notification.Maintactytype).toBe(Maintactytype.BreakdownCode);
    expect(component.notification.Priority).toBe(OrderPriority.ONE);
  });

  it('should set notificationName, Maintactytype, and Priority for Corrective', () => {
    const type = { name: OrderTypes.Corrective, key: '022' };
    component.getNotificationType(type);
    expect(component.notificationName).toBe(OrderTypes.Corrective);
    expect(component.notification.Maintactytype).toBe(Maintactytype.CorrectiveCode);
    expect(component.notification.Priority).toBe(OrderPriority.THREE);
  });

  it('should set notificationName, Maintactytype, and Priority for default case', () => {
    const type = { name: 'UnknownType', key: '023' };
    component.getNotificationType(type);
    expect(component.notificationName).toBe('UnknownType');
    expect(component.notification.Maintactytype).toBe(Maintactytype.CorrectiveCode);
    expect(component.notification.Priority).toBe(OrderPriority.THREE);
  });

  

});
