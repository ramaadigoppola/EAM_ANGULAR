import { TestBed } from '@angular/core/testing';
import { ManagerService } from './manager.service';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ServiceUrlConstants } from '../configs/services.urls.constants';
import { HttpHeaders } from '@angular/common/http';
import { NotifHdr_to_NotifItem, Notification } from '../../app/shared/models/notification.interface';
import { of } from 'rxjs';
import { NotifItem, PayLoadCreateCraneOverride,} from '../shared/models/craneoverride.interface';
import { MeasurementEquipment } from '../shared/models/measurements.interface';
import { SAPResponse } from '../shared/models/types';
import { backDateEquipmentStatus, TEqpAvlStatusSet } from '../shared/models/equipmentStatus.interface';
import { TEqpStatusTxtSet } from '../shared/models/equipmentStatusTxt.interface';
import { EquipmentSubStatusDataArray } from '../shared/models/equipmentSubStatu.interface';
import { TEqpLongTxtSet } from '../shared/models/equipmetStatusLongText.interface';
import { documentObj, WOOperation, WorkOrder } from '../shared/models/workorder.interface';
import { RemoveImageData, ShowImageData } from '../shared/models/image.interface';
import { TReportedBySet } from '../shared/models/reportedBy.interface';

describe('ManagerService', () => {
  let service: ManagerService;
  let httpMock: HttpTestingController;
  const mockCsrfToken = 'mockCsrfToken';

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ManagerService],
    });
    service = TestBed.inject(ManagerService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  //getUserDetails()
  it('should fetch user details from local JSON file in development mode', () => {
    const mockResponse = { user: 'Test User' };
    const url = 'assets/json/userInfo.json';

    // Mock `window.location.href` to simulate development mode
    jest.spyOn(window, 'location', 'get').mockReturnValue({
      href: 'http://localhost:4200',
    } as any);

    service.getUserDetails().subscribe((data) => {
      expect(data).toEqual(mockResponse);
    });

    const req = httpMock.expectOne(url);
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  it('should fetch user details from backend in production mode', () => {
    const mockResponse = { user: 'Prod User' };

    // Mock `window.location.href` using `Object.defineProperty`
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: {
        href: 'https://production-url.com',
      },
    });

    service.getUserDetails().subscribe((data) => {
      expect(data).toEqual(mockResponse);
    });

    const req = httpMock.expectOne('/user-details/currentUser');
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  //getPlantLocationsList()
  it('should fetch plant locations list', () => {
    const mockResponse = { data: 'Plant Data' };
    const url = `${ServiceUrlConstants.masterContext}/PlantSet?$format=json`;

    service.getPlantLocationsList().subscribe((data) => {
      expect(data).toEqual(mockResponse);
    });

    const req = httpMock.expectOne(url);
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  //getTerminalsList()
  it('should fetch terminals list', () => {
    const mockResponse = { data: 'Terminals Data' };
    const url = `${ServiceUrlConstants.workOrderContext}/IWOEqpRnd1Rnd2Set?$expand=IWOEqpDetailSet&$filter=(RepType eq 'T' and Plant eq '*')&$format=json`;

    service.getTerminalsList().subscribe((data) => {
      expect(data).toEqual(mockResponse);
    });

    const req = httpMock.expectOne(url);
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  //getTerminalDetails()
  it('should fetch terminal details by plant name', () => {
    const mockResponse = { data: 'Terminal Details' };
    const plantName = 'Plant1';
    const url = `${ServiceUrlConstants.workOrderContext}/IWOEqpRnd1Rnd2Set?$expand=IWOEqpDetailSet&$filter=(RepType eq 'T' and Plant eq '${plantName}')&$format=json`;

    service.getTerminalDetails(plantName).subscribe((data) => {
      expect(data).toEqual(mockResponse);
    });

    const req = httpMock.expectOne(url);
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  //getEquipmentsList()
  it('should fetch equipment list by plant name', () => {
    const mockResponse = { data: 'Equipment Data' };
    const plantName = 'Plant1';
    const url = `${ServiceUrlConstants.workOrderContext}/IWOEqpRnd1Rnd2Set?$expand=IWOEqpDetailSet&$filter=Plant eq '${plantName}'&$format=json`;

    service.getEquipmentsList(plantName).subscribe((data) => {
      expect(data).toEqual(mockResponse);
    });

    const req = httpMock.expectOne(url);
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  //getCraneOverrides()
  it('should fetch crane overrides with specific equipment', () => {
    const mockResponse = { data: 'mockData' };
    const equipment = 'EQUIP1';
    const plantName = 'PLANT1';
    const fromDate = '2024-01-01';
    const toDate = '2024-01-31';

    service
      .getCraneOverrides(equipment, plantName, fromDate, toDate)
      .subscribe((data) => {
        expect(data).toEqual(mockResponse);
      });

    const req = httpMock.expectOne(
      `${ServiceUrlConstants.craneOverrideListReport}?$filter=Equnr eq '${equipment}' and Plant eq '${plantName}' and StartDate eq '${fromDate}' and EndDate eq '${toDate}'`
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  it('should fetch crane overrides without specific equipment', () => {
    const mockResponse = { data: 'mockData' };
    const equipment = 'ALL';
    const plantName = 'PLANT1';
    const fromDate = '2024-01-01';
    const toDate = '2024-01-31';

    service
      .getCraneOverrides(equipment, plantName, fromDate, toDate)
      .subscribe((data) => {
        expect(data).toEqual(mockResponse);
      });

    const req = httpMock.expectOne(
      `${ServiceUrlConstants.craneOverrideListReport}?$filter=Plant eq '${plantName}' and StartDate eq '${fromDate}' and EndDate eq '${toDate}'`
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  //getInspectionWorkorders()
  it('should fetch inspection work orders', () => {
    const mockResponse = { data: 'mockData' };
    const plantName = 'PLANT1';
    const complete = true;
    const fromDate = '2024-01-01';
    const toDate = '2024-01-31';

    service
      .getInspectionWorkorders(plantName, complete, fromDate, toDate)
      .subscribe((data) => {
        expect(data).toEqual(mockResponse);
      });

    const req = httpMock.expectOne(
      `${ServiceUrlConstants.inspectionWOListCount
        .replace("Completed eq ''", "Completed eq 'X'")
        .replace('#plant', plantName)
        .replace('#fromDate', fromDate)
        .replace('#toDate', toDate)}`
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  //getWorkOrderList()
  describe('getWorkOrderList', () => {
    const baseUrl = ServiceUrlConstants.WorkorderList;

    it('should fetch work order list with only plantName', () => {
      const plantName = 'PlantA';

      service.getWorkOrderList(plantName).subscribe((res) => {
        expect(res).toBeTruthy();
      });

      const req = httpMock.expectOne(`${baseUrl}?$filter=Plant eq '${plantName}'`);
      expect(req.request.headers.get('X-Hide-Spinner')).toBe('false');
      req.flush({ data: 'test' });
    });

    it('should include ActivityType when provided', () => {
      const plantName = 'PlantA';
      const activityType = 'Maintenance';

      service.getWorkOrderList(plantName, activityType).subscribe();

      const expectedUrl = `${baseUrl}?$filter=Plant eq '${plantName}' and ActivityType eq '${activityType}'`;
      const req = httpMock.expectOne(expectedUrl);
      expect(req.request.headers.get('X-Hide-Spinner')).toBe('false');
      req.flush({});
    });

    it('should include date range when startDate and endDate are provided', () => {
      const plantName = 'PlantA';
      const startDate = '2023-01-01';
      const endDate = '2023-01-31';

      service.getWorkOrderList(plantName, undefined, startDate, endDate).subscribe();

      const expectedUrl = `${baseUrl}?$filter=Plant eq '${plantName}' and FromDate eq '${startDate}' and ToDate eq '${endDate}'`;
      const req = httpMock.expectOne(expectedUrl);
      expect(req.request.headers.get('X-Hide-Spinner')).toBe('false');
      req.flush({});
    });

    it('should include ReptType when provided', () => {
      const plantName = 'PlantA';
      const repType = 'TypeX';

      service.getWorkOrderList(plantName, undefined, undefined, undefined, repType).subscribe();

      const expectedUrl = `${baseUrl}?$filter=Plant eq '${plantName}' and RepType eq '${repType}'`;
      const req = httpMock.expectOne(expectedUrl);
      expect(req.request.headers.get('X-Hide-Spinner')).toBe('false');
      req.flush({});
    });

    it('should set hideSpinner to true when specified', () => {
      const plantName = 'PlantA';

      service.getWorkOrderList(plantName, undefined, undefined, undefined, undefined, true).subscribe();

      const req = httpMock.expectOne(`${baseUrl}?$filter=Plant eq '${plantName}'`);
      expect(req.request.headers.get('X-Hide-Spinner')).toBe('true');
      req.flush({});
    });
  });

  //getTerminalNotificationCount()
  it('should call the correct URL with default hideSpinner (false)', () => {
    const plantName = 'Plant1';
    const startDate = '2024-01-01';
    const endDate = '2024-01-31';

    const expectedFilter = encodeURIComponent(`Plant eq 'Plant1' and StartDate eq '2024-01-01' and EndDate eq '2024-01-31'`);
    const expectedUrl = ServiceUrlConstants.NotificationCount.replace('#filter', expectedFilter);

    service.getTerminalNotificationCount(plantName, startDate, endDate).subscribe();

    const req = httpMock.expectOne(expectedUrl);
    expect(req.request.method).toBe('GET');
    expect(req.request.headers.get('X-Hide-Spinner')).toBe('false');

    req.flush({}); // mock empty response
  });

  it('should call the correct URL with hideSpinner true', () => {
    service.getTerminalNotificationCount('PlantX', '', '', true).subscribe();

    const expectedFilter = encodeURIComponent(`Plant eq 'PlantX'`);
    const expectedUrl = ServiceUrlConstants.NotificationCount.replace('#filter', expectedFilter);

    const req = httpMock.expectOne(expectedUrl);
    expect(req.request.method).toBe('GET');
    expect(req.request.headers.get('X-Hide-Spinner')).toBe('true');

    req.flush({});
  });

  it('should include only plantName if no dates are passed', () => {
    const expectedFilter = encodeURIComponent(`Plant eq 'PlantOnly'`);
    const expectedUrl = ServiceUrlConstants.NotificationCount.replace('#filter', expectedFilter);

    service.getTerminalNotificationCount('PlantOnly', '', '').subscribe();

    const req = httpMock.expectOne(expectedUrl);
    expect(req.request.headers.get('X-Hide-Spinner')).toBe('false');

    req.flush({});
  });

  //getTerminalWorkOrderCount()
  it('should fetch terminal work order count', () => {
    const mockResponse = { count: 10 };
    const plantName = 'PLANT1';

    service.getTerminalWorkOrderCount(plantName).subscribe((data) => {
      expect(data).toEqual(mockResponse);
    });

    const req = httpMock.expectOne(
      `${ServiceUrlConstants.WorkorderListCount.replace('#plant', plantName)}`
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  //getInspectionWorkOrderCount()
  it('should fetch inspection work order count', () => {
    const mockResponse = { count: 15 };
    const plantName = 'PLANT2';

    service.getInspectionWorkOrderCount(plantName).subscribe((data) => {
      expect(data).toEqual(mockResponse);
    });

    const req = httpMock.expectOne(
      `${ServiceUrlConstants.INSWorkorderListCount.replace(
        '#plant',
        plantName
      )}`
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  //getTerminalCompleteWorkOrderCount()
  it('should fetch terminal complete work order count', () => {
    const mockResponse = { count: 20 };
    const plantName = 'PLANT3';
    const fromDate = '2024-01-01';
    const toDate = '2024-01-31';

    service
      .getTerminalCompleteWorkOrderCount(plantName, fromDate, toDate)
      .subscribe((data) => {
        expect(data).toEqual(mockResponse);
      });

    const req = httpMock.expectOne(
      `${ServiceUrlConstants.CompletedWOListCount.replace('#plant', plantName)
        .replace('#fromDate', fromDate)
        .replace('#toDate', toDate)}`
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  //getTerminalInspectionWorkOrderCount()
  it('should fetch terminal inspection work order count', () => {
    const mockResponse = { count: 25 };
    const plantName = 'PLANT4';
    const fromDate = '2024-02-01';
    const toDate = '2024-02-28';

    service
      .getTerminalInspectionWorkOrderCount(plantName, fromDate, toDate)
      .subscribe((data) => {
        expect(data).toEqual(mockResponse);
      });

    const req = httpMock.expectOne(
      `${ServiceUrlConstants.inspectionWOListCount
        .replace('#plant', plantName)
        .replace('#fromDate', fromDate)
        .replace('#toDate', toDate)}`
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  //getTerminalOperationWorkOrderCount()
  it('should fetch terminal operation work order count', () => {
    const mockResponse = { count: 30 };
    const plantName = 'PLANT5';
    const fromDate = '2024-03-01';
    const toDate = '2024-03-31';

    service
      .getTerminalOperationWorkOrderCount(plantName, fromDate, toDate)
      .subscribe((data) => {
        expect(data).toEqual(mockResponse);
      });

    const req = httpMock.expectOne(
      `${ServiceUrlConstants.operationsListCount
        .replace('#plant', plantName)
        .replace('#fromDate', fromDate)
        .replace('#toDate', toDate)}`
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  //getTerminalCraneOverrideCount()
  it('should fetch terminal crane override count', () => {
    const mockResponse = { count: 50 };
    const plantName = 'PLANT1';
    const fromDate = '2024-01-01';
    const toDate = '2024-01-31';

    service
      .getTerminalCraneOverrideCount(plantName, fromDate, toDate)
      .subscribe((data) => {
        expect(data).toEqual(mockResponse);
      });

    const req = httpMock.expectOne(
      `${ServiceUrlConstants.craneOverrideCount
        .replace('#plant', plantName)
        .replace('#startDate', fromDate)
        .replace('#endDate', toDate)}`
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  //getEquipmentStatusTracker()
  it('should fetch equipment status tracker', () => {
    const mockResponse = { status: 'Active' };
    const plantName = 'PLANT2';
    const fromDate = '2024-02-01';
    const toDate = '2024-02-28';

    service
      .getEquipmentStatusTracker(plantName, fromDate, toDate)
      .subscribe((data) => {
        expect(data).toEqual(mockResponse);
      });

    const req = httpMock.expectOne(
      `${ServiceUrlConstants.euipmentStatusTracker
        .replace('#plant', plantName)
        .replace('#startDate', fromDate)
        .replace('#endDate', toDate)}`
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  //getEquipment()
  it('should fetch equipment list', () => {
    const mockResponse = { d: { results: [{ id: 1, name: 'Equipment1' }] } };
    const plantName = 'PLANT3';

    service.getEquipment(plantName).subscribe((data) => {
      expect(data).toEqual(mockResponse.d.results);
    });

    const req = httpMock.expectOne(
      `${ServiceUrlConstants.equipmentList.replace('#plant', plantName)}`
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  //getSubEquipment()
  it('should fetch sub-equipment list', () => {
    const mockResponse = { d: { results: [{ id: 1, name: 'SubEquipment1' }] } };
    const equipment = 'EQUIP123';

    service.getSubEquipment(equipment).subscribe((data) => {
      expect(data).toEqual(mockResponse.d.results);
    });

    const req = httpMock.expectOne(
      `${ServiceUrlConstants.subEquipmentList.replace('#equipment', equipment)}`
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  //getCategories()
  it('should fetch categories', () => {
    const mockResponse = { d: { categories: ['Category1', 'Category2'] } };

    service.getCategories().subscribe((data) => {
      expect(data).toEqual(mockResponse.d);
    });

    const req = httpMock.expectOne(`${ServiceUrlConstants.getCategories}`);
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  //getRequestType()
  it('should fetch request type', () => {
    const mockResponse = { d: { requestTypes: ['Type1', 'Type2'] } };

    service.getRequestType().subscribe((data) => {
      expect(data).toEqual(mockResponse.d);
    });

    const req = httpMock.expectOne(
      `${ServiceUrlConstants.getRequestTypeSetList}`
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  //getIssueCodeSet()
  it('should fetch issue code set', () => {
    const mockResponse = { d: { issues: ['Issue1', 'Issue2'] } };

    service.getIssueCodeSet().subscribe((data) => {
      expect(data).toEqual(mockResponse.d);
    });

    const req = httpMock.expectOne(
      `${ServiceUrlConstants.getIssueCodeSetList}`
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  //getCauseCodeSet()
  it('should fetch cause code set', () => {
    const mockResponse = { d: { causes: ['Cause1', 'Cause2'] } };

    service.getCauseCodeSet().subscribe((data) => {
      expect(data).toEqual(mockResponse.d);
    });

    const req = httpMock.expectOne(
      `${ServiceUrlConstants.getCauseCodeSetList}`
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  //getActivitycodeSet()
  it('should fetch activity code set', () => {
    const mockResponse = { d: { activities: ['Activity1', 'Activity2'] } };

    service.getActivitycodeSet().subscribe((data) => {
      expect(data).toEqual(mockResponse.d);
    });

    const req = httpMock.expectOne(
      `${ServiceUrlConstants.getActivitycodeList}`
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  //getWOStatusCodeSet()
  it('should fetch work order status code set', () => {
    const mockResponse = { d: { statusCodes: ['Code1', 'Code2'] } };

    service.getWOStatusCodeSet().subscribe((data) => {
      expect(data).toEqual(mockResponse.d);
    });

    const req = httpMock.expectOne(`${ServiceUrlConstants.woorderStatusList}`);
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  describe('getReportedBySet', () => {
    const baseUrl = ServiceUrlConstants.getReportedByList; // e.g., 'some/api/endpoint/with/#plant'

    it('should fetch reported by set and map response', () => {
      const plantName = 'PlantA';

      const mockResponse: SAPResponse<TReportedBySet> = {
        d: {

        }
      };

      service.getReportedBySet(plantName).subscribe((result) => {
        expect(result).toEqual(mockResponse.d);
      });

      const expectedUrl = baseUrl.replace('#plant', plantName);
      const req = httpMock.expectOne(expectedUrl);
      expect(req.request.method).toBe('GET');

      req.flush(mockResponse);
    });
  });

  it('should fetch part code set', () => {
    const mockResponse = { d: { results: ['Part1', 'Part2'] } };
    const category = 'Category1';

    service.getpartCodeSet(category).subscribe((data) => {
      expect(data).toEqual(mockResponse.d.results);
    });

    const req = httpMock.expectOne(
      ServiceUrlConstants.getpartCodeList.replace('#category', category)
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  it('should fetch CSRF token for work order', () => {
    const mockResponse = {
      headers: new HttpHeaders({ 'X-Csrf-Token': 'dummy-csrf-token' }),
    };

    service.getCSRFTokenWorkOrder().subscribe((token) => {
      expect(token).toBe('dummy-csrf-token');
    });

    const req = httpMock.expectOne(ServiceUrlConstants.getWorkOrderCSRFToken);
    expect(req.request.method).toBe('GET');
    expect(req.request.headers.get('X-Csrf-Token')).toBe('fetch');
    req.flush('', mockResponse);
  });

  it('should fetch CSRF token for notification', () => {
    const mockResponse = {
      headers: new HttpHeaders({ 'X-Csrf-Token': 'dummy-csrf-token' }),
    };

    service.getCSRFTokenNotification().subscribe((token) => {
      expect(token).toBe('dummy-csrf-token');
    });

    const req = httpMock.expectOne(
      ServiceUrlConstants.getNotificationCSRFToken
    );
    expect(req.request.method).toBe('GET');
    expect(req.request.headers.get('X-Csrf-Token')).toBe('fetch');
    req.flush('', mockResponse);
  });

  it('should create a notification', () => {
    // Arrange
    const notification: Notification = {
      __metadata: {
        id: '',
        uri: '',
        type: '',
      },
      NotifType: 'N2',
      Equipment: 'EQ123',
      ShortText: 'Test Notification',
      Priority: 'High',
      MalfunendDateTime: '2024-12-30T10:00:00',
      StrmlfnDateTime: '2024-12-30T08:00:00',
      PriorityText: 'High Priority',
      CodeGroup: 'CG01',
      Coding: 'CD123',
      Maintplant: 'Plant001',
      NotifNo: '12345',
      NoLongText: 'Detailed issue description',
      Reportedby: 'User001',
      NotifHeader_to_NotifItem: [],
      Maintactytype: '200',
      NotifDateTime: '2024-12-30T08:00:00',
      Equip_Desc: 'Equipment description',
      removeReason: '',
      NotifNum: '12345',
      Notiftype: 'Type1',
      NotifTypeDesc: 'Notification Type Description',
      Desc: 'Brief description of notification',
      CreatedDateTime: '2024-12-30T08:00:00',
      EquipDesc: 'Test Equipment Description',
      Plant: 'Plant001',
      EquipNum: 'EQ12345',
      SuperiorEquip: 'SE12345',
      ReportedBy: 'User001',
      ReportedByName: 'User Name',
      Notif_Number: '12345',
      BadBoxNo: 'Box001',
      OrderId: 'Order001',
    };

    const mockResponse = { d: { ...notification } };
    // Act
    service.createNotification(notification).subscribe((response) => {
      expect(response).toEqual(mockResponse.d);
    });

    // Mock CSRF token request
    const csrfReq = httpMock.expectOne(
      ServiceUrlConstants.getNotificationCSRFToken
    );
    expect(csrfReq.request.method).toBe('GET');
    csrfReq.flush(null, {
      headers: { 'X-Csrf-Token': mockCsrfToken },
    });

    // Mock POST request
    const req = httpMock.expectOne(ServiceUrlConstants.createNotification);
    expect(req.request.method).toBe('POST');
    expect(req.request.headers.get('X-Csrf-Token')).toBe(mockCsrfToken);
    expect(req.request.body).toEqual(notification);
    req.flush(mockResponse);
  });

  it('should fetch notification summary', () => {
    const mockResponse = { d: { summary: 'Test Summary' } };
    const notificationNumber = '12345';

    service.getNotificationSummary(notificationNumber).subscribe((data) => {
      expect(data).toEqual(mockResponse.d);
    });

    const req = httpMock.expectOne(
      ServiceUrlConstants.notificationSummary.replace(
        '#notificationNumber',
        notificationNumber
      )
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  it('should fetch work order summary', () => {
    const mockResponse = { d: { summary: 'Test Work Order Summary' } };
    const workOrderNumber = '67890';

    service.getWorkOrderSummary(workOrderNumber).subscribe((data) => {
      expect(data).toEqual(mockResponse.d);
    });

    const req = httpMock.expectOne(
      ServiceUrlConstants.workOrderSummary.replace(
        '#workOrderNumber',
        workOrderNumber
      )
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  it('should remove notification', () => {
    // Arrange
    const notifNo = '12345';
    const remReason = 'Test reason';
    const expectedUrl = `${ServiceUrlConstants.removeNotificationList}?NotifNo='${notifNo}'&RemReason='${remReason}'`;
    const mockResponse = { d: { success: true } };

    // Act
    service.removeNotification(notifNo, remReason).subscribe((response) => {
      expect(response).toEqual(mockResponse.d);
    });

    // Mock CSRF token request
    const csrfReq = httpMock.expectOne(
      ServiceUrlConstants.getNotificationCSRFToken
    );
    expect(csrfReq.request.method).toBe('GET');
    csrfReq.flush(null, {
      headers: { 'X-Csrf-Token': mockCsrfToken },
    });

    // Mock POST request
    const req = httpMock.expectOne(expectedUrl);
    expect(req.request.method).toBe('POST');
    expect(req.request.headers.get('X-Csrf-Token')).toBe(mockCsrfToken);
    req.flush(mockResponse);
  });

  it('should convert notification to work order', () => {
    // Arrange
    const maintPlant = '100';
    const notifNo = '12345';
    const maintActyType = '200';
    const mockResponse = { d: { success: true } };

    // Act
    service
      .convertNotifToWo(maintPlant, notifNo, maintActyType)
      .subscribe((response) => {
        expect(response).toEqual(mockResponse.d);
      });

    // Mock CSRF token request
    const csrfReq = httpMock.expectOne(
      ServiceUrlConstants.getNotificationCSRFToken
    );
    expect(csrfReq.request.method).toBe('GET');
    csrfReq.flush(null, {
      headers: { 'X-Csrf-Token': mockCsrfToken },
    });

    // Mock POST request to convert notification to work order
    const req = httpMock.expectOne(
      `${ServiceUrlConstants.convertNotificationToWO}?MaintPlant='${maintPlant}'&NotifNo='${notifNo}'&Maintactytype='${maintActyType}'`
    );
    expect(req.request.method).toBe('POST');
    expect(req.request.headers.get('X-Csrf-Token')).toBe(mockCsrfToken);
    req.flush(mockResponse);
  });

  it('should fetch measurement list', () => {
    const mockResponse = { d: { results: ['Measurement1', 'Measurement2'] } };
    const plant = 'Plant2';

    service.getMeasurementList(plant).subscribe((data) => {
      expect(data).toEqual(mockResponse.d);
    });

    const req = httpMock.expectOne(
      ServiceUrlConstants.measurementsList.replace('#plant', plant)
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  it('should get OR category list', () => {
    const mockResponse = { d: [{ categoryCode: 'A' }, { categoryCode: 'B' }] };

    service.getORcategoryList().subscribe((data) => {
      expect(data).toEqual(mockResponse.d);
    });

    const req = httpMock.expectOne(ServiceUrlConstants.getORCategoryList);
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  it('should get OR subcategory list for a given category', () => {
    const mockResponse = {
      d: [{ subCategoryCode: 'S1' }, { subCategoryCode: 'S2' }],
    };
    const categoryCode = 'A';

    service.getORSubcategoryList(categoryCode).subscribe((data) => {
      expect(data).toEqual(mockResponse.d);
    });

    const req = httpMock.expectOne(
      ServiceUrlConstants.getOrSubCategoryList.replace(
        '#category',
        categoryCode
      )
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  it('should retrieve the last three overrides', () => {
    const SWERK = 'I747';  // Example plant ID
    const EQUNR = '11-2046';  // Example equipment number

    const mockResponse = [
      { overrideId: '1', details: 'Override 1' },
      { overrideId: '2', details: 'Override 2' },
      { overrideId: '3', details: 'Override 3' }
    ];

    service.getlastThreeOverrides(SWERK, EQUNR).subscribe((response) => {
      expect(response).toEqual(mockResponse);  // Verify the response data matches the mock
    });

    // Expect the HTTP request to be made with the correct URL
    const req = httpMock.expectOne(
      ServiceUrlConstants.lastThreeOverrides.replace('#plant', SWERK).replace('#equnum', EQUNR)
    );

    expect(req.request.method).toBe('GET');  // Check that the request method is GET
    req.flush(mockResponse);  // Return the mock response when the request is flushed
  });

  it('should create crane override with CSRF token', () => {
    const mockResponse = { d: { success: true } };
    const mockRequest: PayLoadCreateCraneOverride = {
      __metadata: {
        type: 'CraneOverrideType',
        id: '1234',
        uri: '',
      },
      Equipment: '11-2046',
      Maintplant: 'I747',
      NotifNo: '',
      NoLongText: 'Mistaken override',
      Maintactytype: '029',
      NotifDateTime: new Date().toISOString(),
      NotifHeader_to_NotifItem: [
        {
          NotifNo: '1001',
          Objkey: 'OBJ001',
          TextLine: 'Test description 1',
          ActKey: '0001',
          ActSortNo: '0001',
          ActCodegrp: 'GRP1',
          ActCode: 'ACT1',
          ItemSortNo: '0001',
          CauseKey: 'CAUSE1',
          CauseSortNo: '0001',
          CauseText: 'Cause text 1',
          ItemKey: '0001',
          CauseCodegrp: 'CAT1',
          CauseCode: 'SC2',
          DlCodegrp: 'FE-CATG',
          Dlcode: 'CAT1',
        },
      ],
      BadBoxNo: 'BB123',
      NotifType: '',
    };

    jest
      .spyOn(service, 'getCSRFTokenNotification')
      .mockReturnValue(of('csrf-token'));

    service.createCraneOverride(mockRequest).subscribe((data) => {
      expect(data).toEqual(mockResponse);
    });

    const req = httpMock.expectOne(ServiceUrlConstants.createNotification);
    expect(req.request.method).toBe('POST');
    expect(req.request.headers.get('X-Csrf-Token')).toBe('csrf-token');
    expect(req.request.body).toEqual(mockRequest);
    req.flush(mockResponse);
  });

  it('should update measurement with CSRF token', () => {
    const mockResponse = { d: { success: true } };
    const mockRequest: MeasurementEquipment = {
      Plant: 'I747',
      Name1: 'Crane 11-2046',
      EquipNumber: '11-2046',
      CurrReading: '60.5',
      EquipDescr: 'Overhead Crane',
      LastCaptBy: 'User01',
      LastCaptByName: 'John Doe',
      LastCaptDateTime: new Date().toISOString(),
      LastReading: '50.5',
      MaintIntv: '30 days',
      MeasDocNo: '12345',
      MeasPoint: 'MP001',
      MeasPtNumber: '001'
    };

    jest.spyOn(service, 'getCSRFTokenWorkOrder').mockReturnValue(of('csrf-token'));

    service.updateMeasurement(mockRequest).subscribe((data) => {
      expect(data).toEqual(mockResponse);
    });

    const req = httpMock.expectOne(ServiceUrlConstants.measurementsUpdate);
    expect(req.request.method).toBe('POST');
    expect(req.request.headers.get('X-Csrf-Token')).toBe('csrf-token');
    expect(req.request.body).toEqual(mockRequest);
    req.flush(mockResponse);
  });

  it('should complete work order with CSRF token', () => {
    const orderId = '12345';
    const mockResponse = { d: { success: true } };

    jest
      .spyOn(service, 'getCSRFTokenWorkOrder')
      .mockReturnValue(of('csrf-token'));

    service.completeWo(orderId).subscribe((data) => {
      expect(data).toEqual(mockResponse);
    });

    const req = httpMock.expectOne(
      ServiceUrlConstants.completeWorkOrder.replace('#orderId', orderId)
    );
    expect(req.request.method).toBe('POST');
    expect(req.request.headers.get('X-Csrf-Token')).toBe('csrf-token');
    req.flush(mockResponse);
  });


  it('should get equipment status list', () => {
    const plantId = '123';
    const mockResponse: SAPResponse<TEqpAvlStatusSet> = { d: { /* mock data */ } };

    service.equipmentStatusList(plantId).subscribe((response) => {
      expect(response).toEqual(mockResponse.d);
    });

    const req = httpMock.expectOne(
      ServiceUrlConstants.equipmentStatusList.replace('#plantId', plantId)
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  it('should get equipment status data', () => {
    const plantId = '123';
    const mockResponse: TEqpStatusTxtSet = { /* mock data */ };

    service.getEquipmentStatusData(plantId).subscribe((response) => {
      expect(response).toEqual(mockResponse);
    });

    const req = httpMock.expectOne(
      ServiceUrlConstants.equipmentStatusDataList.replace('#plantId', plantId)
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  it('should get equipment sub-status data', () => {
    const plantId = '123';
    const mockResponse: SAPResponse<EquipmentSubStatusDataArray> = {
      d: {
        results: [
          {CATEGORY: '', STATUS: '', STATUSTXT:''}
        ],
      },
    };

    service.getEquipmentSubStatusData(plantId).subscribe((response) => {
      expect(response).toEqual(mockResponse.d);
    });

    const req = httpMock.expectOne(
      ServiceUrlConstants.equipmentSubStatusData.replace('#plantId', plantId)
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  it('should get equipment status more data', () => {
    const data = { WERKS: '123', EQUNR: '456' };
    const mockResponse: TEqpLongTxtSet = {
      d: {
        WERKS: '',
        EQUNR: '',
        NEWLONGTXT:'',
        __metadata: {
          id: '',
          uri: '',
          type: ''
        }
      },
    };

    service.getEquipmentStatusMoreData(data).subscribe((response) => {
      expect(response).toEqual(mockResponse);
    });

    const req = httpMock.expectOne(
      ServiceUrlConstants.equipmentStatusMoreData
        .replace('#plantId', data.WERKS)
        .replace('#equnr', data.EQUNR)
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  it('should call updateEquipmentStatus and make a POST request with correct URL and body', () => {
    const request = { equipmentId: '12345', status: 'active' };  // Replace with actual request data
    const mockResponse = { success: true };  // Mock response from the backend

    const equipmentStatus = [
      {
        BEGDTTIME: '2024-01-01T00:00:00',
        EQKTX: 'Test Equipment',
        EQUNR: 'EQ12345',
        EXRDTTIME: null,
        NEWLONGTXT: 'Some reason',
        STATUS: 'ACTIVE',
        SUBSTATUS: 'Available',
        WERKS: 'PLANT_1',
        AUFNR: '',
      },
    ];
    
    const reqBody = {
      WERKS: 'PLANT_1',
      EqpStHdToEqpAvlStatus: equipmentStatus,
    };

    // Mocking CSRF token return
    jest.spyOn(service, 'getCSRFTokenWorkOrder').mockReturnValue(of(mockCsrfToken));

    // Call the method
    service.updateEquipmentStatus(reqBody).subscribe(response => {
      expect(response).toEqual(mockResponse);
    });

    // Assert the HTTP request was made with the expected parameters
    const req = httpMock.expectOne(ServiceUrlConstants.equipmentStatusUpdate);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(reqBody);
    expect(req.request.headers.get('X-Csrf-Token')).toBe(mockCsrfToken);

    req.flush(mockResponse); // Simulate a successful response
  })

  it('EquipmentStatusBackDate POST Request', () => {
    const mockBackDateEquipmentStatus: backDateEquipmentStatus = {
      WERKS: 'PLANT_1',
      EQUNR: 'EQ12345',
      EQKTX: 'Test Equipment',
      STATUS: 'ACTIVE',
      STATUSTXT: 'Active status',
      SUBSTATUS: 'Available',
      SUBTXT: 'Equipment is available',
      BEGDTTIME: '2024-01-01T00:00:00',
      ENDDTTIME: '2024-01-02T00:00:00',
      NEWLONGTXT: 'New long text',
      EXBEGDTTIME: '2024-01-01T00:00:00',
    };
    const mockResponse: SAPResponse<backDateEquipmentStatus> = { d: mockBackDateEquipmentStatus };
    const requestBody = mockBackDateEquipmentStatus;

    // Mocking CSRF token return
    jest.spyOn(service, 'getCSRFTokenWorkOrder').mockReturnValue(of(mockCsrfToken));

    service.EquipmentStatusBackDate(requestBody).subscribe(response => {
      expect(response).toEqual(mockResponse);
    });

    const req = httpMock.expectOne(ServiceUrlConstants.equipmentStatusBackdate);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(requestBody);
    expect(req.request.headers.get('X-Csrf-Token')).toBe(mockCsrfToken);

    req.flush(mockResponse); // Simulate a successful response
  });

  it('should get equipment status list data', () => {
    const mockResponse: SAPResponse<any> = { d: [/* mock data */] };

    service.equipmentStatusListData().subscribe((response) => {
      expect(response).toEqual(mockResponse.d);
    });

    const req = httpMock.expectOne(ServiceUrlConstants.equipmentStatusListData);
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  it('should create a work order', () => {
    const mockWorkOrder: WorkOrder = {
      OrderId: '12345',
      OrderType: 'WO01',
      ActivityType: 'PM01',
      Equipment: 'EQ12345',
      Maintplant: 'PLANT1',
      LocWkCtr: 'WC01',
      Priority: '1',
      ShortText: 'Test work order',
      LongText: 'Detailed work order description',
      StartDate: '2024-01-01T08:00:00',
      FinishDate: '2024-01-02T18:00:00',
      StrmlfnDateTime: '2024-01-01T08:00:00',
      EndmlfnDateTime: '2024-01-02T18:00:00',
      CodeGroup: 'CG01',
      Coding: 'CODE123',
      WOStatus: 'OPEN',
      NotifDateTime: '2024-01-01T08:00:00',
      Reportedby: 'John Doe',
      RndOfInsp: 'No',
      WOHeadertoWOOperation: [new WOOperation()],
      NewLongText: 'Updated work order long text',
      RemStatus: 'Active',
      subEquipment: ''
    };
    
    const mockResponse: SAPResponse<WorkOrder> = { d: mockWorkOrder };

    const requestBody = mockWorkOrder;

    // Mocking CSRF token return
    jest.spyOn(service, 'getCSRFTokenWorkOrder').mockReturnValue(of('mock-csrf-token'));

    service.createWorkOrder(requestBody).subscribe(response => {
      expect(response).toEqual(mockResponse);
    });

    const req = httpMock.expectOne(ServiceUrlConstants.createWorkOrder);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(requestBody);
    expect(req.request.headers.get('X-Csrf-Token')).toBe('mock-csrf-token');
    req.flush(mockResponse);
    
  });

  describe('uploadAttachments', () => {
    it('should upload attachment successfully when CSRF token received', () => {
      const requestPayload = { 
        DocKey: 1,
        DoctoFileMulti: ''
       };
      const csrfToken = 'test-csrf-token';
      const mockResponse = { success: true } as unknown as SAPResponse<documentObj>;

      // Mock getCSRFTokenWorkOrder to return CSRF token
      jest.spyOn(service, 'getCSRFTokenWorkOrder').mockReturnValue(of(csrfToken));

      service.uploadAttachments(requestPayload).subscribe((response) => {
        expect(response).toEqual(mockResponse);
      });

      const req = httpMock.expectOne(ServiceUrlConstants.uploadAttachment);
      expect(req.request.headers.get('X-Csrf-Token')).toBe(csrfToken);
      req.flush(mockResponse);
    });

    it('should throw error if CSRF token is not received', (done) => {
      jest.spyOn(service, 'getCSRFTokenWorkOrder').mockReturnValue(of(''));

      service.uploadAttachments({} as documentObj).subscribe({
        next: () => fail('should have failed'),
        error: (err) => {
          expect(err.message).toBe('CSRF token not received');
          done();
        }
      });
    });
  });

  describe('showImage', () => {
    it('should fetch image blob successfully', () => {
      const request: ShowImageData = {
        DocKey: 'document123',
        FileName: 'image.png'
      };

      const encodedDocKey = encodeURIComponent(request.DocKey);
      const encodedFileName = encodeURIComponent(request.FileName);
      const url = ServiceUrlConstants.viewImage
        .replace('#docKey', encodedDocKey)
        .replace('#FileName', encodedFileName);

      const mockBlob = new Blob(['test'], { type: 'image/jpeg' });

      service.showImage(request).subscribe((blob) => {
        expect(blob).toBeInstanceOf(Blob);
        expect(blob.size).toBe(4);
      });

      const req = httpMock.expectOne(url);
      expect(req.request.responseType).toBe('blob');
      req.flush(mockBlob);
    });
  });

  describe('removeImage', () => {
    it('should delete image with proper headers and observe response', () => {
      const request: RemoveImageData = {
        body: {
          DocKey: 'doc123',
          FileName: 'file.png',
        },
        headers: {
          csrfToken: 'csrf-token-xyz'
        }
      };

      const url = ServiceUrlConstants.removeImage
        .replace('#docKey', encodeURIComponent(request.body.DocKey))
        .replace('#FileName', encodeURIComponent(request.body.FileName));

      service.removeImage(request).subscribe((response) => {
        expect(response).toBeDefined();
        expect(response.status).toBe(200);
      });

      const req = httpMock.expectOne(url);
      expect(req.request.headers.get('X-CSRF-Token')).toBe('csrf-token-xyz');
      expect(req.request.withCredentials).toBe(true);
      req.flush({}, { status: 200, statusText: 'OK' });
    });
  });

  //Get csrf token
  it('should return CSRF token from the response headers', () => {
    const mockCsrfToken = 'mock-token';
    service.getCsrfToken().subscribe((csrfToken) => {
      expect(csrfToken).toBe(mockCsrfToken);
    });

    const req = httpMock.expectOne(ServiceUrlConstants.getCSRFToken);
    expect(req.request.method).toBe('GET');
    expect(req.request.headers.get('X-Csrf-Token')).toBe('fetch');
    expect(req.request.headers.get('Content-Type')).toBe('application/xml');

    req.flush('', {
      headers: new HttpHeaders().set('X-Csrf-Token', mockCsrfToken),
    });
  });

  it('should return empty string if no CSRF token is found in response', () => {
    service.getCsrfToken().subscribe((csrfToken) => {
      expect(csrfToken).toBe('');
    });

    const req = httpMock.expectOne(ServiceUrlConstants.getCSRFToken);
    req.flush('', {
      headers: new HttpHeaders(),
    });
  });

  it('should handle error if request fails', () => {
    service.getCsrfToken().subscribe(
      () => {
        fail('Expected an error, but got a response');
      },
      (error) => {
        expect(error.status).toBe(500);
        expect(error.statusText).toBe('Internal Server Error');
      }
    );
    const req = httpMock.expectOne(ServiceUrlConstants.getCSRFToken);
    req.flush('Server error', { status: 500, statusText: 'Internal Server Error' });
  });

  //submit wo
  

});
