import {
  HttpEvent,
  HttpHandler,
  HttpRequest,
  HttpResponse,
  HttpErrorResponse,
} from '@angular/common/http';
import { Injectable } from '@angular/core';
import { NgxSpinnerService } from 'ngx-spinner';
import { Observable, throwError } from 'rxjs';
import { catchError, map, finalize } from 'rxjs/operators';
import { ErrorHandlerService } from '../shared/services/error-handler.service';

@Injectable({
  providedIn: 'root',
})
export class HttpInterceptorService {
  private totalRequests = 0;

  constructor(private spinner: NgxSpinnerService,
    private errorHandler: ErrorHandlerService) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {

    const hideSpinner = req.headers.get('X-Hide-Spinner') === 'true' ? true : false;

    if (!hideSpinner) {
      this.totalRequests++;
      this.spinner.show();
    }

    // Clone the request to add new headers
    const clonedRequest = req.clone({
      headers: req.headers.set('Content-Type', 'application/json'),
    });

    return next.handle(clonedRequest).pipe(
      map((event: HttpEvent<any>) => {
        if (event instanceof HttpResponse && !hideSpinner) {
          this.totalRequests--;
          if (this.totalRequests === 0) {
            this.spinner.hide();
          }
        }
        return event;
      }),
      catchError((error: HttpErrorResponse) => {
        if (!hideSpinner) {
          this.totalRequests--;
          if (this.totalRequests <= 0) {
            this.spinner.hide();
          }
        }
        this.errorHandler.handleError(error); 
        return throwError(() => error);
      }),
      finalize(() => {
        if (!hideSpinner) {
          this.totalRequests--;
          if (this.totalRequests <= 0) {
            this.totalRequests = 0;
            this.spinner.hide();
          }
        }
      })
    );
  }

}
