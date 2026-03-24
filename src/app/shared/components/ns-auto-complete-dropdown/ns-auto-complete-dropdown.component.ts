//Crated By: KTN8W (Bandaru)
//https://nscorp.atlassian.net/browse/EFEINT2-1417 - 09/27/2024
//Implementation of resuable component - auto complete dropdown

import { Component, ElementRef, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import { FormControl, UntypedFormGroup } from '@angular/forms';
import { MatAutocompleteTrigger } from '@angular/material/autocomplete';
import { debounceTime, map, Observable, of, startWith } from 'rxjs';

@Component({
  selector: 'ns-auto-complete-dropdown',
  templateUrl: './ns-auto-complete-dropdown.component.html',
  styleUrl: './ns-auto-complete-dropdown.component.scss'
})
export class NsAutoCompleteDropdownComponent implements OnChanges {

  @Input() form: UntypedFormGroup = new UntypedFormGroup({});
  @Input() selectId: string = "";
  @Input() fieldFormControlName: string = "";
  @Input() toolTip: string = "";
  @Input() required: boolean = false;
  @Input() placeholder: string = "";
  @Input() labelName: string = "";
  @Input() inputValues: any[] = [];
  @Input() inputValueLabel: string = "";
  @Input() fieldCustomErrorMessage: string = "";
  @Input() disabled: boolean = false;

  @Output() selectChange = new EventEmitter<any>();
  @Output() onOpenChangedEvent = new EventEmitter<any>();


  panelWidth: number = 0;
  isSearchKeydown: boolean = false;
  filteredOptions: Observable<any[]> | undefined = of([]);
  selectedOption: any;

  constructor() { }

  ngOnChanges(changes: SimpleChanges): void {
    const control = this.form?.controls[this.fieldFormControlName];

    //dropdown list data is async, so initializing form control and data when its ready
    if (changes['inputValues']?.currentValue !== changes['inputValues']?.previousValue) {
      this.initializefilteredOptions();
    }

    //If disablility of field changed dynamically, updating the value
    if (changes?.['disabled']?.currentValue !== changes?.['disabled']?.previousValue) {
        this.disabled = changes['disabled'].currentValue;
        this.disabled ? control?.disable() : control?.enable();
    }
  }

  initializefilteredOptions(){
    this.filteredOptions = this.form.get(this.fieldFormControlName)?.valueChanges.pipe(
      startWith(null),
      debounceTime(100),
      map((value) => {
        // If no value or reset, show all options
        if (!value || typeof value !== 'string') {
          return this.inputValues;
        }
        const filteredValues = this._filter(value || '');
        const exactMatch = filteredValues?.length === 1 && typeof value === 'string' && filteredValues[0][this.inputValueLabel].toLowerCase() === value.toLowerCase();
        if (exactMatch) {
          this.form.get(this.fieldFormControlName)?.setValue(filteredValues[0]);
        }
        return filteredValues;
      })
    );
  }

  private _filter(value: any): any[] {
    const filterValue = typeof value === 'string' ? value.toLowerCase() : value[this.inputValueLabel]?.toLowerCase() || '';
    
    return this.inputValues?.filter(option => {
      const optionName = option[this.inputValueLabel]?.toLowerCase() || '';
      return optionName.includes(filterValue);
    });
  }

  displayWith(element: any) {
    return element ? element[this.inputValueLabel] : '';
  }

  onFocusOut() {
    const value = this.form.get(this.fieldFormControlName)?.value;
    if (typeof value === 'string') {
      this.form.get(this.fieldFormControlName)?.setValue('');
    }
  }

  onOpenChanged(event: boolean) {
    this.onOpenChangedEvent.emit(event);
  }

  onSelectionChange(event: any) {
    const selectedOption = event?.option?.value ?? event;
    this.selectChange.emit(selectedOption);    

    // Reset the value to the selected option
    this.form.get(this.fieldFormControlName)?.setValue(selectedOption);
    this.initializefilteredOptions();

  }

  isSelected(option: any): boolean {
    if (!option || !this.inputValueLabel) {
      return false; 
    }
    const control: any = this.form.get(this.fieldFormControlName)?.value;
    if (!control || !control[this.inputValueLabel]) {
      return false; 
    }
    return option[this.inputValueLabel]?.toLowerCase() === control[this.inputValueLabel]?.toLowerCase();
  }

}
