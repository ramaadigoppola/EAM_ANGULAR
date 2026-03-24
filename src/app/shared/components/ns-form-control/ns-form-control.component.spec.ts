import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NsFormControlComponent } from './ns-form-control.component';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA, SimpleChanges } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, UntypedFormControl, UntypedFormGroup } from '@angular/forms';
import { FormControlTypeEnum } from './form-control-type.enum';
import { By } from '@angular/platform-browser';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatInputModule } from '@angular/material/input';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { DateAdapter, MAT_DATE_FORMATS, MAT_NATIVE_DATE_FORMATS, NativeDateAdapter } from '@angular/material/core';

describe('NsFormControlComponent', () => {
  let component: NsFormControlComponent;
  let fixture: ComponentFixture<NsFormControlComponent>;
  let formGroup: UntypedFormGroup;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [NsFormControlComponent],
      imports: [
        ReactiveFormsModule,
        MatFormFieldModule,
        MatDatepickerModule,
        MatInputModule,
        BrowserAnimationsModule
      ],
      providers: [
        { provide: DateAdapter, useClass: NativeDateAdapter },
        { provide: MAT_DATE_FORMATS, useValue: MAT_NATIVE_DATE_FORMATS },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA]
    })
    .compileComponents();

    formGroup = new UntypedFormGroup({
      testField: new UntypedFormControl(''),
    });
    
    fixture = TestBed.createComponent(NsFormControlComponent);
    component = fixture.componentInstance;
    component.form = formGroup;
    component.fieldFormControlName = 'testField'
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should bind form control value to the input field', () => {
    component.typeOfControl = FormControlTypeEnum.TEXT_INPUT;
    component.placeholder = 'Enter text';
    fixture.detectChanges();

    const inputElement = fixture.debugElement.query(By.css('input'));
    formGroup.controls['testField'].setValue('Test Value');
    fixture.detectChanges();

    expect(inputElement.nativeElement.value).toBe('Test Value');
  });

  it('should emit dateChange event on date change', () => {
    jest.spyOn(component.dateChange, 'emit'); 
  
    component.form = new FormGroup({
      testDate: new FormControl(null),
    });

    component.typeOfControl = component.CONTROL_TYPE.DATE;
    component.fieldFormControlName = 'testDate';
    fixture.detectChanges();
  
    const dateInput = fixture.debugElement.query(By.css('input[matInput]'));
    expect(dateInput).toBeTruthy(); // Ensure the input is rendered
  
    const event = { value: new Date('2024-12-25') };
    dateInput.triggerEventHandler('dateChange', event);
  
    expect(component.dateChange.emit).toHaveBeenCalledWith(event.value);
  });
  

  xit('should handle keydown event and prevent invalid input', () => {
    jest.spyOn(component.keydown, 'emit'); 

    component.typeOfControl = FormControlTypeEnum.TEXT_INPUT;
    component.inputType = 'number'; 
    component.allowDecimal = false; 
    component.allowNegativeNumbers = false; 
    fixture.detectChanges();

    const inputElement = fixture.debugElement.query(By.css('input')).nativeElement;
    expect(inputElement).toBeTruthy(); 

    const event1 = new KeyboardEvent('keydown', { key: '.' });
    const preventDefaultSpy1 = jest.spyOn(event1, 'preventDefault');
    inputElement.dispatchEvent(event1);
    expect(preventDefaultSpy1).toHaveBeenCalled();

    const event2 = new KeyboardEvent('keydown', { key: '-' });
    const preventDefaultSpy2 = jest.spyOn(event2, 'preventDefault');
    inputElement.dispatchEvent(event2);
    expect(preventDefaultSpy2).toHaveBeenCalled();

    expect(component.keydown.emit).toHaveBeenCalledWith(event2); 
});

  it('should toggle character limit display for textarea', () => {
    component.typeOfControl = FormControlTypeEnum.TEXT_AREA;
    component.characterLimit = 100;
    component.displayCharacterLimit = true;
    fixture.detectChanges();

    const textareaElement = fixture.debugElement.query(By.css('textarea'));
    expect(textareaElement).toBeTruthy();
  });

  it('should dynamically enable or disable the control on changes', () => {
    // Initial setup
    component.form = new UntypedFormGroup({
      testField: new UntypedFormControl(''),
    });
    component.fieldFormControlName = 'testField';
    const control = component.form.controls['testField'];
    
    // Set to disabled
    component.disabled = true;
    component.ngOnChanges({
      disabled: {
        previousValue: false,
        currentValue: true,
        firstChange: false,
        isFirstChange: () => false,
      },
    });
    fixture.detectChanges();
    expect(control.disabled).toBe(true);
  
    // Set to enabled
    component.disabled = false;
    component.ngOnChanges({
      disabled: {
        previousValue: true,
        currentValue: false,
        firstChange: false,
        isFirstChange: () => false,
      },
    });
    fixture.detectChanges();
    expect(control.enabled).toBe(true);
  });

  it('should emit inputValueChange event on input change for TEXT_INPUT type', () => {
    component.typeOfControl = FormControlTypeEnum.TEXT_INPUT; 
    fixture.detectChanges(); 

    jest.spyOn(component.inputValueChange, 'emit');

    const inputElement = fixture.debugElement.query(By.css('input[matInput]'));
    expect(inputElement).toBeTruthy(); // Ensure the input is rendered

    const inputValue = 'New Value';
    inputElement.nativeElement.value = inputValue;
    inputElement.nativeElement.dispatchEvent(new Event('input'));
    expect(component.inputValueChange.emit).toHaveBeenCalledWith(expect.objectContaining({ target: expect.objectContaining({ value: inputValue }) }));
  });

  it('should emit onChange event on input change for TEXT_INPUT type', () => {
    component.typeOfControl = FormControlTypeEnum.TEXT_INPUT; 
    fixture.detectChanges(); 

    jest.spyOn(component.onChange, 'emit');

    const inputElement = fixture.debugElement.query(By.css('input[matInput]'));
    expect(inputElement).toBeTruthy(); // Ensure the input is rendered

    const inputValue = 'Changed Value';
    inputElement.nativeElement.value = inputValue;
    inputElement.nativeElement.dispatchEvent(new Event('change'));
    expect(component.onChange.emit).toHaveBeenCalledWith(expect.objectContaining({ target: expect.objectContaining({ value: inputValue }) }));
  });

  //Start Date change()
  it('should update startDate when changes["startDate"] occurs', () => {
    const changes = {
      startDate: {
        currentValue: '2025-01-30',
        previousValue: null,
        firstChange: true,
        isFirstChange: jest.fn().mockReturnValue(true)
      }
    };
    component.ngOnChanges(changes);
    expect(component.startDate).toEqual(new Date('2025-01-30'));
  });
  
  //End Date()
  it('should update endDate when changes["endDate"] occurs', () => {
    const changes = {
      endDate: {
        currentValue: '2025-01-30',
        previousValue: null,
        firstChange: true,
        isFirstChange: jest.fn().mockReturnValue(true)
      }
    };
    component.ngOnChanges(changes);
    expect(component.endDate).toEqual(new Date('2025-01-30'));
  });

  //required
  it('should update required when changes["required"] occurs and the value changes', () => {
    const changes = {
      required: {
        currentValue: true,
        previousValue: false,
        firstChange: false,
        isFirstChange: jest.fn().mockReturnValue(false)  // Mock the method isFirstChange
      }
    };
    component.ngOnChanges(changes);
    expect(component.required).toBe(true);
  });

  it('should update "min" if the value changes', () => {
    const changes: SimpleChanges = {
      min: {
        previousValue: 10,
        currentValue: 20,
        firstChange: false,
        isFirstChange: () => false,
      },
    };

    component.ngOnChanges(changes);

    expect(component.min).toBe(20);
  });

  it('should update "startDateTime" if it changes', () => {
    const changes: SimpleChanges = {
      startDateTime: {
        previousValue: new Date('2024-01-01T12:00:00Z'),
        currentValue: new Date('2024-02-01T12:00:00Z'),
        firstChange: false,
        isFirstChange: () => false,
      },
    };

    component.ngOnChanges(changes);

    expect(component.startDateTime).toEqual(new Date('2024-02-01T12:00:00Z'));
  });

  it('should update "endDateTime" if it changes', () => {
    const changes: SimpleChanges = {
      endDateTime: {
        previousValue: new Date('2024-01-01T12:00:00Z'),
        currentValue: new Date('2024-02-01T12:00:00Z'),
        firstChange: false,
        isFirstChange: () => false,
      },
    };

    component.ngOnChanges(changes);

    expect(component.endDateTime).toEqual(new Date('2024-02-01T12:00:00Z'));
  });

  it('should emit the correct value when onDateTimeChange is called', () => {
    const mockEvent = { value: { _d: new Date('2025-01-01T00:00:00') } };
    const emitSpy = jest.spyOn(component.dateTimeChange, 'emit');
    component.onDateTimeChange(mockEvent);
    expect(emitSpy).toHaveBeenCalledWith(new Date('2025-01-01T00:00:00'));
  });

  it('should prevent default when the element is a textarea and key is ~', () => {
    const mockEvent = {
      key: '~',
      target: { tagName: 'TEXTAREA' },
      preventDefault: jest.fn(),
    } as unknown as KeyboardEvent;
    component.blockSpecialChar = false; 
    component.onKeyDown(mockEvent);
    expect(mockEvent.preventDefault).toHaveBeenCalled();
  });

  it('should prevent default when the element is a textarea and key is ,', () => {
    const mockEvent = {
      key: ',',
      target: { tagName: 'TEXTAREA' },
      preventDefault: jest.fn(),
    } as unknown as KeyboardEvent;
    component.blockSpecialChar = false; 
    component.onKeyDown(mockEvent);
    expect(mockEvent.preventDefault).toHaveBeenCalled();
  });

  it('should prevent default when blockSpecialChar is true and key is ~', () => {
    const mockEvent = {
      key: '~',
      target: { tagName: 'INPUT' }, 
      preventDefault: jest.fn(),
    } as unknown as KeyboardEvent;
    component.blockSpecialChar = true;  
    component.onKeyDown(mockEvent);
    expect(mockEvent.preventDefault).toHaveBeenCalled();
  });

});
