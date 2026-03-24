import {  FormGroup } from '@angular/forms';

export class FormValidationUtil {
  static getValidationMessage(form: FormGroup, controlName: string, customMessages?: { [key: string]: string }): string | null {
    const control = form.get(controlName);
    
    if (control && control.errors) {
      // Default error messages
      const defaultMessages: { [key: string]: string } = {
        required: 'This field is required',
        minlength: `Minimum length is ${control.errors['minlength']?.requiredLength} characters`,
        maxlength: `Maximum length is ${control.errors['maxlength']?.requiredLength} characters`,
        email: 'Please enter a valid email address',
        pattern: 'Invalid format',
      };

      // Combine default messages with custom messages (if provided)
      const messages = { ...defaultMessages, ...customMessages };
      
      // Get the first validation error key and return the corresponding message
      const firstErrorKey = Object.keys(control.errors)[0];
      return messages[firstErrorKey] || null;
    }
    
    return null;
  }

  static hasError(form: FormGroup, controlName: string): boolean {
    const control = form.get(controlName);
    // Explicitly check if the control is defined and return the boolean result
    return !!control && control.invalid && (control.dirty || control.touched);
  }
}
