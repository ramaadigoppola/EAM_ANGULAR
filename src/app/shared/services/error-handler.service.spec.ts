import { ErrorHandlerService } from './error-handler.service';
import { ToastrService } from 'ngx-toastr';

describe('ErrorHandlerService', () => {
  let service: ErrorHandlerService;
  let toastrService: jest.Mocked<ToastrService>;

  beforeEach(() => {
    toastrService = {
      error: jest.fn(),
    } as any;

    service = new ErrorHandlerService(toastrService);
  });

  it('should handle 504 error with timeout message', () => {
    const error = { status: 504 };

    service.handleError(error);

    expect(toastrService.error).toHaveBeenCalledWith(
      expect.stringContaining('The data for the selected date range is too large'),
      'Error'
    );
  });

  it('should display specific messages from errorDetails', () => {
    const error = {
      responseText: JSON.stringify({
        error: {
          innererror: {
            errordetails: [
              { message: 'Specific error 1' },
              { message: 'Specific error 2' },
            ]
          }
        }
      })
    };

    service.handleError(error);

    expect(toastrService.error).toHaveBeenCalledWith(
      'Specific error 1\nSpecific error 2',
      'Error'
    );
  });

  it('should filter out generic messages and only show meaningful ones', () => {
    const error = {
      responseText: JSON.stringify({
        error: {
          innererror: {
            errordetails: [
              { message: 'An exception was raised' },
              { message: 'Specific meaningful error' },
              { message: 'Exception raised without specific error' }
            ]
          }
        }
      })
    };

    service.handleError(error);

    expect(toastrService.error).toHaveBeenCalledWith(
      'Specific meaningful error',
      'Error'
    );
  });

  it('should show generic message when no error details present', () => {
    const error = {
      responseText: JSON.stringify({
        error: {
          innererror: {
            errordetails: []
          }
        }
      })
    };

    service.handleError(error);

    expect(toastrService.error).toHaveBeenCalledWith(
      'Something went wrong while fetching data, Please try again later.',
      'Error'
    );
  });

  it('should show generic message on JSON parsing failure', () => {
    const error = {
      responseText: 'not-a-valid-json'
    };

    service.handleError(error);

    expect(toastrService.error).toHaveBeenCalledWith(
      'Something went wrong while fetching data, Please try again later.',
      'Error'
    );
  });
});
