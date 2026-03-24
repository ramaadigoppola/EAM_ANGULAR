import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MultiselectdropdownComponent } from './multi-select-dropdown.component';
import { FormControl, FormsModule, ReactiveFormsModule, UntypedFormBuilder, UntypedFormControl, UntypedFormGroup } from '@angular/forms';
import { of } from 'rxjs';
import { SharedModule } from '../../shared.module';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { CommonModule } from '@angular/common';

describe('MultiselectdropdownComponent', () => {
  let component: MultiselectdropdownComponent;
  let fixture: ComponentFixture<MultiselectdropdownComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MultiselectdropdownComponent],
      imports: [
        ReactiveFormsModule, 
        FormsModule,
        CommonModule,
        MatFormFieldModule,
        MatSelectModule,
        BrowserAnimationsModule,
        SharedModule
      ]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(MultiselectdropdownComponent);
    component = fixture.componentInstance;

    component.form = new UntypedFormGroup({
      testControl: new UntypedFormControl(),
    });
    component.fieldFormControlName = 'testControl';
    component.labelName = 'Option';
    fixture.detectChanges();

  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should set placeholder for single selection dropdown', () => {
      component.labelName = 'Option';
      component.ngOnInit();
      expect(component.placeholder).toBe('Select an Option');
    });

    it('should set placeholder for multiple selection dropdown', () => {
      component.multiple = true;
      component.labelName = 'Option';
      component.ngOnInit();
      expect(component.placeholder).toBe('Select an Option');
    });

    it('should disable the dropdown if disabled input is true', () => {
      component.disabled = true;
      component.ngOnInit();
      expect(component.form.controls['testControl'].disabled).toBe(true);
    });
  });

  describe('onSelectionChange', () => {
    it('should emit the selected value for single selection', () => {
      const emitSpy = jest.spyOn(component.selectChange, 'emit');
      component.multiple = false;

      component.form.controls['testControl'].setValue('SelectedValue');
      component.onSelectionChange({ value: 'SelectedValue' });

      expect(emitSpy).toHaveBeenCalledWith('SelectedValue');
    });

    it('should clear the value if "None" is selected', () => {
      const emitSpy = jest.spyOn(component.selectChange, 'emit');
      component.multiple = false;

      component.onSelectionChange({ value: 'None' });

      expect(component.form.controls['testControl'].value).toBe('');
      expect(emitSpy).toHaveBeenCalledWith('');
    });
  });

  describe('getDisplayValue', () => {
    it('should return the value as is if inputValueLabel is not provided', () => {
      const result = component.getDisplayValue('TestValue');
      expect(result).toBe('TestValue');
    });

    it('should return the labeled value if inputValueLabel is provided', () => {
      component.inputValueLabel = 'name';
      const result = component.getDisplayValue({ name: 'TestName' });
      expect(result).toBe('TestName');
    });

    it('should return an empty string for null or undefined values', () => {
      expect(component.getDisplayValue(null)).toBe('');
      expect(component.getDisplayValue(undefined)).toBe('');
    });
  });

  describe('getMultipleDisplayValue', () => {
    it('should return an empty string if no values are selected', () => {
      const result = component.getMultipleDisplayValue([]);
      expect(result).toBe('');
    });

    it('should return the display value if one value is selected', () => {
      const value = { name: 'TestName' };
      component.inputValueLabel = 'name';
      const result = component.getMultipleDisplayValue([value]);
      expect(result).toBe('TestName');
    });

    it('should return a summary if multiple values are selected', () => {
      const values = [{ name: 'First' }, { name: 'Second' }, { name: 'Third' }];
      component.inputValueLabel = 'name';
      const result = component.getMultipleDisplayValue(values);
      expect(result).toBe('First (+2 others)');
    });
  });

});
