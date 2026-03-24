import { TestBed } from '@angular/core/testing';

import { HttpInterceptorService } from './http-interceptor.service';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { HTTP_INTERCEPTORS, HttpClient } from '@angular/common/http';
import { NgxSpinnerService } from 'ngx-spinner';
import { ErrorHandlerService } from '../shared/services/error-handler.service';

describe('HttpInterceptorService', () => {
  let service: HttpInterceptorService;
  let httpMock: HttpTestingController;
  let httpClient: HttpClient;
  let spinnerService: NgxSpinnerService;

  const spinnerMock = {
    show: jest.fn(),
    hide: jest.fn()
  };

  const errorHandlerMock = {
    handleError: jest.fn()
  };

  beforeEach(() => {

    const mockSpinnerService = {
      show: jest.fn(),
      hide: jest.fn(),
    };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        HttpInterceptorService,
        { provide: NgxSpinnerService, useValue: mockSpinnerService },
        {
          provide: HTTP_INTERCEPTORS,
          useClass: HttpInterceptorService,
          multi: true,
        },
        { provide: NgxSpinnerService, useValue: spinnerMock },
        { provide: ErrorHandlerService, useValue: errorHandlerMock },
      ]
    });
    service = TestBed.inject(HttpInterceptorService);
    httpMock = TestBed.inject(HttpTestingController);
    httpClient = TestBed.inject(HttpClient);
    spinnerService = TestBed.inject(NgxSpinnerService);

  });

  afterEach(() => {
    jest.clearAllMocks();
    httpMock?.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });


  it('should show spinner on request and hide on response', () => {
    httpClient.get('/test').subscribe();

    // Check if spinner is shown on request
    expect(spinnerService.show).toHaveBeenCalled();

    const req = httpMock.expectOne('/test');
    req.flush({ data: 'test' });

    // Check if spinner is hidden on response
    expect(spinnerService.hide).toHaveBeenCalled();
  });

  it('should add "Content-Type: application/json" header', () => {
    httpClient.get('/test').subscribe();

    const req = httpMock.expectOne('/test');
    expect(req.request.headers.get('Content-Type')).toBe('application/json');
    req.flush({ data: 'test' });
  });

  it('should hide spinner on error response', () => {
    httpClient.get('/test').subscribe({
      error: () => { /* no-op */ },
    });

    const req = httpMock.expectOne('/test');
    req.error(new ErrorEvent('network error'));

    expect(spinnerService.hide).toHaveBeenCalled();
  });

  it('should finalize by hiding spinner even when requests are pending', () => {
    httpClient.get('/test1').subscribe();
    httpClient.get('/test2').subscribe();

    const req1 = httpMock.expectOne('/test1');
    const req2 = httpMock.expectOne('/test2');

    req1.flush({ data: 'test1' });
    req2.flush({ data: 'test2' });

    expect(spinnerService.hide).toHaveBeenCalledTimes(2); // Verify hide called after each request
  });

});
