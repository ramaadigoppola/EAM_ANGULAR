import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WorkOrderOperationComponent } from './work-order-operation.component';
import { FormBuilder, UntypedFormBuilder, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { ToasterService } from '../../../../shared/services/toaster.service';
import { SweetAlertService } from '../../../../shared/services/sweet-alert.service';
import { WorkOrderService } from '../../../../services/work-order.service';
import { CommonUtilitiesService } from '../../../../shared/services/common-utilities.service';
import { ManagerService } from '../../../../services/manager.service';
import { ChangeDetectorRef, CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from '@angular/core';
import { BehaviorSubject, of, throwError } from 'rxjs';
import { ACTIONS, General, UserRole } from '../../../../shared/enums/common.enums';
import { Router } from '@angular/router';

describe('WorkOrderOperationComponent', () => {
  let component: WorkOrderOperationComponent;
  let fixture: ComponentFixture<WorkOrderOperationComponent>;
  let mockToasterService: Partial<ToasterService>;
  let mockSweetAlertService: Partial<SweetAlertService>;
  let workOrderService: jest.Mocked<WorkOrderService>;
  let managerService: jest.Mocked<ManagerService>;
  let dialogRef: jest.Mocked<MatDialogRef<WorkOrderOperationComponent>>;
  let commonUtilitiesService: jest.Mocked<CommonUtilitiesService>;
  let routerMock: any;

  beforeEach(async () => {

    mockToasterService = { 
      showSuccess: jest.fn(),
      showError: jest.fn()  
    };

    mockSweetAlertService = { 
      openConfirmationDialog: jest.fn(() => of(ACTIONS.OK)),
      openSuccessDialog: jest.fn(() => of({})),
      openAttachErrorDialog: jest.fn(() => of(ACTIONS.PROCEED)), 
    };

    workOrderService = {
      createUpdateWorkOrderOperations: jest.fn().mockReturnValue(of({})),
      deleteWorkOrderOperation: jest.fn().mockReturnValue(of({})),
    } as unknown as jest.Mocked<WorkOrderService>;

    managerService = {
      showImage: jest.fn().mockReturnValue(of(new Blob())),
      uploadAttachments: jest.fn().mockReturnValue(of({})),
    } as unknown as jest.Mocked<ManagerService>;

    dialogRef = {
      close: jest.fn(),
    } as unknown as jest.Mocked<MatDialogRef<WorkOrderOperationComponent>>;

    const filesSubjectMock = new BehaviorSubject<any[]>([]);

    commonUtilitiesService = {
      plantSubject$: of({ plantInfo: { IMflag: 'A' } }),
      filesSubject: filesSubjectMock,
    } as unknown as jest.Mocked<CommonUtilitiesService>;

    routerMock = {
      filesSubject: of([]),
    };

    await TestBed.configureTestingModule({
      declarations: [WorkOrderOperationComponent],
      providers: [
        UntypedFormBuilder,
        ChangeDetectorRef,
        { provide: MatDialogRef, useValue: dialogRef },
        { provide: MAT_DIALOG_DATA, useValue: { action: 'CREATE', rowData: {} } },
        { provide: ToasterService, useValue: mockToasterService },
        { provide: SweetAlertService, useValue: mockSweetAlertService },
        { provide: WorkOrderService, useValue: workOrderService },
        { provide: CommonUtilitiesService, useValue: commonUtilitiesService },
        { provide: ManagerService, useValue: managerService },
        { proved: Router, useValue: routerMock}
      ],
      schemas: [NO_ERRORS_SCHEMA, CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(WorkOrderOperationComponent);
    component = fixture.componentInstance;

    component.loginUser = 'X'; 
    component.action = ACTIONS.CREATE;
    component.data = {
      OrderId: '12345',
      rowData: { 
        OperationId: '0010', 
        Details: 'Test Operation', 
        LongDetails: 'Previous Details' 
      }
    };

    // Initialize the form as per the provided logic
    component.operationsForm = component.fb.group({
      Orderid: [component.data?.OrderId],
      Activity: [component.data?.rowData?.OperationId ?? ''],
      ControlKey: ['PM01'],
      Description: [component.data?.rowData?.Details ?? '', Validators.required],
      Workers: ['1', [Validators.required, Validators.min(1)]],
      ActualHours: [{ value: '0', disabled: component.action === 'CREATE' }],
      PlannedHours: ['1', [Validators.required, Validators.min(1)]],
      CompleteOperation: [''],
      Priority: [''],
      NewLongText: [''],
      MDwntime: [''],
      NewPartsText: [''],
      totalManHours: [{ value: '0', disabled: true }],
      previousDetails: [{ value: component.data?.rowData?.LongDetails ?? '', disabled: true }],
      partsConsumed: [''],
      partsQty: [''],
      partDetails: [{ value: '', disabled: true }],
      PriorityDesc: [''],
      NumOfDays: [''],
    });
    
    component.initializeForm(); 
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize form on ngOnInit', () => {
    jest.spyOn(component, 'initializeForm');
    jest.spyOn(component, 'stateMaintainFormData');
    component.action = ACTIONS.UPDATE;
    component.ngOnInit();
    expect(component.initializeForm).toHaveBeenCalled();
    expect(component.stateMaintainFormData).toHaveBeenCalled();
  });

  it('should remove a chip from the list', () => {
    component.partsList = [
      {
        partName: 'Chip1',
        partQuantity: '2',
        newPart: false,
      },
      {
        partName: 'Chip1',
        partQuantity: '2',
        newPart: false,
      },
    ];
    component.removeChip(0);
    expect(component.partsList?.length).toBe(1);
  });

  it('should initialize form with correct values', () => {
    component.initializeForm();
    expect(component.operationsForm.get('ControlKey')?.value).toBe('PM01');
  });

  it('should call postWorkOrderOperations with "A" on successful confirmation', () => {
    jest.spyOn(component, 'postWorkOrderOperations');
    jest.spyOn(mockSweetAlertService, 'openConfirmationDialog').mockReturnValue(of(ACTIONS.OK));
    component.createUpdateOperation(); 
    expect(component.postWorkOrderOperations).toHaveBeenCalledWith("A");
  });

  it('should close the dialog on closeDialog', () => {
    component.closeDialog('testAction');
    expect(dialogRef.close).toHaveBeenCalledWith('testAction');
  });

  it('should call workOrderService.createUpdateWorkOrderOperations on postWorkOrderOperations', () => {
    component.operationsForm.patchValue({ Description: 'Test Description' });
    component.postWorkOrderOperations('A');
    expect(workOrderService.createUpdateWorkOrderOperations).toHaveBeenCalled();
  });

  it('should call workOrderService.deleteWorkOrderOperation on removeOperation', () => {
    jest.spyOn(mockSweetAlertService, 'openConfirmationDialog').mockReturnValue(of(ACTIONS.OK));
    component.removeOperation();
    expect(workOrderService.deleteWorkOrderOperation).toHaveBeenCalled();
  });

  it('should show success message on successful removeOperation', () => {
    jest.spyOn(mockSweetAlertService, 'openConfirmationDialog').mockReturnValue(of(ACTIONS.OK));
    workOrderService.deleteWorkOrderOperation.mockReturnValue(of({}));
    component.removeOperation();
    expect(mockToasterService.showSuccess).toHaveBeenCalled();
  });

  it('should call managerService.showImage on showImage', () => {
    component.showImage({ DocKey: '123', FileName: 'test.png' });
    expect(managerService.showImage).toHaveBeenCalled();
  });

  it('should call RemoveImage when deleteAttachment is triggered', () => {
    jest.spyOn(component, 'RemoveImage');
    const attachment = { FileName: 'test.png' };
    component.deleteAttachment(attachment);
    expect(component.RemoveImage).toHaveBeenCalledWith(attachment);
  });

  it('should initialize form for loginUser === "I"', () => {
    component.loginUser = 'I';
    component.data = {
      OrderId: '12345',
      rowData: { OperationId: '0010', Details: 'Test Operation', LongDetails: 'Previous Details', Priority: '5' }
    };

    component.initializeForm();

    expect(component.operationsForm).toBeDefined();
    expect(component.operationsForm.get('Orderid')?.value).toBe('12345');
    expect(component.operationsForm.get('Activity')?.value).toBe('0010');
    expect(component.operationsForm.get('ControlKey')?.value).toBe('PM01');
    expect(component.operationsForm.get('Description')?.value).toBe('Test Operation');
    expect(component.operationsForm.get('Priority')?.value).toEqual({"PriorityKey": "5", "PriorityText": "High"});
    expect(component.operationsForm.get('PriorityDesc')?.value).toBe('High');
    expect(component.operationsForm.get('NumOfDays')?.value).toBe('5 Days'); // Based on onPriorityChange()
    expect(component.operationsForm.get('NewLongText')?.value).toBe('');
    expect(component.operationsForm.get('previousDetails')?.value).toBe('Previous Details');
  });

  it('should initialize form when Priority is not found in OperationsPriority', () => {
    component.loginUser = 'I';
    component.data = {
      OrderId: '12345',
      rowData: { OperationId: '0010', Details: 'Test Operation', LongDetails: 'Previous Details', Priority: '3' } // Priority not in mock data
    };
    component.initializeForm();
    expect(component.operationsForm.get('Priority')?.value).toBeNull(); // Should be null when no match
    expect(component.operationsForm.get('NumOfDays')?.value).toBe('0 Days'); // Default case in onPriorityChange()
  });

  it('should call onPriorityChange() when loginUser is "I"', () => {
    jest.spyOn(component, 'onPriorityChange');
    component.loginUser = 'I';
    component.data = {
      OrderId: '12345',
      rowData: { OperationId: '0010', Details: 'Test Operation', LongDetails: 'Previous Details', Priority: '5' }
    };
    component.initializeForm();
    expect(component.onPriorityChange).toHaveBeenCalled();
  });

  it('should add a valid part to chipsList', () => {
    component.partsList = [];
    component.operationsForm.get('partsConsumed')?.setValue('Bolt');
    component.operationsForm.get('partsQty')?.setValue('5');
    component.addClick();
    expect(component.partsList.length).toBe(1);
    expect(component.operationsForm.get('partsConsumed')?.value).toBe('');
    expect(component.operationsForm.get('partsQty')?.value).toBe('');
  });

   //createImageUrl
   it('should create the correct image URL', () => {
    const docKey = '12345';
    const fileName = 'sample.jpg';
    const result = component.createImageUrl(docKey, fileName);
    expect(result).toBe(`/sap/opu/odata/sap/ZMPM_EFE_WORKORDER_SRV/FileMobSet(DocKey='12345',FileName='sample.jpg')/$value`);
  });

  //createFileName
  it('should remove the prefix I_ or M_ and timestamp from the file name', () => {
    const fileNameWithPrefix = 'I_testFile20230101123456.txt';
    const result = component.createFileName(fileNameWithPrefix);
    expect(result).toBe('testFile.txt');
  });
  
  it('should return the original file name if no prefix or timestamp exists', () => {
    const fileName = 'testFile.txt';
    const result = component.createFileName(fileName);
    expect(result).toBe('testFile.txt');
  });
  
  it('should return an empty string if the file name is empty', () => {
    const fileName = '';
    const result = component.createFileName(fileName);
    expect(result).toBe('');
  });

  it('should remove the attachment if found', () => {
    const mockAttachment = { id: 1, name: 'file1.txt' };
    const mockWorkPlanData = {
      FileMulti: { results: mockAttachment },
    };
  
    component.workPlanData = mockWorkPlanData;
    component.deleteAttachment(mockAttachment);
    expect(component.workPlanData.FileMulti?.results).not.toContain(mockAttachment);
  });

  it('should transform a valid input string', () => {
    const input = 'name;John;age;30;city;New York';
    const output = component.transformString(input);
    expect(output).toBe('name (John) age (30) city (New York)');
  });

  //Complete Operation method
  it('should exit completeOperation if the form is invalid', () => {
    component.initializeForm();
    component.operationsForm.get('Description')?.setValue('');
    component.operationsForm.get('Workers')?.setValue(null);
    const showSuccessSpy = jest.spyOn(mockToasterService, 'showSuccess');
    component.completeOperation();
    expect(showSuccessSpy).not.toHaveBeenCalled();
  });

  it('should show success message and exit when OperationId is 0010 and MDwntime is missing', () => {
    component.operationsForm.get('MDwntime')?.setValue(''); 
    const showErrorSpy = jest.spyOn(mockToasterService, 'showError');
    component.completeOperation();
    expect(showErrorSpy).toHaveBeenCalledWith(
      'Machine Downtime value is required to complete the operation'
    );
  });

  it('should open confirmation dialog and proceed when OperationId is not 0010', () => {
    component.data = {
      rowData: {
        OperationId: '0020', // Not '0010'
        Details: 'Test Operation',
      },
    };
    const openConfirmationDialogSpy = jest.spyOn(mockSweetAlertService, 'openConfirmationDialog')
      .mockReturnValue(of(ACTIONS.OK)); 
    const postWorkOrderOperationsSpy = jest.spyOn(component, 'postWorkOrderOperations');
    component.completeOperation();
    expect(openConfirmationDialogSpy).toHaveBeenCalledWith(
      'Confirmation',
      `Complete Operation: ${component.data.rowData.Details}?`
    );
    expect(postWorkOrderOperationsSpy).toHaveBeenCalledWith('C');
  });

  it('should set ActualHours to "0" when action is UPDATE', () => {
    component.action = ACTIONS.UPDATE;
    component.ngAfterViewInit();
    expect(component.operationsForm.get('ActualHours')?.value).toBe('0');
  });

  describe('priorityValue', () => {
    it('should return "1 - 30 Days" when input is "1"', () => {
      expect(component.priorityValue('1')).toBe('1 - 30 Days');
    });
  
    it('should return "5 - 5 Days" when input is "5"', () => {
      expect(component.priorityValue('5')).toBe('5 - 5 Days');
    });
  
    it('should return "0 - 0 Days" when input is other than "1" or "5"', () => {
      expect(component.priorityValue('3')).toBe('0 - 0 Days');
      expect(component.priorityValue('0')).toBe('0 - 0 Days');
      expect(component.priorityValue('')).toBe('0 - 0 Days');
      expect(component.priorityValue('abc')).toBe('0 - 0 Days');
    });
  });

  xdescribe('onPriorityChange', () => {
  
    it('should set "5 Days" and event text when PriorityKey is "5"', () => {
      const event = { PriorityKey: '5', PriorityText: 'High Priority' };
  
      component.onPriorityChange(event);
  
      expect(component.operationsForm.get('NumOfDays')?.value).toBe('5 Days');
      expect(component.operationsForm.get('PriorityDesc')?.value).toBe('High Priority');
    });
  
    it('should set "30 Days" and event text when PriorityKey is "1"', () => {
      const event = { PriorityKey: '1', PriorityText: 'Low Priority' };
  
      component.onPriorityChange(event);
  
      expect(component.operationsForm.get('NumOfDays')?.value).toBe('30 Days');
      expect(component.operationsForm.get('PriorityDesc')?.value).toBe('Low Priority');
    });
  
    it('should set "0 Days" and event text when PriorityKey is other', () => {
      const event = { PriorityKey: '3', PriorityText: 'Medium Priority' };
  
      component.onPriorityChange(event);
  
      expect(component.operationsForm.get('NumOfDays')?.value).toBe('0 Days');
      expect(component.operationsForm.get('PriorityDesc')?.value).toBe('Medium Priority');
    });
  
    it('should handle when event is undefined', () => {
      component.onPriorityChange(undefined);
  
      expect(component.operationsForm.get('NumOfDays')?.value).toBe('0 Days');
      expect(component.operationsForm.get('PriorityDesc')?.value).toBe(undefined);
    });
 
  });

  it('should call filesSubject.next with new files', () => {
    const newFiles = [{ name: 'test1.png' }, { name: 'test2.jpg' }];
    const nextSpy = jest.spyOn(
      commonUtilitiesService.filesSubject,
      'next'
    );
    component.resetImages(newFiles);
    expect(nextSpy).toHaveBeenCalledWith(newFiles);
  });

  //twodecimalpointfloater
  it('should allow numeric input (digits)', () => {
    const event = {
      key: '5',
      target: { value: '' },
      preventDefault: jest.fn()
    } as unknown as KeyboardEvent;

    component.twoDecimalPointFilter(event);

    expect(event.preventDefault).not.toHaveBeenCalled();
  });

  it('should prevent non-numeric input', () => {
    const event = {
      key: 'a',
      target: { value: '' },
      preventDefault: jest.fn()
    } as unknown as KeyboardEvent;

    component.twoDecimalPointFilter(event);

    expect(event.preventDefault).toHaveBeenCalled();
  });

  it('should allow only one decimal point', () => {
    const event = {
      key: '.',
      target: { value: '1' },
      preventDefault: jest.fn()
    } as unknown as KeyboardEvent;

    component.twoDecimalPointFilter(event);

    expect(event.preventDefault).not.toHaveBeenCalled(); // Allow the first decimal point
  });

  it('should prevent multiple decimal points', () => {
    const event = {
      key: '.',
      target: { value: '1.' },
      preventDefault: jest.fn()
    } as unknown as KeyboardEvent;

    component.twoDecimalPointFilter(event);

    expect(event.preventDefault).toHaveBeenCalled();
  });

  it('should prevent entering more than two decimal places', () => {
    const event = {
      key: '5',
      target: { value: '1.55' },
      preventDefault: jest.fn()
    } as unknown as KeyboardEvent;

    component.twoDecimalPointFilter(event);

    expect(event.preventDefault).toHaveBeenCalled();
  });

  it('should allow up to two decimal places', () => {
    const event = {
      key: '3',
      target: { value: '1.5' },
      preventDefault: jest.fn()
    } as unknown as KeyboardEvent;

    component.twoDecimalPointFilter(event);

    expect(event.preventDefault).not.toHaveBeenCalled();
  });

  it('should prevent more than two digits before the decimal point', () => {
    const event = {
      key: '5',
      target: { value: '123' },
      preventDefault: jest.fn()
    } as unknown as KeyboardEvent;

    component.twoDecimalPointFilter(event);

    expect(event.preventDefault).toHaveBeenCalled();
  });

  //stateMaintainFormData
  it('should patch form with rowData and update partDetails and totalManHours when data exists', () => {
    component.data = {
      rowData: {
        PartDetails: 'Part1;Qty1',
        ActualHours: '5',
        SomeField: 'Value'
      }
    };
    component.transformString = jest.fn();
    jest.spyOn(component.operationsForm, 'updateValueAndValidity');
    component.stateMaintainFormData();

    expect(component.transformString).toHaveBeenCalledWith('Part1;Qty1');
    expect(component.operationsForm.get('partDetails')?.value).toBe(undefined);
    expect(component.operationsForm.get('totalManHours')?.value).toBe('5');
    expect(component.operationsForm.updateValueAndValidity).toHaveBeenCalled();
    
  });


  //uploadattachments
  describe('postAttachments', () => {
    beforeEach(() => {
      component.loginUser = 'I';
      component.data = {
        OperationId: 'OP123',
        OrderId: 'ORD123'
      };
      component.uploadAllAttachments = jest.fn();
      global.FileReader = jest.fn().mockImplementation(() => ({
        readAsBinaryString: jest.fn(function () {
          this.onload({
            currentTarget: { result: 'dummybinary' }
          });
        })
      })) as any;
    });
  
    it('should not do anything if files are undefined', () => {
      component.postAttachments(undefined as any, 'Created', 'Doc123');
      expect(component.uploadAllAttachments).not.toHaveBeenCalled();
    });
  
    it('should not do anything if files array is empty', () => {
      component.postAttachments([], 'Created', 'Doc123');
      expect(component.uploadAllAttachments).not.toHaveBeenCalled();
    });
  
    it('should read files and call uploadAllAttachments with filedata', () => {
      const files = [{ name: 'test.jpg', type: 'image/jpeg' }];
      component.postAttachments(files as any, 'Created', 'Doc123');
  
      expect(component.uploadAllAttachments).toHaveBeenCalledWith(
        expect.arrayContaining([
          expect.objectContaining({
            Activity: 'OP123',
            FileName: 'I_test.jpg',
            FileCont: btoa('dummybinary'),
            MimeType: 'image/jpeg',
            OrderId: 'ORD123',
          }),
        ]),
        'Created',
        'Doc123'
      );
    });
  });

  describe('uploadAllAttachments', () => {
    beforeEach(() => {
      component.documentObj = {} as any;
      component.failedFiles = [];
      component.attachmentCount = 0;
      component.images = [];
      component.operationsForm = new FormBuilder().group({
        Description: ['Test Desc'],
      });
      jest.useFakeTimers();
    });
  
    afterEach(() => {
      jest.clearAllTimers();
    });
  
    it('should handle successful upload with no errors and call success dialog', () => {
      const filedata = [{ FileName: 'test.jpg' }];
      const mockResponse = {
        d: {
          DoctoFileMulti: {
            results: [{ FileName: 'M_test.jpg', MsgType: 'S', Message: 'Uploaded Successfully' }],
          },
        },
      };
  
      (managerService.uploadAttachments as jest.Mock).mockReturnValue(of(mockResponse));
  
      component.uploadAllAttachments(filedata, 'Created', 'Doc123');
  
      expect(mockSweetAlertService.openSuccessDialog).toHaveBeenCalledWith(
        'Success',
        expect.stringContaining('Uploaded Successfully')
      );
      jest.advanceTimersByTime(3000);
    });
  
    it('should retry upload if there are failed files and attachmentCount < 3', () => {
      component.attachmentCount = 0;
      component.failedFiles = [];
  
      const filedata = [{ FileName: 'test.jpg' }];
      const mockResponse = {
        d: {
          DoctoFileMulti: {
            results: [{ FileName: 'M_test.jpg', MsgType: 'E', Message: 'Failed Upload' }],
          },
        },
      };
  
      (managerService.uploadAttachments as jest.Mock).mockReturnValue(of(mockResponse));
  
      component.postAttachments = jest.fn();
      component.uploadAllAttachments(filedata, 'Created', 'Doc123');
      expect(component.postAttachments).toHaveBeenCalled();
    });
  
    it('should open error dialog if failed after 3 tries', () => {
      component.attachmentCount = 3;
      component.failedFiles = [];
  
      const filedata = [{ FileName: 'test.jpg' }];
      const mockResponse = {
        d: {
          DoctoFileMulti: {
            results: [{ FileName: 'M_test.jpg', MsgType: 'E', Message: 'Failed Upload' }],
          },
        },
      };
  
      (managerService.uploadAttachments as jest.Mock).mockReturnValue(of(mockResponse));
      component.uploadAllAttachments(filedata, 'Created', 'Doc123');
      expect(mockSweetAlertService.openAttachErrorDialog).toHaveBeenCalled();
    });
  });

  describe('showImage', () => {
    beforeEach(() => {
      jest.spyOn(window, 'open').mockImplementation(() => null); // Mock window.open
      URL.createObjectURL = jest.fn(() => 'blob:url'); // Mock createObjectURL
    });
  
    afterEach(() => {
      jest.restoreAllMocks();
    });
  
    it('should call showImage with correct data and open image', () => {
      const mockBlob = new Blob();
      (managerService.showImage as jest.Mock).mockReturnValue(of(mockBlob));
  
      const details = { DocKey: '123', FileName: 'test.jpg' };
  
      component.showImage(details);
  
      expect(managerService.showImage).toHaveBeenCalledWith(details);
      expect(URL.createObjectURL).toHaveBeenCalledWith(mockBlob);
      expect(window.open).toHaveBeenCalledWith('blob:url');
    });
  });
  
  describe('imageDeleteVisible', () => {
    const INSPECTOR = UserRole.InspectorShort; // assuming this is 'I'
  
    it('should return true if status is Complete', () => {
      const result = component.imageDeleteVisible('M_test.jpg', 'M', 'X', General.Complete);
      expect(result).toBe(true);
    });
  
    it('should return false if uploadFlag is not equal to General.Flag', () => {
      const result = component.imageDeleteVisible('M_test.jpg', 'M', 'X', 'Draft');
      expect(result).toBe(false);
    });
  
    it('should return false if role is Inspector and file starts with I', () => {
      const result = component.imageDeleteVisible('I_test.jpg', INSPECTOR, General.Flag, 'Draft');
      expect(result).toBe(false);
    });
  
    it('should return false if role is not Inspector and file does not start with I', () => {
      const result = component.imageDeleteVisible('M_test.jpg', 'M', General.Flag, 'Draft');
      expect(result).toBe(false);
    });
  
    it('should return true in other mismatched cases', () => {
      const result1 = component.imageDeleteVisible('M_test.jpg', INSPECTOR, General.Flag, 'Draft');
      const result2 = component.imageDeleteVisible('I_test.jpg', 'M', General.Flag, 'Draft');
      expect(result1).toBe(true);
      expect(result2).toBe(true);
    });
  });

  //removeImage
  describe('RemoveImage', () => {
    const mockImage = { FileName: 'test-image.jpg' };
  
    beforeEach(() => {
      jest.spyOn(component, 'closeDialog');
    });
  
    it('should call removeImage and show success message on OK confirmation and successful deletion', () => {
      const openConfirmationDialogSpy = jest.spyOn(mockSweetAlertService, 'openConfirmationDialog')
      .mockReturnValue(of(ACTIONS.OK)); 
      managerService.getCsrfToken = jest.fn().mockReturnValue(of('mockCsrfToken'));
      managerService.removeImage = jest.fn().mockReturnValue(of({}));
  
      component.RemoveImage(mockImage);
  
      expect(openConfirmationDialogSpy).toHaveBeenCalledWith(
        'Confirmation',
        `Are you sure you want to delete '${mockImage.FileName}'?`
      );
      expect(managerService.getCsrfToken).toHaveBeenCalled();
      expect(managerService.removeImage).toHaveBeenCalledWith({
        body: mockImage,
        headers: { csrfToken: 'mockCsrfToken' },
      });
      expect(mockToasterService.showSuccess).toHaveBeenCalledWith(
        `The Image with Filename: ${mockImage.FileName} successfully Deleted`
      );
      expect(component.closeDialog).toHaveBeenCalledWith(ACTIONS.OK);
    });
  
    it('should show error toast if removeImage API fails', () => {
      managerService.getCsrfToken = jest.fn().mockReturnValue(of('mockCsrfToken'));
      managerService.removeImage = jest.fn().mockReturnValue(throwError(() => new Error('API error')));
      component.RemoveImage(mockImage);
      expect(managerService.getCsrfToken).toHaveBeenCalled();
      expect(managerService.removeImage).toHaveBeenCalled();
      expect(mockToasterService.showError).toHaveBeenCalledWith('Failed to remove image. Please try again.');
    });
  
    it('should show error toast if getCsrfToken fails', () => {
      managerService.getCsrfToken = jest.fn().mockReturnValue(throwError(() => new Error('CSRF error')));
      component.RemoveImage(mockImage);
      expect(managerService.getCsrfToken).toHaveBeenCalled();
      expect(mockToasterService.showError).toHaveBeenCalledWith('Failed to fetch security token. Please try again.');
    });
  
  });

});
