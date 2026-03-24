import { TestBed } from '@angular/core/testing';
import { ToasterService } from './toaster.service';
import { ToastrService } from 'ngx-toastr';

describe('ToasterService', () => {
  let service: ToasterService;
  let toastrService: jest.Mocked<ToastrService>;

  beforeEach(() => {
    const toastrMock = {
      clear: jest.fn(),
      success: jest.fn(),
      error: jest.fn(),
    } as unknown as jest.Mocked<ToastrService>;

    TestBed.configureTestingModule({
      providers: [
        ToasterService,
        { provide: ToastrService, useValue: toastrMock }
      ],
    });

    service = TestBed.inject(ToasterService);
    toastrService = TestBed.inject(ToastrService) as jest.Mocked<ToastrService>;
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should call toastr.clear and toastr.success with the success message', () => {
    const successMessage = 'Operation successful!';
    service.showSuccess(successMessage);

    expect(toastrService.clear).toHaveBeenCalledTimes(1);
    expect(toastrService.success).toHaveBeenCalledWith(successMessage);
  });

  it('should call toastr.clear and toastr.error with the error message', () => {
    const errorMessage = 'An error occurred!';
    service.showError(errorMessage);

    expect(toastrService.clear).toHaveBeenCalledTimes(1);
    expect(toastrService.error).toHaveBeenCalledWith(errorMessage);
  });
});
