import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NotificationSummaryComponent } from './notification-summary.component';
import { Router } from '@angular/router';
import { ManagerService } from '../../../../services/manager.service';
import { CommonUtilitiesService } from '../../../../shared/services/common-utilities.service';
import { ToasterService } from '../../../../shared/services/toaster.service';
import { SweetAlertService } from '../../../../shared/services/sweet-alert.service';
import { of, Subscription } from 'rxjs';
import { ACTIONS, DATE_FORMATS } from '../../../../shared/enums/common.enums';
import { format, parse } from 'date-fns';

// Mock the services
const mockManagerService = {
  getNotificationSummary: jest.fn().mockReturnValue(of({
    __metadata: { type: 'NotificationHeader' }, 
    CreatedById: 'user123',
    CreatedDateTime: '2025-01-01T00:00:00Z',
    FinishDate: '20220921',
    Notif_Number: '12345',
    Maint_Plant: 'Plant1',
    Equip_Number: 'EQ123',
    Equip_Desc: 'Test Equipment',
    Description: 'Test Description',
    NotifDateTime: '2025-01-01T10:00:00Z',
    NotifTypeDesc: 'Test Notification',
    Priority: 'High',
    CraneWentDownDateTime: '2025-01-01T12:00:00Z',
    EstReturnServiceDateTime: '2025-01-03T00:00:00Z',
    Request_Type: 'Type1',
    NotifAdditional_Details: 'Detail 1\nDetail 2',
    NotifHdr_to_NotifItem: [], 
    SuperiorEquip: 'SuperiorEquip1',
    ReportedBy: 'User',
    ReportedByName: 'John Doe',
    Maintactytype: 'Type1',
    SuperiorEquipNum: 'SE123',
    StartDate: "20220920",
  })),
  convertNotifToWo: jest.fn().mockReturnValue(of({
    d: { OrderId: '123' }
  })),
  removeNotification: jest.fn().mockReturnValue(of([])),
};

const mockCommonUtilitiesService = {
  getFormattedDate: jest.fn().mockImplementation((datetimeString: string) => {
    if (datetimeString) {
      const timestamp = parseInt(datetimeString.replace('/Date(', '').replace(')/', ''));
      const date = new Date(timestamp);
      return `${date.getMonth() + 1}/${date.getDate()}/${date.getFullYear()} ${date.getHours()}:${date.getMinutes()}`;
    }
    return undefined; // If the string is falsy, return undefined
  })
};

const mockToasterService = { showSuccess: jest.fn() };
const mockSweetAlertService = {
  openConfirmationDialog: jest.fn(),
  openInputDialog: jest.fn()
};

const mockRouter = {
  navigate: jest.fn(),
  getCurrentNavigation: jest.fn().mockReturnValue({
    extras: {
      state: { notifyNo: '123' }
    }
  })
};

describe('NotificationSummaryComponent', () => {
  let component: NotificationSummaryComponent;
  let fixture: ComponentFixture<NotificationSummaryComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [NotificationSummaryComponent],
      providers: [
        { provide: Router, useValue: mockRouter },
        { provide: ManagerService, useValue: mockManagerService },
        { provide: CommonUtilitiesService, useValue: mockCommonUtilitiesService },
        { provide: ToasterService, useValue: mockToasterService },
        { provide: SweetAlertService, useValue: mockSweetAlertService }
      ]
    });

    fixture = TestBed.createComponent(NotificationSummaryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should call getNotificationSummary on ngOnInit', () => {
    const mockResponse = {
      NotifAdditional_Details: 'Detail1\nDetail2',
      StartDate: '2024-01-01',
      FinishDate: '2024-01-02'
    };
    mockManagerService.getNotificationSummary.mockReturnValue(of(mockResponse));

    component.ngOnInit();

    expect(mockManagerService.getNotificationSummary).toHaveBeenCalledWith('123');
    expect(component.formData).toEqual(mockResponse);
    expect(component.additionalDetails).toEqual(['Detail1', 'Detail2']);
  });

  it('should call editNotification and navigate to the edit page', () => {
    component.formData = { Notif_Number: '123' };
    component.editNotification();
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/notification/create'], {
      state: {
        notificationSummary: component.formData,
        type: 'UPDATE'
      }
    });
  });

  it('should handle convertNotificationWO and show success toast', () => {
    const mockConvertResponse = { d: { OrderId: 'WO123' } };
    mockManagerService.convertNotifToWo.mockReturnValue(of(mockConvertResponse));
    component.formData = { NotifTypeDesc: 'Type1', Equip_Desc: 'Equip1' };
    component.handleConvertNotification();
    expect(mockManagerService.convertNotifToWo).toHaveBeenCalled();
    expect(mockToasterService.showSuccess).toHaveBeenCalledWith('Type1 Work Order -WO123 for Equip1  has been Created!');
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/notification']);
  });

  it('should call removeNotification and show success toast', () => {
    mockManagerService.removeNotification.mockReturnValue(of({}));
    component.formData = { NotifTypeDesc: 'Type1', Notif_Number: '123', Equip_Desc: 'Equip1' };
    component.handleRemoveNotification('Some reason');
    const message = `${component.formData.NotifTypeDesc} Notification - ${component.formData.Notif_Number} for ${component.formData.Equip_Desc} has been successfully removed!`;
    expect(mockManagerService.removeNotification).toHaveBeenCalledWith('123', 'Some reason');
    expect(mockToasterService.showSuccess).toHaveBeenCalledWith(message);
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/notification']);
  });

  it('should trigger sweet alert and handle convertNotification', () => {
    const confirmDialogMock = { subscribe: jest.fn() };
    mockSweetAlertService.openConfirmationDialog.mockReturnValue(confirmDialogMock);
    component.convertNotificationWO();
    expect(mockSweetAlertService.openConfirmationDialog).toHaveBeenCalled();
    expect(confirmDialogMock.subscribe).toHaveBeenCalled();
  });

  it('should trigger sweet alert and handle removeNotification', () => {
    const confirmDialogMock = { subscribe: jest.fn() };
    mockSweetAlertService.openInputDialog.mockReturnValue(confirmDialogMock);
    component.removeNotification();
    expect(mockSweetAlertService.openInputDialog).toHaveBeenCalled();
    expect(confirmDialogMock.subscribe).toHaveBeenCalled();
  });

  describe('convertNotificationWO', () => {
    it('should call handleConvertNotification when user clicks OK on confirmation dialog', () => {
      const confirmDialogMock = { subscribe: jest.fn() };
      mockSweetAlertService.openConfirmationDialog = jest.fn().mockReturnValue(confirmDialogMock);
      const handleConvertNotificationSpy = jest.spyOn(component, 'handleConvertNotification');
      confirmDialogMock.subscribe.mockImplementationOnce((callback) => callback(ACTIONS.OK));
      component.convertNotificationWO();
      expect(handleConvertNotificationSpy).toHaveBeenCalled();
    });
  
    it('should not call handleConvertNotification when user clicks Cancel on confirmation dialog', () => {
      const confirmDialogMock = { subscribe: jest.fn() };
      mockSweetAlertService.openConfirmationDialog = jest.fn().mockReturnValue(confirmDialogMock);
      const handleConvertNotificationSpy = jest.spyOn(component, 'handleConvertNotification');
      confirmDialogMock.subscribe.mockImplementationOnce((callback) => callback(ACTIONS.CANCEL));
      component.convertNotificationWO();
      expect(handleConvertNotificationSpy).not.toHaveBeenCalled();
    });
  });

  describe('removeNotification', () => {
    it('should call handleRemoveNotification when user provides feedback', () => {
      const confirmDialogMock = { subscribe: jest.fn() };
      mockSweetAlertService.openInputDialog = jest.fn().mockReturnValue(confirmDialogMock);
      const handleRemoveNotificationSpy = jest.spyOn(component, 'handleRemoveNotification');
      confirmDialogMock.subscribe.mockImplementationOnce((callback) => callback('Some feedback'));
      component.removeNotification();
      expect(handleRemoveNotificationSpy).toHaveBeenCalledWith('Some feedback');
    });
  
    it('should not call handleRemoveNotification when user provides no feedback', () => {
      const confirmDialogMock = { subscribe: jest.fn() };
      mockSweetAlertService.openInputDialog = jest.fn().mockReturnValue(confirmDialogMock);
      const handleRemoveNotificationSpy = jest.spyOn(component, 'handleRemoveNotification');
      confirmDialogMock.subscribe.mockImplementationOnce((callback) => callback(''));
      component.removeNotification();
      expect(handleRemoveNotificationSpy).not.toHaveBeenCalled();
    });
  });

  it('should reset formData on ngOnDestroy', () => {
    component.formData = 'Some data';
    component.ngOnDestroy();
    expect(component.formData).toBe('');
  });

  it('should unsubscribe from all subscriptions on ngOnDestroy', () => {
    const subscription1 = new Subscription();
    const subscription2 = new Subscription();

    const unsubscribeSpy1 = jest.spyOn(subscription1, 'unsubscribe');
    const unsubscribeSpy2 = jest.spyOn(subscription2, 'unsubscribe');

    component.subscriptions.push(subscription1, subscription2);

    component.ngOnDestroy();

    expect(unsubscribeSpy1).toHaveBeenCalled();
    expect(unsubscribeSpy2).toHaveBeenCalled();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

});
