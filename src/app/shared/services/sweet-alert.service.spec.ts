import { TestBed } from '@angular/core/testing';
import Swal from 'sweetalert2';
import { of } from 'rxjs';
import { SweetAlertService } from './sweet-alert.service';
import { ACTIONS } from '../enums/common.enums';

jest.mock('sweetalert2', () => ({
  fire: jest.fn(),
  getInput: jest.fn(),
  showValidationMessage: jest.fn(),
}));

describe('SweetAlertService', () => {
  let service: SweetAlertService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [SweetAlertService],
    });
    service = TestBed.inject(SweetAlertService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('openConfirmationDialog', () => {
    it('should call Swal.fire with the correct parameters and return ACTIONS.OK when confirmed', (done) => {
      (Swal.fire as jest.Mock).mockResolvedValue({ isConfirmed: true });

      const title = 'Confirmation';
      const message = 'Are you sure?';
      service.openConfirmationDialog(title, message).subscribe((result) => {
        expect(result).toBe(ACTIONS.OK);
        expect(Swal.fire).toHaveBeenCalledWith({
          icon: 'question',
          title: title,
          html: message,
          showCancelButton: true,
          confirmButtonText: ACTIONS.OK,
          cancelButtonText: 'CANCEL',
          customClass: {
            confirmButton: 'swal2-confirm-button',
            cancelButton: 'swal2-cancel-button',
          },
        });
        done();
      });
    });

    it('should return ACTIONS.CANCEL when dismissed', (done) => {
      (Swal.fire as jest.Mock).mockResolvedValue({ isConfirmed: false });

      service.openConfirmationDialog('Warning', 'Proceed?').subscribe((result) => {
        expect(result).toBe(ACTIONS.CANCEL);
        done();
      });
    });
  });

  describe('openInputDialog', () => {
    it('should call Swal.fire with input parameters and return the input value on confirm', (done) => {
      const inputValue = 'This is a reason.';
      (Swal.fire as jest.Mock).mockResolvedValue({ isConfirmed: true, value: inputValue });

      const title = 'Input Required';
      const message = 'Provide a reason:';
      service.openInputDialog(title, message).subscribe((result) => {
        expect(result).toBe(inputValue);
        expect(Swal.fire).toHaveBeenCalledWith({
          title: title,
          html: `${message}`,
          input: 'textarea',
          inputPlaceholder: 'Remove Reason Description',
          showCancelButton: true,
          confirmButtonText: ACTIONS.YES,
          cancelButtonText: ACTIONS.CANCEL,
          customClass: {
            confirmButton: 'swal2-confirm-button',
            cancelButton: 'swal2-cancel-button',
          },
          didOpen: expect.any(Function),
          preConfirm: expect.any(Function),
        });
        done();
      });
    });

    it('should execute "didOpen" and style the textarea', () => {
      const mockTextarea = { style: { resize: '', maxLength: 0 } } as any;
      (Swal.getInput as jest.Mock).mockReturnValue(mockTextarea);
      (Swal.fire as jest.Mock).mockImplementation((config: any) => {
        config.didOpen(); // Invoke didOpen manually during the test
        return Promise.resolve({ isConfirmed: false });
      });
      service.openInputDialog('Title', 'Message').subscribe();
      expect(Swal.getInput).toHaveBeenCalled();
      expect(mockTextarea.style.resize).toBe('none');
      expect(mockTextarea.maxLength).toBe(1024);
    });
  
    it('should execute "preConfirm" and validate input', () => {
      // Mock empty input value
      const mockInputValue = '';
      const mockInputElement = { value: mockInputValue } as any;
  
      // Mock Swal.getInput to return the input element
      (Swal.getInput as jest.Mock).mockReturnValue(mockInputElement);
  
      // Mock Swal.fire to capture the configuration object
      (Swal.fire as jest.Mock).mockImplementation((config: any) => {
        const result = config.preConfirm(); // Manually invoke preConfirm
        return Promise.resolve(result ? { isConfirmed: true, value: result } : { isConfirmed: false });
      });
  
      // Call the openInputDialog method
      service.openInputDialog('Title', 'Message').subscribe((result) => {
        expect(Swal.getInput).toHaveBeenCalled();
        expect(Swal.showValidationMessage).toHaveBeenCalledWith('Please provide a reason');
        expect(result).toBeNull(); // Validation failed, so result should be null
      });
    });
  
    it('should execute "preConfirm" and return input value when valid', () => {
      // Mock valid input value
      const mockInputValue = 'Valid reason';
      const mockInputElement = { value: mockInputValue } as any;
  
      // Mock Swal.getInput to return the input element
      (Swal.getInput as jest.Mock).mockReturnValue(mockInputElement);
  
      // Mock Swal.fire to capture the configuration object
      (Swal.fire as jest.Mock).mockImplementation((config: any) => {
        const result = config.preConfirm(); // Manually invoke preConfirm
        return Promise.resolve(result ? { isConfirmed: true, value: result } : { isConfirmed: false });
      });
  
      // Call the openInputDialog method
      service.openInputDialog('Title', 'Message').subscribe((result) => {
        expect(Swal.getInput).toHaveBeenCalled();
        expect(result).toBe(mockInputValue); // Valid input, so result should match input value
      });
    });
    
    it('should return null when dismissed', (done) => {
      (Swal.fire as jest.Mock).mockResolvedValue({ isConfirmed: false });

      service.openInputDialog('Input Required', 'Provide a reason:').subscribe((result) => {
        expect(result).toBeNull();
        done();
      });
    });
  });

  describe('getDialogIcon', () => {
    it('should return "question" for "confirmation"', () => {
      expect(service['getDialogIcon']('confirmation')).toBe('question');
    });

    it('should return "warning" for "warning"', () => {
      expect(service['getDialogIcon']('warning')).toBe('warning');
    });

    it('should return "success" for "success"', () => {
      expect(service['getDialogIcon']('success')).toBe('success');
    });

    it('should return "info" for any other title', () => {
      expect(service['getDialogIcon']('random')).toBe('info');
    });
  });

  it('should open success dialog with correct parameters', (done) => {
    const title = 'Success!';
    const message = 'Operation completed.';
    const mockIcon = 'success';

    jest.spyOn(service, 'getDialogIcon').mockReturnValue(mockIcon);
    (Swal.fire as jest.Mock).mockResolvedValue({});

    service.openSuccessDialog(title, message).subscribe(() => {
      expect(Swal.fire).toHaveBeenCalledWith({
        icon: mockIcon,
        title: title,
        html: message,
        showCancelButton: false,
        timer: 3000,
      });
      done();
    });
  });

  it('should open attach error dialog and return PROCEED when confirmed', (done) => {
    const title = 'Error!';
    const message = 'An error occurred.';
    const mockIcon = 'info';

    jest.spyOn(service, 'getDialogIcon').mockReturnValue(mockIcon);
    (Swal.fire as jest.Mock).mockResolvedValue({ isConfirmed: true });

    service.openAttachErrorDialog(title, message).subscribe((result) => {
      expect(Swal.fire).toHaveBeenCalledWith({
        icon: mockIcon,
        title: title,
        html: message,
        showCancelButton: true,
        confirmButtonText: ACTIONS.PROCEED,
        cancelButtonText: ACTIONS.RETRY,
      });
      expect(result).toBe(ACTIONS.PROCEED);
      done();
    });
  });

  it('should open attach error dialog and return RETRY when canceled', (done) => {
    (Swal.fire as jest.Mock).mockResolvedValue({ isConfirmed: false });

    service.openAttachErrorDialog('Error', 'An error occurred.').subscribe((result) => {
      expect(result).toBe(ACTIONS.RETRY);
      done();
    });
  });

});
