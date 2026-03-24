//Crated By: KTN8W (Bandaru)
//https://nscorp.atlassian.net/browse/EFEINT2-1417 - 09/27/2024
//Implementation of resuable component - form control (TextArea, Input, Date)
import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import { AbstractControl, UntypedFormGroup, ValidationErrors, ValidatorFn } from '@angular/forms';
import { FormControlTypeEnum } from './form-control-type.enum';
import { DATE_FORMATS } from '../../enums/common.enums';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DateAdapter, NativeDateAdapter } from '@angular/material/core';
@Component({
  selector: 'ns-form-control',
  templateUrl: './ns-form-control.component.html',
  styleUrl: './ns-form-control.component.scss',
})
export class NsFormControlComponent {
  @Input() form!: UntypedFormGroup;
  @Input() labelName!: string;
  @Input() fieldFormControlName!: string;
  @Input() placeholder!: string;
  @Input() required = false;

  // Type of control
  CONTROL_TYPE = FormControlTypeEnum;
  @Input() typeOfControl?: FormControlTypeEnum;

  // textarea control properties
  @Input() characterLimit = 256;
  @Input() displayCharacterLimit = true;
  @Input() rows = 3;
  @Input() textAreaResize = true;

  // input control properties
  @Input() inputType: string = 'text';
  @Input() maxlength!: number;
  @Input() minlength!: number;
  @Input() min!: number;
  @Input() max!: number;
  @Input() suffix!: string;
  @Input() prefix!: string;
  @Input() step!: number;
  @Input() allowDecimal = false;
  @Input() allowNegativeNumbers: boolean = false;
  @Input() decimalsDigits = 0;
  @Input() errorStateMatcher: any;
  @Input() isPercent = false;
  @Input() isRoundValue: boolean = false;
  @Input() minErrormessage: string = '';
  @Input() maxErrormessage: string = '';
  @Input() displayInputHint: boolean = false;
  @Input() inputHintMessage!: string;
  @Input() isReadOnly: boolean = false;
  @Input() blockSpecialChar: boolean = false;

  @Input() disabled: boolean = false;
  @Input() fieldCustomErrorMessage!: string;

  @Output() inputValueChange: EventEmitter<any> = new EventEmitter();
  @Output() onChange: EventEmitter<any> = new EventEmitter();
  //@Output() inputBlur: EventEmitter<any> = new EventEmitter();

  // date control properties
  @Input() startDate!: Date | string;
  @Input() endDate!: Date | string;

  @Input() startDateTime!: Date | string;
  @Input() endDateTime!: Date | string;

  @Input() datePlaceholder = DATE_FORMATS.MOMENT_DATE;
  @Input() dateTimePlaceholder = DATE_FORMATS.DATE_TIME_PLACEHOLDER;
  @Input() dateFormat = DATE_FORMATS.DATE;
  @Output() dateChange: EventEmitter<any> = new EventEmitter();
  @Output() dateTimeChange: EventEmitter<any> = new EventEmitter();
  @Output() keydown: EventEmitter<any> = new EventEmitter();

  ngOnChanges(changes: SimpleChanges): void {
    const control = this.form?.controls[this.fieldFormControlName];
    if (changes?.['disabled']?.currentValue !== changes?.['disabled']?.previousValue) {
      this.disabled = changes['disabled'].currentValue;
      this.disabled ? control?.disable() : control?.enable();
    }
    if (changes['startDate']) {
      this.startDate = new Date(changes['startDate'].currentValue);
    }
    if (changes['endDate']) {
      this.endDate = new Date(changes['endDate'].currentValue);
    }
    if (changes?.['required']?.currentValue !== changes?.['required']?.previousValue) {
      this.required = changes['required'].currentValue;
    }
    if (changes['min']?.currentValue !== changes?.['min']?.previousValue) {
      this.min = changes['min'].currentValue;
    }
    if (changes['startDateTime']) {
      this.startDateTime = new Date(changes['startDateTime'].currentValue);
    }
    if (changes['endDateTime']) {
      this.endDateTime = new Date(changes['endDateTime'].currentValue);
    }
  }

  onKeyDown(event: KeyboardEvent) {
    // if (!this.allowDecimal && event.key === '.') {
    //   event.preventDefault();
    // }
    const element = event.target as HTMLElement;

    if (element.tagName.toLowerCase() === 'textarea' || this.blockSpecialChar) {
      if (event.key === '~' || event.key === ',' || event.key === ';') {
        event.preventDefault();
      }
    }

    if (!this.allowNegativeNumbers && event.key === '-' && this.inputType === "number") {
      event.preventDefault();
    }
    this.keydown.emit(event);
  }

  onInputChange(event: any) {
    this.inputValueChange.emit(event);
  }

  onChangeEvent(event: any) {
    this.onChange.emit(event);
  }

  onDateChange(event: any) {
    this.dateChange.emit(event.value);
  }

  onDateTimeChange(event: any) {
    this.dateTimeChange.emit(event.value?._d);
  }

}
