import { ComponentFixture, TestBed } from '@angular/core/testing';
import { InspectionCreateWorkOrderComponent } from './inspection-create-work-order.component';
import { Router } from '@angular/router';
import { ManagerService } from '../../../../services/manager.service';
import { CommonUtilitiesService } from '../../../../shared/services/common-utilities.service';
import { ToasterService } from '../../../../shared/services/toaster.service';
import { SweetAlertService } from '../../../../shared/services/sweet-alert.service';
import { FormBuilder } from '@angular/forms';
import { BehaviorSubject, of, Subject } from 'rxjs';
import { Equipment } from '../../../../shared/models/equipment.interface';
import { UserStatusCodeSet } from '../../../../shared/models/userStatusCode.interface';
import { ReportedBySet } from '../../../../shared/models/reportedBy.interface';
import { ACTIONS, General, Maintactytype, OrderNotifyCode } from '../../../../shared/enums/common.enums';
import { ChangeDetectorRef, CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from '@angular/core';
import { WOOperation, WorkOrder } from '../../../../shared/models/workorder.interface';

describe('InspectionCreateWorkOrderComponent', () => {
  let component: InspectionCreateWorkOrderComponent;
  let fixture: ComponentFixture<InspectionCreateWorkOrderComponent>;

  let routerSpy = { 
    navigate: jest.fn(), 
    getCurrentNavigation: jest.fn(() => ({ extras: { state: {} } })) 
  };

  let managerServiceSpy = { 
    getEquipment: jest.fn(() => of([])), 
    getReportedBySet: jest.fn(() => of([])), 
    getWOStatusCodeSet: jest.fn(() => of([])), 
    createWorkOrder: jest.fn(() => of({ d: { OrderId: '12345' } })),
    uploadAttachments: jest.fn() 
  };

  let utilsSpy = { 
    convertDateToCalenderFormate: jest.fn(), 
    plantSubject$: of({ plantInfo: { Plant1: 'Plant1Data', IMflag: 'I' } }), 
    filesSubject: of([]),
    convertDate: jest.fn()
  };

  let toasterServiceSpy = { showSuccess: jest.fn() };

  let sweetAlertServiceSpy = { 
    openConfirmationDialog: jest.fn().mockReturnValue(of('OK')),
    openSuccessDialog: jest.fn(),
    openAttachErrorDialog: jest.fn()
  }

   // Set a mock state value for router
   routerSpy.getCurrentNavigation.mockReturnValue({
    extras: { state: { woType: '001', workorderSummary: 'SummaryData' } },
  });

  const workOrderTypeList = [
    { key: '001', text: 'Type 1' },
    { key: '002', text: 'Type 2' },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [InspectionCreateWorkOrderComponent],
      providers: [
        FormBuilder,
        { provide: Router, useValue: routerSpy },
        { provide: ManagerService, useValue: managerServiceSpy },
        { provide: CommonUtilitiesService, useValue: utilsSpy },
        { provide: ToasterService, useValue: toasterServiceSpy },
        { provide: SweetAlertService, useValue: sweetAlertServiceSpy }
      ],
      schemas: [NO_ERRORS_SCHEMA, CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(InspectionCreateWorkOrderComponent);
    component = fixture.componentInstance;

    // Initialize form
    component.workOrderForm = new FormBuilder().group({
      previousData: [''],
      workOrderType: [''],
      equipment: [''],
      roundOfInspection: [''],
      shortDescription: [''],
      wostatus: [''],
      dateIssueDetected: [''],
      workCenter: [''],
      reportedBy: [''],
      basicSatrtDate: [''],
      basicEndDate: [''],
      workOrderCenter: [''],
      additionalDetails: [''],
      totalScore: ['']
    });

    component.woType = '027';
    component.type = General.Update;
    component.workorderSummaryData = { OrderId: '12345', Equipment: 'EQ123' };
    component.workOrderTypeList = workOrderTypeList;

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize the form on component initialization', () => {
    expect(component.workOrderForm).toBeDefined();
  });

  it('should submit work order successfully', () => {
    component.initializeForm();
    component.workOrderForm.setValue({
      workOrderType: '027',
      equipment: 'Test',
      roundOfInspection: 'Test round of inspection',
      shortDescription: 'Test Work Order',
      wostatus: '',
      dateIssueDetected: new Date(),
      workCenter: 'MECHANIC',
      reportedBy: '',
      basicSatrtDate: new Date(),
      basicEndDate: new Date(),
      workOrderCenter: 'MECHANIC',
      additionalDetails: '',
      previousData: '',
      totalScore: 3
    });
    component.submit();
    expect(managerServiceSpy.createWorkOrder).toHaveBeenCalled();
    expect(toasterServiceSpy.showSuccess).toHaveBeenCalledWith(expect.stringContaining('Work Order 12345 has been successfully'));
  });

  it('should set summary data correctly with equipment selection and user status', () => {
    // Mock work order summary data
    component.workorderSummaryData = {
      SuperiorEquipNum: 'EQ123',
      Equipment: 'EQ456',
      LongText: 'Test Long Text',
      WOStatus: 'STATUS1,STATUS2',
      ShortText: 'Short Description',
      NotifDateTime: '2024-02-04',
      WorkCenter: 'WC001',
      ReportedBy: 'USER123',
      StartDate: '20240201',
      FinishDate: '20240210',
      RndOfInsp: 'INSP1'
    };

    component.defaultType = 'ZPM1';
    component.woType = 'ZPM1';

    const activityTypeSpy = jest.spyOn(component, 'setActivityTypeForWorkOrderType');

    // Mock equipment data
    const mockEquipmentList: Equipment[] = [
      { EQUNR: 'EQ123', DESC: 'Equip 123', EQKTX: 'EQKTX123', SWERK: 'Plant A', TPLNR: 'TPL123', selected: false, __metadata: {} as any },
      { EQUNR: 'EQ456', DESC: 'Equip 456', EQKTX: 'EQKTX456', SWERK: 'Plant B', TPLNR: 'TPL456', selected: false, __metadata: {} as any }
    ];
    component.equipmentList = mockEquipmentList;

    // Mock status codes
    component.woorderStatusCodes = [
      { Status: 'STATUS1', StatusTxt: 'Status 1', selected: false, __metadata: {} as any },
      { Status: 'STATUS2', StatusTxt: 'Status 2', selected: false, __metadata: {} as any },
      { Status: 'STATUS3', StatusTxt: 'Status 3', selected: false, __metadata: {} as any }
    ] as UserStatusCodeSet[];

    // Mock round of inspection data
    component.RoundOfInspection = [
      { key: 'INSP1', RndOfInsp: 'Inspection 1' }
    ];

    // Mock reported by users
    component.reportedBy = [
      { RacifId: 'USER123', NameText: 'Test User', Plant: 'Plant A', selected: false, __metadata: {} as any }
    ] as ReportedBySet[];

    utilsSpy.convertDateToCalenderFormate.mockReturnValue('Formatted Date');

    // Call method
    component.setSummaryData();

    // Assertions
    expect(component.workOrderForm.get('previousData')?.value).toBe('Test Long Text');
    expect(component.workOrderForm.get('shortDescription')?.value).toBe('Short Description');
    expect(component.workOrderForm.get('dateIssueDetected')?.value).toBe('Formatted Date');
    expect(component.workOrderForm.get('workCenter')?.value).toBe('WC001');
    expect(component.workOrderForm.get('reportedBy')?.value).toEqual({
      RacifId: 'USER123',
      NameText: 'Test User',
      Plant: 'Plant A',
      selected: false,
      __metadata: {}
    });

    // Check if the correct equipment is selected
    expect(component.workOrderForm.get('equipment')?.value).toEqual(mockEquipmentList[0]); // EQ123 should be selected

    // Ensure status mapping works
    expect(component.workOrderForm.get('wostatus')?.value).toEqual([
      { Status: 'STATUS1', StatusTxt: 'Status 1', selected: false, __metadata: {} },
      { Status: 'STATUS2', StatusTxt: 'Status 2', selected: false, __metadata: {} }
    ]);

    expect(activityTypeSpy).toHaveBeenCalledWith('ZPM1');

  });

  it('should set correct ActivityType and OrderType for work order type 027', () => {
    component.setActivityTypeForWorkOrderType('027');
    expect(component.ActivityType).toBe(Maintactytype.InspectorCode);
    expect(component.OrderType).toBe(OrderNotifyCode.InspectorOrderType);
  });

  it('should set correct ActivityType and OrderType for work order type not 027', () => {
    component.setActivityTypeForWorkOrderType('020');
    expect(component.ActivityType).toBe('');
  });


  it('should initialize a new WorkOrder object with default values', () => {
    component.workOrderForm = {
      value: {
        equipment: { EQUNR: 'EQ123' },
        workOrderCenter: 'WC001',
        additionalDetails: 'Some details',
        dateIssueDetected: '2024-01-31',
        reportedBy: { RacifId: 'USR123' },
        roundOfInspection: { key: 'Round1' },
        shortDescription: 'Short Desc',
        interval: { value: 'Interval Desc' },
        basicSatrtDate: new Date('2024-02-01'),
        basicEndDate: new Date('2024-02-10'),
        wostatus: [{ Status: 'Active' }],
        activity: { Code: 'A001', Codegruppe: 'AG001' },
        cause: { Code: 'C001', Codegruppe: 'CG001' },
        categoryPart: { Codegruppe: 'CPG001', Code: 'CP001' },
        issue: { Code: 'I001', Codegruppe: 'IG001' },
        category: { Codegruppe: 'CG002' },
      },
      get: jest.fn().mockReturnValue({ value: '' }),
    } as any;

    component.plantInfo = { Plant1: 'PlantA' };
    component.woCenter = 'DefaultCenter';
    component.OrderType = 'OT001';
    component.ActivityType = 'AT001';

    component.initializeWO();

    expect(component.workOrder).toBeDefined();
    expect(component.workOrder.OrderType).toBe('OT001');
    expect(component.workOrder.ActivityType).toBe('AT001');
    expect(component.workOrder.Maintplant).toBe('PlantA');
    expect(component.workOrder.Equipment).toBe('EQ123');
    expect(component.workOrder.LocWkCtr).toBe('WC001');
    expect(component.workOrder.LongText).toBe('');
    expect(component.workOrder.NewLongText).toBe('Some details');
    //expect(component.workOrder.NotifDateTime).toBe('2024-01-31');
    expect(component.workOrder.Priority).toBe('3');
    expect(component.workOrder.Reportedby).toBe('USR123');
    expect(component.workOrder.RndOfInsp).toBe('Round1');
    expect(component.workOrder.ShortText).toBe('Short Desc');
    //expect(component.workOrder.StartDate).toBe('2024-02-01');
    //expect(component.workOrder.FinishDate).toBe('2024-02-10');
    expect(component.workOrder.WOStatus).toBe('Active');
  });


  it('should call submit() when createNewWO() is confirmed with "Create" type', () => {
    component.type = General.Create; 
    const openConfirmationDialogSpy = jest.spyOn(sweetAlertServiceSpy, 'openConfirmationDialog').mockReturnValue(of('OK'));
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
    const openConfirmationDialogSpy = jest.spyOn(sweetAlertServiceSpy, 'openConfirmationDialog').mockReturnValue(of('OK'));
    const submitSpy = jest.spyOn(component, 'submit');
    component.createNewWO();
    expect(openConfirmationDialogSpy).toHaveBeenCalledWith(
      'Confirmation',
      'Update Work Order?'
    );
    expect(submitSpy).toHaveBeenCalled();
  });


  it('should reset the form if cancelWO() is confirmed and no workorderSummaryData is present', () => {
    const openWarningDialogSpy = jest.spyOn(sweetAlertServiceSpy, 'openConfirmationDialog').mockReturnValue(of('OK'));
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
    jest.spyOn(sweetAlertServiceSpy, 'openConfirmationDialog').mockReturnValue(of('OK'));
    component.workorderSummaryData = { OrderId: '12345' };
    component.cancelWO();
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/workorder/summary'], {
      state: { workorderNo: '12345' },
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
          this.onload({ currentTarget: { result: 'test-content' } });
        }),
      };
      (global as any).FileReader = jest.fn(() => mockReader);

      const spy = jest
        .spyOn(component as any, 'uploadAllAttachments')
        .mockImplementation(() => {});

        component.postAttachments([mockFile], {});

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
      }, 0);
    });
  });

  describe('uploadAllAttachments()', () => {
    it('should handle successful upload and show success dialog', () => {
      const file = { FileName: 'I_file.txt', MsgType: 'S', Message: 'Uploaded' };
      const workOrder = { OrderId: '12345', DocKey: 'docKey' };
      managerServiceSpy.uploadAttachments.mockReturnValue(
        of({ d: { DoctoFileMulti: { results: [file] } } })
      );

      component.uploadAllAttachments([file], workOrder);

      expect(sweetAlertServiceSpy.openSuccessDialog).toHaveBeenCalledWith(
        'Success',
        expect.stringContaining('file.txt Uploaded')
      );
      expect(routerSpy.navigate).toHaveBeenCalledWith(['/workorder/summary'], {
        state: { workorderNo: '12345' },
      });
    });

    it('should retry failed uploads under retry limit', () => {
      const file = { FileName: 'M_file.txt', MsgType: 'E', Message: 'Failed' };
      const workOrder = { OrderId: '12345', DocKey: 'docKey' };
      component.attachmentCount = 1;
      managerServiceSpy.uploadAttachments.mockReturnValue(
        of({ d: { DoctoFileMulti: { results: [file] } } })
      );

      const spy = jest.spyOn(component, 'postAttachments').mockImplementation(() => {});

      component.uploadAllAttachments([file], workOrder);

      expect(spy).toHaveBeenCalledWith(
        expect.arrayContaining([
          expect.objectContaining({ FileName: 'M_file.txt' }),
        ]),
        workOrder
      );
    });

    it('should show error dialog and handle confirm retry', () => {
      const file = { FileName: 'M_file.txt', MsgType: 'E', Message: 'Failed' };
      const workOrder = { OrderId: '12345', DocKey: 'docKey' };
      component.attachmentCount = 3;
      managerServiceSpy.uploadAttachments.mockReturnValue(
        of({ d: { DoctoFileMulti: { results: [file] } } })
      );

      const retrySpy = jest.spyOn(component, 'postAttachments').mockImplementation(() => {});
      component.uploadAllAttachments([file], workOrder);

      expect(sweetAlertServiceSpy.openAttachErrorDialog).toHaveBeenCalled();
      expect(routerSpy.navigate).toHaveBeenCalledWith(['/workorder/summary'], {
        state: { workorderNo: '12345' },
      });
    });
  });

  it('should reset images and navigate when user proceeds', () => {
    const workOrderResponse = { OrderId: 'WO123' };
    const files = [{ FileName: 'I_test.png', MsgType: 'E', Message: 'error' }];
    const filedata: any = [];
    
    component.failedFiles = [{ FileName: 'I_test.png' }];
    component.attachmentCount = 3;
  
    // Mocking the service response
    const uploadResponse = {
      d: {
        DoctoFileMulti: {
          results: files
        }
      }
    };
  
    jest.spyOn(managerServiceSpy, 'uploadAttachments').mockReturnValue(of(uploadResponse));
    jest.spyOn(sweetAlertServiceSpy, 'openAttachErrorDialog').mockReturnValue(of(ACTIONS.PROCEED));
    const resetSpy = jest.spyOn(component, 'resetImages').mockImplementation();
    const navigateSpy = jest.spyOn(routerSpy, 'navigate').mockImplementation();
  
    component.uploadAllAttachments(filedata, workOrderResponse);
  
    expect(resetSpy).toHaveBeenCalledWith([]);
    expect(navigateSpy).toHaveBeenCalledWith(['/workorder/summary'], { state: { workorderNo: 'WO123' } });
  });
  
  it('should retry failed file uploads when user does not proceed', () => {
    const workOrderResponse = { OrderId: 'WO123' };
    const files = [{ FileName: 'I_test.png', MsgType: 'E', Message: 'error' }];
    const filedata: any = [];
  
    component.failedFiles = [{ FileName: 'I_test.png' }];
    component.attachmentCount = 3;
  
    const uploadResponse = {
      d: {
        DoctoFileMulti: {
          results: files
        }
      }
    };
  
    jest.spyOn(managerServiceSpy, 'uploadAttachments').mockReturnValue(of(uploadResponse));
    jest.spyOn(sweetAlertServiceSpy, 'openAttachErrorDialog').mockReturnValue(of('CANCEL'));
    const retrySpy = jest.spyOn(component, 'postAttachments').mockImplementation();
  
    component.uploadAllAttachments(filedata, workOrderResponse);
  
    expect(component.fileArray).toEqual(files);
    expect(retrySpy).toHaveBeenCalledWith(files, workOrderResponse);
  });

  it('should call filesSubject.next with the new files in resetImages', () => {
    const newFiles = ['image2.jpg', 'image3.jpg'];
    const filesSubjectMock = new BehaviorSubject<any[]>([]);
    component.utils.filesSubject = filesSubjectMock;
    const nextSpy = jest.spyOn(filesSubjectMock, 'next');
    component.resetImages(newFiles);
    expect(nextSpy).toHaveBeenCalledWith(newFiles); 
  });

  it('should call setActivityTypeForWorkOrderType if defaultType is truthy', () => {
    component.defaultType = 'ZPM1';
    component.woType = 'ZPM1';
    component.woCenter = 'WC01';
    const spy = jest.spyOn(component, 'setActivityTypeForWorkOrderType');
  
    component.initializeForm();
  
    expect(spy).toHaveBeenCalledWith('ZPM1');
    expect(component.workOrderForm).toBeDefined();
    expect(component.workOrderForm.get('workOrderType')?.value).toBe('ZPM1');
  });

  //constructor unit tests


});
