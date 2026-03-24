import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';

@Component({
  selector: 'ns-multi-select-dropdown',
  templateUrl: './multi-select-dropdown.component.html',
  styleUrl: './multi-select-dropdown.component.scss'
})
export class MultiselectdropdownComponent implements OnInit {

  @Input() form: UntypedFormGroup = new UntypedFormGroup({});
  @Input() selectId: string = "";
  @Input() fieldFormControlName: string = "";
  @Input() multiple: boolean = false;
  @Input() toolTip: string = "";
  @Input() required: boolean = false;
  @Input() placeholder: string = "";
  @Input() labelName: string = "";
  @Input() inputValues: any[] = [];
  @Input() inputValueLabel: string = "";
  @Input() fieldCustomErrorMessage: string = "";
  @Input() disabled: boolean = false;

  @Output() selectChange = new EventEmitter<any>();

  constructor(){}

  ngOnInit(){

    //Placeholder for dropdowns
    if (this.multiple && !this.placeholder && this.labelName) {
      this.placeholder = `Select ${this.labelName}s`;
    } else if (!this.placeholder && this.labelName) {
      const isVowel = this.labelName.charAt(0).match(/a|e|i|o|u/gi)?.length;
      this.placeholder = `Select ${isVowel ? "an" : "a"} ${this.labelName}`;
    }

    //disable dropdowns
    if(this.disabled){
      this.form.controls[this.fieldFormControlName]?.disable();
    }

  }

  onSelectionChange(event: any) {
    if (this.multiple) {
      this.selectChange.emit(event.value); 
    } else {
      let selectedValue = '';
      if (event.value === 'None') {
        this.form.controls[this.fieldFormControlName]?.setValue('');
      } else {
        selectedValue = this.form.controls[this.fieldFormControlName]?.value;
      }
      this.selectChange.emit(selectedValue);
    }
  }

  getDisplayValue(value: any): string {
    if (!value) return '';
    return this.inputValueLabel ? value[this.inputValueLabel] : value;
  }

  getMultipleDisplayValue(values: any[]): string {
    if (!values || !values.length) return '';
    
    // If there's only one item selected
    if (values.length === 1) {
      return this.getDisplayValue(values[0]);
    }
    
    // If there are multiple items selected
    return `${this.getDisplayValue(values[0])} (+${values.length - 1} others)`;
  }


}
