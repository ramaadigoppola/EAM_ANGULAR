import { FormControl, FormGroup, Validators } from '@angular/forms';
import { FormValidationUtil } from './form-validation.util';

describe('FormValidationUtil', () => {
  describe('getValidationMessage', () => {
    it('should return null if there are no errors', () => {
      const form = new FormGroup({
        email: new FormControl('', []), // No validators
      });

      const result = FormValidationUtil.getValidationMessage(form, 'email');
      expect(result).toBeNull();
    });

    it('should return the "required" error message', () => {
      const form = new FormGroup({
        email: new FormControl('', [Validators.required]),
      });

      form.get('email')?.markAsTouched(); // Simulate the control being touched

      const result = FormValidationUtil.getValidationMessage(form, 'email');
      expect(result).toBe('This field is required');
    });

    it('should return the "minlength" error message', () => {
      const form = new FormGroup({
        username: new FormControl('ab', [Validators.minLength(5)]),
      });

      const result = FormValidationUtil.getValidationMessage(form, 'username');
      expect(result).toBe('Minimum length is 5 characters');
    });

    it('should return the first error message if there are multiple errors', () => {
      const form = new FormGroup({
        username: new FormControl('', [
          Validators.required,
          Validators.minLength(5),
        ]),
      });

      form.get('username')?.markAsTouched(); // Simulate the control being touched

      const result = FormValidationUtil.getValidationMessage(form, 'username');
      expect(result).toBe('This field is required'); // Expect 'required' to be prioritized
    });

    it('should use a custom error message if provided', () => {
      const customMessages = {
        required: 'Custom required message',
      };

      const form = new FormGroup({
        username: new FormControl('', [Validators.required]),
      });

      const result = FormValidationUtil.getValidationMessage(
        form,
        'username',
        customMessages
      );
      expect(result).toBe('Custom required message');
    });

    it('should fall back to default message if custom message is not defined', () => {
      const customMessages = {
        minlength: 'Custom minlength message',
      };

      const form = new FormGroup({
        username: new FormControl('', [Validators.required]),
      });

      const result = FormValidationUtil.getValidationMessage(
        form,
        'username',
        customMessages
      );
      expect(result).toBe('This field is required');
    });
  });

  describe('hasError', () => {
    it('should return false if the control is valid', () => {
      const form = new FormGroup({
        email: new FormControl('test@example.com', [Validators.email]),
      });

      const result = FormValidationUtil.hasError(form, 'email');
      expect(result).toBe(false);
    });

    it('should return false if the control is invalid but not touched or dirty', () => {
      const form = new FormGroup({
        email: new FormControl('', [Validators.required]),
      });

      const result = FormValidationUtil.hasError(form, 'email');
      expect(result).toBe(false);
    });

    it('should return true if the control is invalid and touched', () => {
      const form = new FormGroup({
        email: new FormControl('', [Validators.required]),
      });

      form.get('email')?.markAsTouched(); // Simulate the control being touched

      const result = FormValidationUtil.hasError(form, 'email');
      expect(result).toBe(true);
    });

    it('should return true if the control is invalid and dirty', () => {
      const form = new FormGroup({
        email: new FormControl('', [Validators.required]),
      });

      form.get('email')?.markAsDirty(); // Simulate the control being dirty

      const result = FormValidationUtil.hasError(form, 'email');
      expect(result).toBe(true);
    });
  });
});
