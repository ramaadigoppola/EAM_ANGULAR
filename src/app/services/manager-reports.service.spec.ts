 import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ManagerDashboardReportService } from './manager-reports.service';
import { ServiceUrlConstants } from '../configs/services.urls.constants';
import { SAPResponse } from '../shared/models/types';
import { EqpLongTxtSetResponse, TEqpLongTxtSetResponse } from '../shared/models/downtimereport.interface';

describe('ManagerDashboardReportService', () => {
  let service: ManagerDashboardReportService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ManagerDashboardReportService],
    });

    service = TestBed.inject(ManagerDashboardReportService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should call getDowntimereportData with the correct URL', () => {
    const mockResponse: SAPResponse<TEqpLongTxtSetResponse> = {
      d: {
        results: [] as EqpLongTxtSetResponse[],
      },
    };

    const reptype = 'daily';
    const flift = '123';
    const expectedUrl = ServiceUrlConstants.downtimeReportList
      .replace('#REPTYPE', reptype)
      .replace('#FLIFT', flift);

    service.getDowntimereportData(reptype, flift).subscribe((response) => {
      expect(response).toEqual(mockResponse);
    });

    const req = httpMock.expectOne(expectedUrl);
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  it('should handle error when API fails', () => {
    const reptype = 'daily';
    const flift = '123';
    const expectedUrl = ServiceUrlConstants.downtimeReportList
      .replace('#REPTYPE', reptype)
      .replace('#FLIFT', flift);

    service.getDowntimereportData(reptype, flift).subscribe({
      next: () => fail('Expected an error, but got a response'),
      error: (error) => {
        expect(error.status).toBe(500);
        expect(error.statusText).toBe('Internal Server Error');
      },
    });

    const req = httpMock.expectOne(expectedUrl);
    req.flush('Error fetching data', {
      status: 500,
      statusText: 'Internal Server Error',
    });
  });

  it('should handle empty startDate, endDate, and repType gracefully', () => {
    const plantName = 'XYZ';

    service.getManagerReportTerminalWorkOrderCount(plantName, undefined, undefined, undefined, false).subscribe();

    const req = httpMock.expectOne((request) => {
      return request.url.includes(ServiceUrlConstants.WorkorderListCount.replace('#plant', plantName)) &&
        request.headers.get('X-Hide-Spinner') === 'false';
    });

    expect(req.request.method).toBe('GET');
    req.flush({});
  });

  it('should call correct URL for getTerminalReportData', () => {
    const isForklift = 'X';

    service.getTerminalReportData(isForklift).subscribe();

    const expectedUrl = ServiceUrlConstants.terminalReportList.replace('#FLIFT', isForklift);

    const req = httpMock.expectOne(expectedUrl);
    expect(req.request.method).toBe('GET');
    req.flush({ d: { results: [] } });
  });

  it('should include RepType in the URL when provided', () => {
    const plantName = 'TestPlant';
    const repType = 'Summary';
    service.getManagerReportTerminalWorkOrderCount(plantName, undefined, undefined, repType).subscribe();
    const req = httpMock.expectOne((request) => 
      request.url.includes(`RepType eq '${repType}'`)
    );
    expect(req.request.method).toBe('GET');
    req.flush({});
  });

  it('should insert filter before &$format=json if present in the URL', () => {
    const plantName = 'TestPlant';
    const startDate = '2024-01-01';
    const endDate = '2024-01-31';

    const httpGetSpy = jest.spyOn(service['http'], 'get').mockReturnValue({ subscribe: jest.fn() } as any);

    service.getManagerReportTerminalWorkOrderCount(plantName, startDate, endDate);

    const calledUrl = httpGetSpy.mock.calls[0][0];
    
    expect(calledUrl).toContain(`FromDate eq '${startDate}'`);
    expect(calledUrl).toContain(`ToDate eq '${endDate}'`);
    expect(calledUrl.indexOf('FromDate')).toBeLessThan(calledUrl.indexOf('&$format=json'));

    httpGetSpy.mockRestore();
  });

  it('should call getCraneOverrideCount with correct parameters and X-Hide-Spinner as true', () => {
    const plantName = 'PLANT123';
    const startDate = '2025-01-01';
    const endDate = '2025-01-31';
    const hideSpinner = true;

    const expectedUrl = ServiceUrlConstants.craneOverrideCount
      .replace('#plant', plantName)
      .replace('#startDate', startDate)
      .replace('#endDate', endDate);

    service.getCraneOverrideCount(plantName, startDate, endDate, hideSpinner).subscribe((res) => {
      expect(res).toBeTruthy();
    });

    const req = httpMock.expectOne((request) =>
      request.url === expectedUrl && request.headers.get('X-Hide-Spinner') === 'true'
    );

    expect(req.request.method).toBe('GET');
    req.flush({ count: 5 });
  });

  it('should call getCraneOverrideCount with X-Hide-Spinner as false', () => {
    const plantName = 'PLANT999';
    const startDate = '2025-02-01';
    const endDate = '2025-02-28';
    const hideSpinner = false;

    const expectedUrl = ServiceUrlConstants.craneOverrideCount
      .replace('#plant', plantName)
      .replace('#startDate', startDate)
      .replace('#endDate', endDate);

    service.getCraneOverrideCount(plantName, startDate, endDate, hideSpinner).subscribe((res) => {
      expect(res).toBeTruthy();
    });

    const req = httpMock.expectOne((request) =>
      request.url === expectedUrl && request.headers.get('X-Hide-Spinner') === 'false'
    );

    expect(req.request.method).toBe('GET');
    req.flush({ count: 3 });
  });

  it('should call getManagerReportTerminalWorkOrderCount with X-Hide-Spinner as true', () => {
    const plantName = 'XYZ';
    const startDate = '2025-03-01';
    const endDate = '2025-03-31';
    const repType = 'Detail';
    const hideSpinner = true;

    service
      .getManagerReportTerminalWorkOrderCount(plantName, startDate, endDate, repType, hideSpinner)
      .subscribe((res) => {
        expect(res).toBeTruthy();
      });

    const req = httpMock.expectOne((request) =>
      request.url.includes(`RepType eq '${repType}'`) &&
      request.headers.get('X-Hide-Spinner') === 'true'
    );

    expect(req.request.method).toBe('GET');
    req.flush({ count: 7 });
  });

});
