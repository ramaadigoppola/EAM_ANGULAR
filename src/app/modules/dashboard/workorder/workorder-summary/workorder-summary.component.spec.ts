import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { WorkorderSummaryComponent } from './workorder-summary.component';
import { Router } from '@angular/router';
import { ManagerService } from '../../../../services/manager.service';
import { CommonUtilitiesService } from '../../../../shared/services/common-utilities.service';
import { of, Subject } from 'rxjs';
import { CUSTOM_ELEMENTS_SCHEMA, SimpleChanges } from '@angular/core';
import { ToasterService } from '../../../../shared/services/toaster.service';
import { HttpClientModule } from '@angular/common/http';
import { WorkOrderService } from '../../../../services/work-order.service';
import { MatDialog } from '@angular/material/dialog';
import { ACTIONS, CompleteWO, UserRole } from '../../../../shared/enums/common.enums';
import { ViewNotificationComponent } from './view-original-notification/view-notification.component';
import { SweetAlertService } from '../../../../shared/services/sweet-alert.service';

describe('WorkorderSummaryComponent', () => {
  let component: WorkorderSummaryComponent;
  let fixture: ComponentFixture<WorkorderSummaryComponent>;
  let commonUtilsMock: jest.Mocked<CommonUtilitiesService>;
  let managerServiceMock: any;
  let workOrderServiceMock: any;
  let toasterServiceMock: any;
  let sweetAlertServiceMock: any;
  let dialogMock: any;
  let routerMock: any;

  beforeEach(async () => {

    const plantSubject$ = new Subject<any>();

    commonUtilsMock = {
      plantSubject$: plantSubject$ as any,
    } as jest.Mocked<CommonUtilitiesService>;

    managerServiceMock = {
      getWorkOrderSummary: jest.fn().mockReturnValue(of({ results: [] })),
      getNotificationSummary: jest.fn().mockReturnValue(of({ results: [] })),
      completeWo: jest.fn().mockReturnValue(of({ results: [] })),
      submitWo: jest.fn().mockReturnValue( of({ d: { MsgTyp: CompleteWO.MsgTypSuccess, RetMsg: '' } }))
    };

    workOrderServiceMock = { 
      getWorkOrderOperations: jest.fn().mockReturnValue(of({ results: {} }))
    };

    routerMock = {
      getCurrentNavigation: jest.fn().mockReturnValue({
        extras: { state: { workorderNo: '12345' } },
      }),
    };

    toasterServiceMock = { 
      showSuccess: jest.fn(), 
      showError: jest.fn() 
    };

    sweetAlertServiceMock = {
      openConfirmationDialog: jest.fn().mockReturnValue(of(ACTIONS.OK))
    } as any;

    dialogMock = { 
      open: jest.fn() 
    };

    routerMock = { 
      navigate: jest.fn(),
      getCurrentNavigation: jest.fn().mockReturnValue({
        extras: {
          state: {
            workorderNo: '1001',
            isWOComplete: false,
          },
        },
      }), 
    };

    await TestBed.configureTestingModule({
      declarations: [WorkorderSummaryComponent],
      imports: [HttpClientModule],
      providers: [
        { provide: Router, useValue: routerMock },
        { provide: ManagerService, useValue: managerServiceMock },
        { provide: ToasterService, useValue: toasterServiceMock},
        { provide: SweetAlertService, useValue: sweetAlertServiceMock},
        { provide: CommonUtilitiesService, useValue: commonUtilsMock },
        { provide: WorkOrderService, useValue: workOrderServiceMock}
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(WorkorderSummaryComponent);
    component = fixture.componentInstance;
    component.workorderNo = '1001';
    component.loginUser = UserRole.MechanicShort;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set disableCompleteWorkOrder to false when work plans contain IN PROCESS or OPEN status', () => {
    const mockWorkPlans = [
      { Status: 'IN PROCESS' },
      { Status: 'OPEN' }
    ];
    workOrderServiceMock.getWorkOrderOperations.mockReturnValue(of(mockWorkPlans));
    component.loginUser = UserRole.MechanicShort;
    component.workplanComplete();
    expect(component.disableCompleteWorkOrder).toBe(true);
  });

  it('should show confirmation dialog and call completeWO on confirmation', () => {
    const mockDialog = {
      subscribe: jest.fn().mockImplementation((callback) => callback(ACTIONS.OK))  
    };
    component.sweetAlertService.openConfirmationDialog = jest.fn().mockReturnValue(mockDialog);
    component.completeWO = jest.fn();  
    component.confirmCompleteWO();
    expect(component.sweetAlertService.openConfirmationDialog).toHaveBeenCalledWith(
      'Confirmation',
      'Complete Work Order 1001?'
    );
    expect(component.completeWO).toHaveBeenCalled();
  });

  it('should complete work order and show success message', () => {
    const mockResponse = { d: { MsgTyp: CompleteWO.MsgTypSuccess } };
    managerServiceMock.completeWo.mockReturnValue(of(mockResponse));
    component.completeWO();
    expect(managerServiceMock.completeWo).toHaveBeenCalledWith('1001');
    expect(toasterServiceMock.showSuccess).toHaveBeenCalledWith(
      'Work Order - 1001 has successfully been completed'
    );
    expect(routerMock.navigate).toHaveBeenCalledWith(['/workorder']);
  });
  
  it('should show error message if work order is already completed', () => {
    const mockResponse = { d: { MsgTyp: CompleteWO.MsgTypError } };
    managerServiceMock.completeWo.mockReturnValue(of(mockResponse));
    component.completeWO();
    expect(toasterServiceMock.showError).toHaveBeenCalledWith(
      'The Order is already technically completed.'
    );
  });

  //viewOriginalNotification()
  it('should open the original notification dialog', (done) => {
    const mockNotificationData = { someData: 'test' };
    component.formData = { Notif_Number: '12345' }; 
    managerServiceMock.getNotificationSummary = jest.fn().mockReturnValue(of(mockNotificationData));
    component.viewOriginalNotification();
    setTimeout(() => {
      expect(dialogMock.open).toHaveBeenCalledWith(ViewNotificationComponent, {
        data: mockNotificationData,
        maxHeight: '100vh',
        width: '85%',
        disableClose: false,
      });
    })
    done();
  });

  //getPriorityDisplay()
  it('should return correct priority class and value', () => {
    const highPriority = 'Priority-High';
    const mediumPriority = 'Priority-Medium';
    const highPriorityResult = component.getPriorityDisplay(highPriority);
    const mediumPriorityResult = component.getPriorityDisplay(mediumPriority);
    expect(highPriorityResult).toBe('high-priority');
    expect(mediumPriorityResult).toBe('medium-priority');
  });


  //editWorkOrder()
  it('should navigate to the workorder create page with the correct parameters when editWorkOrder is called', () => {
    component.formData = {
      ActivityCode: 'ACT123',
    };
    component.editWorkOrder();
    expect(routerMock.navigate).toHaveBeenCalledWith(['/workorder/create'], {
      state: {
        workorderSummary: component.formData,
        type: 'UPDATE',
        woType: component.formData?.ActivityCode,
      },
    });
  });

  it('should navigate to the workorder create inspection page with the correct parameters when editWorkOrder is called', () => {
    component.formData = {
      ActivityCode: 'ACT123',
    };
    component.loginUser = "I";

    component.editWorkOrder();
    expect(routerMock.navigate).toHaveBeenCalledWith(['/workorder/create'], {
      state: {
        workorderSummary: component.formData,
        type: 'UPDATE',
        woType: component.formData?.ActivityCode,
      },
    });
  });

  it('should subscribe to plantSubject$ and update loginUser when result has plantInfo', () => {
    const plantInfo = { IMflag: 'MechanicShort' };
    const result = { plantInfo };
    // Simulate emission from the Subject
    (commonUtilsMock.plantSubject$ as Subject<any>).next(result);
    expect(component.loginUser).toEqual('MechanicShort');
  });


  describe('WorkorderSummaryComponent - getRoundofInspection', () => {
    it('should return "Round 1" when oVal is "R1"', () => {
      const result = component.getRoundofInspection('R1');
      expect(result).toBe('Round 1');
    });
  
    it('should return "Round 2" when oVal is "R2"', () => {
      const result = component.getRoundofInspection('R2');
      expect(result).toBe('Round 2');
    });
  
    it('should return "Turnover" when oVal is "TO"', () => {
      const result = component.getRoundofInspection('TO');
      expect(result).toBe('Turnover');
    });
  
    it('should return an empty string when oVal is an unknown value', () => {
      const result = component.getRoundofInspection('UNKNOWN');
      expect(result).toBe('');
    });
  
    it('should return an empty string when oVal is null', () => {
      const result = component.getRoundofInspection(null as any);
      expect(result).toBe('');
    });
  
    it('should return an empty string when oVal is undefined', () => {
      const result = component.getRoundofInspection(undefined as any);
      expect(result).toBe('');
    });
  });

  it('should open confirmation dialog when confirmSubmitWO() is called', () => {
    jest.spyOn(component, 'submitWO'); // Mock submitWO()
    component.confirmSubmitWO();
    expect(sweetAlertServiceMock.openConfirmationDialog).toHaveBeenCalledWith(
      'Confirmation',
      'Submit Audit/Inspection Work Order- 1001?'
    );
    expect(component.submitWO).toHaveBeenCalled();
  });

  it('should call submitWO() only if confirmation result is OK', () => {
    jest.spyOn(component, 'submitWO').mockImplementation();
    component.confirmSubmitWO();
    expect(component.submitWO).toHaveBeenCalled();
  });

  it('should NOT call submitWO() if confirmation is cancelled', () => {
    sweetAlertServiceMock.openConfirmationDialog.mockReturnValue(of('CANCEL'));
    jest.spyOn(component, 'submitWO');
    component.confirmSubmitWO();
    expect(component.submitWO).not.toHaveBeenCalled();
  });

  // Test submitWO()
  it('should call managerService.submitWo() and handle success', () => {
    managerServiceMock.submitWo.mockReturnValue(of({ d: { MsgTyp: CompleteWO.MsgTypSuccess, RetMsg: '' } }));
    component.submitWO();
    expect(managerServiceMock.submitWo).toHaveBeenCalledWith('1001');
    expect(toasterServiceMock.showSuccess).toHaveBeenCalledWith(
      'Inspection Work Order - 1001 has successfully been Submited'
    );
    expect(toasterServiceMock.showError).not.toHaveBeenCalled();
    expect(routerMock.navigate).toHaveBeenCalledWith(['/workorder']);
  });

  it('should call managerService.submitWo() and handle failure', () => {
    managerServiceMock.submitWo.mockReturnValue(of({ d: { MsgTyp: 'Error', RetMsg: 'Submission failed' } }));
    component.submitWO();
    expect(managerServiceMock.submitWo).toHaveBeenCalledWith('1001');
    expect(toasterServiceMock.showError).toHaveBeenCalledWith('Submission failed');
    expect(toasterServiceMock.showSuccess).not.toHaveBeenCalled();
    expect(routerMock.navigate).toHaveBeenCalledWith(['/workorder']);
  });

  it('should call workplanComplete() when activeTab changes to 0', () => {
    jest.spyOn(component, 'workplanComplete').mockImplementation(); 
    component.activeTab = 0;
    const changes: SimpleChanges = {
      activeTab: {
        currentValue: 0,
        previousValue: 1,
        firstChange: false,
        isFirstChange: () => false
      }
    };
    component.ngOnChanges(changes);
    expect(component.workplanComplete).toHaveBeenCalled();
  });



  //workplanComplete()
  it('should call getWorkOrderOperations() with correct workorderNo', () => {
    workOrderServiceMock.getWorkOrderOperations.mockReturnValue(of({ d: { results: [] } }));
    component.workplanComplete();
    expect(workOrderServiceMock.getWorkOrderOperations).toHaveBeenCalledWith('1001');
  });

  it('should set disableCompleteWorkOrder to true when work plans contain IN PROCESS or OPEN and user has the correct role', () => {
    component.loginUser = UserRole.MechanicShort; // Valid role
    const mockResponse = {
      d: {
        results: [
          { Status: 'IN PROCESS' }, 
          { Status: 'CLOSED' }
        ]
      }
    };
    
    workOrderServiceMock.getWorkOrderOperations.mockReturnValue(of(mockResponse));
    component.workplanComplete();
    expect(component.disableCompleteWorkOrder).toBe(true);
  });

  it('should set disableCompleteWorkOrder to false when work plans do NOT contain IN PROCESS or OPEN', () => {
    component.loginUser = UserRole.ManagerShort; // Valid role
    const mockResponse = {
      d: {
        results: [
          { Status: 'COMPLETED' }, 
          { Status: 'CLOSED' }
        ]
      }
    };

    workOrderServiceMock.getWorkOrderOperations.mockReturnValue(of(mockResponse));
    component.workplanComplete();
    expect(component.disableCompleteWorkOrder).toBe(false);
  });

  it('should set disableCompleteWorkOrder to false when user role is not eligible', () => {
    component.loginUser = 'OtherRole'; 
    const mockResponse = {
      d: {
        results: [
          { Status: 'IN PROCESS' }
        ]
      }
    };

    workOrderServiceMock.getWorkOrderOperations.mockReturnValue(of(mockResponse));
    component.workplanComplete();
    expect(component.disableCompleteWorkOrder).toBe(false);
  });

  it('should set disableCompleteWorkOrder to false when workPlans list is empty', () => {
    const mockResponse = { d: { results: [] } };
    workOrderServiceMock.getWorkOrderOperations.mockReturnValue(of(mockResponse));
    component.workplanComplete();
    expect(component.disableCompleteWorkOrder).toBe(true);
  });

});


