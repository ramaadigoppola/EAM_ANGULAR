import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { PreventiveMaintenanceService } from './preventive-maintenance.service';
import { ServiceUrlConstants } from '../configs/services.urls.constants';
import { PmNotification } from '../shared/models/pmNotification.interface';

describe('PreventiveMaintenanceService', () => {
  let service: PreventiveMaintenanceService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [PreventiveMaintenanceService],
    });

    service = TestBed.inject(PreventiveMaintenanceService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  describe('getCSRFTokenNotification', () => {
    it('should request CSRF token and return it', () => {
      service.getCSRFTokenNotification().subscribe((token) => {
        expect(token).toBe('dummy-csrf-token');
      });

      const req = httpMock.expectOne(ServiceUrlConstants.getNotificationCSRFToken);
      expect(req.request.method).toBe('GET');
      expect(req.request.headers.get('X-Csrf-Token')).toBe('fetch');
      req.flush('', { headers: { 'X-Csrf-Token': 'dummy-csrf-token' } });
    });

    it('should return an empty string if CSRF token is missing', () => {
      service.getCSRFTokenNotification().subscribe((token) => {
        expect(token).toBe('');
      });

      const req = httpMock.expectOne(ServiceUrlConstants.getNotificationCSRFToken);
      req.flush('', { headers: {} });
    });
  });

  describe('getPMTrackerList', () => {
    it('should make an HTTP GET request with correct URL', () => {
      const plant = 'Plant1';
      const start = '2025-01-01';
      const end = '2025-01-31';
      const expectedUrl = ServiceUrlConstants.pmTrackerList
        .replace('#plant', plant)
        .replace('#startDate', start)
        .replace('#endDate', end);

      service.getPMTrackerList(plant, start, end).subscribe();

      const req = httpMock.expectOne(expectedUrl);
      expect(req.request.method).toBe('GET');
      req.flush({});
    });
  });

  describe('getPMPlannerData', () => {
    it('should make an HTTP GET request with correct URL', () => {
      const plant = 'Plant1';
      const start = '2025-01-01';
      const end = '2025-01-31';
      const oprType = 'TypeA';
      const expectedUrl = ServiceUrlConstants.pmPlannerData
        .replace('#plant', plant)
        .replace('#startDate', start)
        .replace('#endDate', end)
        .replace('#OprType', oprType);

      service.getPMPlannerData(plant, start, end, oprType).subscribe();

      const req = httpMock.expectOne(expectedUrl);
      expect(req.request.method).toBe('GET');
      req.flush({});
    });
  });

  describe('createPmNotification', () => {
    it('should fetch CSRF token and then make a POST request', () => {
      const mockNotification: PmNotification = { /* Mock Notification Data */ } as PmNotification;
      const csrfToken = 'test-csrf-token';
      const expectedUrl = ServiceUrlConstants.pmCreateNotification;

      service.createPmNotification(mockNotification).subscribe();

      // Expect first request to fetch CSRF token
      const tokenReq = httpMock.expectOne(ServiceUrlConstants.getNotificationCSRFToken);
      tokenReq.flush('', { headers: { 'X-Csrf-Token': csrfToken } });

      // Expect second request to send the notification
      const postReq = httpMock.expectOne(expectedUrl);
      expect(postReq.request.method).toBe('POST');
      expect(postReq.request.headers.get('X-Csrf-Token')).toBe(csrfToken);
      postReq.flush({});
    });

    it('should throw an error if CSRF token is missing', (done) => {
      const mockNotification: PmNotification = {} as PmNotification;

      service.createPmNotification(mockNotification).subscribe({
        error: (err) => {
          expect(err.message).toBe('CSRF token not received');
          done();
        },
      });

      const req = httpMock.expectOne(ServiceUrlConstants.getNotificationCSRFToken);
      req.flush('', { headers: {} });
    });
  });
});
