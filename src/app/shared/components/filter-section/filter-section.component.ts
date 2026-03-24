import { Component, Output, EventEmitter, Input, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ButtonStyleEnum } from '../ns-button/ns-button.interface';
import { FormControlTypeEnum } from '../ns-form-control/form-control-type.enum';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DATE_FORMATS } from '../../enums/common.enums';
import moment from 'moment';
import { CommonUtilitiesService } from '../../services/common-utilities.service';
import { ToasterService } from '../../services/toaster.service';
import { Equipment } from '../../models/equipment.interface';

@Component({
  selector: 'app-filter-section',
  templateUrl: './filter-section.component.html',
  styleUrls: ['./filter-section.component.scss'],
  providers: [DatePipe]
})
export class FilterSectionComponent implements OnInit {

  @Input() startDate!: string;
  @Input() endDate!: string;
  @Input() durationDays: number = 0;
  @Input() showEquipmentDropdown: boolean = false;
  @Input() equipmentList: Equipment[] = [];
  @Input() defaultEquipment?: Equipment;

  @Input() startMinDate!: Date | string;
  @Input() startMaxDate!: Date | string;

  @Input() endMinDate!: Date | string;
  @Input() endMaxDate!: Date | string;

  CONTROL_TYPE = FormControlTypeEnum;
  filterForm!: FormGroup;
  buttonStyle = ButtonStyleEnum;
  customErrorMessage!: string;

  @Output() filterApplied = new EventEmitter<{ startDate: string | null, endDate: string | null,equipment?: string; }>();

  @Output() equipmentChange = new EventEmitter<Equipment>();

  constructor(public fb: FormBuilder, private datePipe: DatePipe, 
      private commonUtilitiesService :CommonUtilitiesService,
      private toasterService: ToasterService) {
      //this.maxDate = moment(new Date()).format(DATE_FORMATS.DATE_SERVER); 
  }

  ngOnInit(): void {
    this.initializeForm();
  }

  initializeForm() {
    const formGroup: any = {
      startDate: [this.startDate ?? ''],
      endDate: [this.endDate ?? '']
    };

    if (this.showEquipmentDropdown) {
      formGroup.equipment = [this.defaultEquipment ?? null];
    }

    this.filterForm = this.fb.group(formGroup);
  }

  filterButtonClick() {
    const startDate = this.filterForm.get('startDate')?.value;
    const endDate = this.filterForm.get('endDate')?.value;

    if (this.filterForm.invalid) {
      this.toasterService.showError('The Date fields should be filled with correct values.');
      return;
    }

    const filterData: any = {
      startDate: moment(startDate).format(DATE_FORMATS.DATE_SERVER),
      endDate: moment(endDate).format(DATE_FORMATS.DATE_SERVER)
    };

    if (this.showEquipmentDropdown) {
      const equipment = this.filterForm.get('equipment')?.value;
      filterData.equipment = equipment?.EQUNR || 'ALL';
    }

    this.filterApplied.emit(filterData);
  }

  onEquipmentChange(equipment: Equipment): void {
    this.equipmentChange.emit(equipment);
  }

  onDateChange(controlName: string) {
    const startDate = this.filterForm.get('startDate');
    const endDate = this.filterForm.get('endDate');

    if(startDate?.value && endDate?.value){
      startDate.setErrors(null);
      endDate.setErrors(null);
      
      const minMaxResult = this.commonUtilitiesService.dateComparator(startDate.value, endDate.value);
      if(minMaxResult === -1){
        if(controlName === 'startDate'){
          startDate.setErrors({ 'matDatepickerMax': true });
        } else if(controlName === 'endDate'){
          endDate.setErrors({ 'matDatepickerMin': true });
        }
      } 
      else if(!this.dateDurationValid()){
        this.customErrorMessage = `Date range b/w Start Date & End Date should not exceed ${this.durationDays} days`;
        if(controlName === 'startDate'){
          startDate.setErrors({ 'customerror': true });
        } else if(controlName === 'endDate'){
          endDate.setErrors({ 'customerror': true });
        }
      }
    } 

    this.filterForm.updateValueAndValidity();

  }

  dateDurationValid(){
    if(this.durationDays){
      const startDate = moment(this.filterForm.get('startDate')?.value);
      const endDate = moment(this.filterForm.get('endDate')?.value);
      const differenceInDays = endDate.diff(startDate, 'days');

      if(differenceInDays > this.durationDays){
        return false;
      } else {
        return true;
      }
    }
    return true;
  }


}