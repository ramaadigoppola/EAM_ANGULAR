import { TestBed } from '@angular/core/testing';
import { WorkOrderService } from './work-order.service';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ManagerService } from './manager.service';
import { ServiceUrlConstants } from '../configs/services.urls.constants';
import { of } from 'rxjs';

describe('WorkOrderService', () => {
  let service: WorkOrderService;
  let httpMock: HttpTestingController;
  let managerService: jest.Mocked<ManagerService>;

  const managerServiceMock = {
    getCSRFTokenWorkOrder: jest.fn(),
  } as unknown as jest.Mocked<ManagerService>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        WorkOrderService, 
        { provide: ManagerService, useValue: managerServiceMock },
      ],
    });
    service = TestBed.inject(WorkOrderService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify(); // Ensure no unmatched requests
  });

  // Utility function for resetting mocks
  afterEach(() => jest.clearAllMocks());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should call the correct URL for getWorkOrderOperations', () => {
    const workOrderNumber = 'WO123';
    const mockResponse = { data: 'mockData' };
  
    service.getWorkOrderOperations(workOrderNumber).subscribe((response) => {
      expect(response).toEqual(mockResponse);
    });
  
    const req = httpMock.expectOne(
      ServiceUrlConstants.workOrderOperations.replace('#workOrderNumber', workOrderNumber)
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse); // Simulate HTTP response
  });

  it('should send a POST request with CSRF token for createUpdateWorkOrderOperations', () => {
    const payload = { key: 'value' };
    const csrfToken = 'mockCsrfToken';
    const mockResponse = { success: true };
  
    managerServiceMock.getCSRFTokenWorkOrder.mockReturnValue(of(csrfToken));
  
    service.createUpdateWorkOrderOperations(payload).subscribe((response) => {
      expect(response).toEqual(mockResponse);
    });
  
    const req = httpMock.expectOne(ServiceUrlConstants.workOrderOperationsCreateUpdate);
    expect(req.request.method).toBe('POST');
    expect(req.request.headers.get('X-Csrf-Token')).toBe(csrfToken);
    req.flush(mockResponse); // Simulate HTTP response
  });

  it('should send a DELETE request with CSRF token for deleteWorkOrderOperation', () => {
    const payload = { orderId: '123', activityId: '456' };
    const csrfToken = 'mockCsrfToken';
    const mockResponse = { success: true };
  
    const expectedUrl = ServiceUrlConstants.workOrderOperationsCreateUpdate.replace('?', '') +
      `(Orderid='${payload.orderId}',Activity='${payload.activityId}')`;
  
    managerServiceMock.getCSRFTokenWorkOrder.mockReturnValue(of(csrfToken));
  
    service.deleteWorkOrderOperation(payload).subscribe((response) => {
      expect(response).toEqual(mockResponse);
    });
  
    const req = httpMock.expectOne(expectedUrl);
    expect(req.request.method).toBe('DELETE');
    expect(req.request.headers.get('X-Csrf-Token')).toBe(csrfToken);
    req.flush(mockResponse); // Simulate HTTP response
  });

  it('should throw an error if CSRF token is not received for createUpdateWorkOrderOperations', (done) => {
    const payload = { key: 'value' };
    managerServiceMock.getCSRFTokenWorkOrder.mockReturnValue(of('')); // Mock null token
  
    service.createUpdateWorkOrderOperations(payload).subscribe({
      next: () => {
        // Fail the test if no error is thrown
        fail('Expected error to be thrown');
      },
      error: (error) => {
        expect(error.message).toBe('CSRF token not received');
        done();
      },
    });
  });

  it('should throw an error if CSRF token is not received for deleteWorkOrderOperation', (done) => {
    const payload = { orderId: '123', activityId: '456' };
    managerServiceMock.getCSRFTokenWorkOrder.mockReturnValue(of('')); // Mock null token
  
    service.deleteWorkOrderOperation(payload).subscribe({
      next: () => {
        // Fail the test if no error is thrown
        fail('Expected error to be thrown');
      },
      error: (error) => {
        expect(error.message).toBe('CSRF token not received');
        done();
      },
    });
  });

});
