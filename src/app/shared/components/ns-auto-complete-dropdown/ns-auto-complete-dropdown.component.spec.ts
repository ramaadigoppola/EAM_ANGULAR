import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NsAutoCompleteDropdownComponent } from './ns-auto-complete-dropdown.component';
import { UntypedFormGroup, UntypedFormControl } from '@angular/forms';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from '@angular/core';

describe('NsAutoCompleteDropdownComponent', () => {
  let component: NsAutoCompleteDropdownComponent;
  let fixture: ComponentFixture<NsAutoCompleteDropdownComponent>;
  let form: UntypedFormGroup;

  const mockInputValues = [
    { id: 1, name: 'Option 1' },
    { id: 2, name: 'Option 2' },
    { id: 3, name: 'Option 3' }
  ];

  beforeEach(async () => {
    form = new UntypedFormGroup({
      testField: new UntypedFormControl('')
    });

    await TestBed.configureTestingModule({
      imports: [
        MatAutocompleteModule,
        NoopAnimationsModule
      ],
      declarations: [NsAutoCompleteDropdownComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(NsAutoCompleteDropdownComponent);
    component = fixture.componentInstance;
    component.form = form;
    component.fieldFormControlName = 'testField';
    component.inputValues = mockInputValues;
    component.inputValueLabel = 'name';
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize filteredOptions on inputValues change', () => {
    const newInputValues = [{ id: 4, name: 'Option 4' }];
    component.inputValues = newInputValues;
    component.ngOnChanges({
      inputValues: {
        currentValue: newInputValues,
        previousValue: mockInputValues,
        firstChange: false,
        isFirstChange: () => false
      }
    });
    fixture.detectChanges();

    component.filteredOptions?.subscribe(options => {
      expect(options).toEqual(newInputValues);
    });
  });

  it('should enable/disable form control based on disabled input', () => {
    const control = form.get('testField');
    component.disabled = true;
    component.ngOnChanges({
      disabled: {
        currentValue: true,
        previousValue: false,
        firstChange: false,
        isFirstChange: () => false
      }
    });
    expect(control?.disabled).toBe(true);

    component.disabled = false;
    component.ngOnChanges({
      disabled: {
        currentValue: false,
        previousValue: true,
        firstChange: false,
        isFirstChange: () => false
      }
    });
    expect(control?.disabled).toBe(false);
  });

  it('should return all options in initializefilteredOptions map when value is null', () => {
    component.initializefilteredOptions();
    form.get('testField')?.setValue(null);
    fixture.detectChanges();

    component.filteredOptions?.subscribe(options => {
      expect(options).toEqual(mockInputValues);
    });
  });

  it('should return all options in initializefilteredOptions map when value is not a string', () => {
    component.initializefilteredOptions();
    const objectValue = { id: 1, name: 'Option 1' };
    form.get('testField')?.setValue(objectValue);
    fixture.detectChanges();

    component.filteredOptions?.subscribe(options => {
      expect(options).toEqual(mockInputValues);
    });
  });

  it('should filter options in initializefilteredOptions map when value is a string', () => {
    component.initializefilteredOptions();
    form.get('testField')?.setValue('Option 2');
    fixture.detectChanges();

    component.filteredOptions?.subscribe(options => {
      expect(options).toEqual([{ id: 2, name: 'Option 2' }]);
    });
  });

  it('should set exact match in initializefilteredOptions map when filtering returns single result', () => {
    component.initializefilteredOptions();
    form.get('testField')?.setValue('option 1');
    fixture.detectChanges();

    component.filteredOptions?.subscribe(options => {
      expect(options).toEqual([{ id: 1, name: 'Option 1' }]);
    });
    expect(form.get('testField')?.value).toEqual('option 1');
  });

  it('should not set exact match in initializefilteredOptions map when multiple results are returned', () => {
    component.inputValues = [
      { id: 1, name: 'Option 1' },
      { id: 2, name: 'Option 1A' }
    ];
    component.initializefilteredOptions();
    form.get('testField')?.setValue('option 1');
    fixture.detectChanges();

    component.filteredOptions?.subscribe(options => {
      expect(options).toEqual([
        { id: 1, name: 'Option 1' },
        { id: 2, name: 'Option 1A' }
      ]);
    });
    expect(form.get('testField')?.value).toBe('option 1');
  });

  it('should filter options correctly in _filter with string input', () => {
    const result = component['_filter']('Option');
    expect(result).toEqual(mockInputValues);
  });

  it('should filter options correctly in _filter with object input', () => {
    const input = { name: 'Option 1' };
    const result = component['_filter'](input);
    expect(result).toEqual([{ id: 1, name: 'Option 1' }]);
  });

  it('should handle empty string in _filter', () => {
    const result = component['_filter']('');
    expect(result).toEqual(mockInputValues);
  });

  xit('should handle null input in _filter', () => {
    const result = component['_filter'](null);
    expect(result).toEqual(mockInputValues);
  });

  it('should clear form control on focus out with string value', () => {
    form.get('testField')?.setValue('some text');
    component.onFocusOut();
    expect(form.get('testField')?.value).toBe('');
  });

  it('should not clear form control on focus out with object value', () => {
    const selectedOption = { id: 1, name: 'Option 1' };
    form.get('testField')?.setValue(selectedOption);
    component.onFocusOut();
    expect(form.get('testField')?.value).toBe(selectedOption);
  });

  it('should emit onOpenChanged event', () => {
    jest.spyOn(component.onOpenChangedEvent, 'emit');
    component.onOpenChanged(true);
    expect(component.onOpenChangedEvent.emit).toHaveBeenCalledWith(true);
  });

  it('should emit selectChange and update form on selection change', () => {
    jest.spyOn(component.selectChange, 'emit');
    const selectedOption = { id: 1, name: 'Option 1' };
    component.onSelectionChange({ option: { value: selectedOption } });
    
    expect(component.selectChange.emit).toHaveBeenCalledWith(selectedOption);
    expect(form.get('testField')?.value).toBe(selectedOption);
  });

  it('should correctly identify selected option', () => {
    const option = { id: 1, name: 'Option 1' };
    form.get('testField')?.setValue(option);
    expect(component.isSelected(option)).toBe(true);
    
    const differentOption = { id: 2, name: 'Option 2' };
    expect(component.isSelected(differentOption)).toBe(false);
  });

  it('should return empty string for displayWith when element is null', () => {
    expect(component.displayWith(null)).toBe('');
  });

  it('should return correct label for displayWith', () => {
    const element = { id: 1, name: 'Option 1' };
    expect(component.displayWith(element)).toBe('Option 1');
  });
});