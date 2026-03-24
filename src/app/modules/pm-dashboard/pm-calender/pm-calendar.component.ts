 // <!-- Created By: YXJ1R (Pallabi)
// Story: EFEINT2-1572-->

import { Component, Inject, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subscription } from 'rxjs';
import { DatePipe } from '@angular/common';
import moment from 'moment';
import { Equipment } from '../../../shared/models/equipment.interface';
import { ManagerService } from '../../../services/manager.service';
import {
  ACTIONS,
  DATE_FORMATS,
  Intervals,
  General,
  shiftData,
} from '../../../shared/enums/common.enums';
import { CommonUtilitiesService } from '../../../shared/services/common-utilities.service';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ButtonStyleEnum } from '../../../shared/components/ns-button/ns-button.interface';
import { FormControlTypeEnum } from '../../../shared/components/ns-form-control/form-control-type.enum';
import { interval } from 'date-fns';
import { PmNotification } from '../../../shared/models/pmNotification.interface';
import { PreventiveMaintenanceService } from '../../../services/preventive-maintenance.service';
import { ToasterService } from '../../../shared/services/toaster.service';

@Component({
  selector: 'app-pm-calendar',
  templateUrl: './pm-calendar.component.html',
  styleUrls: ['./pm-calendar.component.scss'],
  providers: [DatePipe],
})
export class PmCalendarComponent implements OnInit, OnDestroy {
  pmNotification: PmNotification = new PmNotification();
  plantId = '';
  plantsSubscription!: Subscription;
  plantInfo: any;
  buttonStyle = ButtonStyleEnum;
  CONTROL_TYPE = FormControlTypeEnum;
  intervalList = Intervals;
  action!: ACTIONS;
  actions = ACTIONS;
  maintenanceForm!: FormGroup;
  equipmentList: Equipment[] = [];
  shiftList = shiftData;
  todaysDate = new Date();

  constructor(public dialog: MatDialogRef<PmCalendarComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private managerService: ManagerService,
    private pmService: PreventiveMaintenanceService,
    private toasterService: ToasterService,
    private commonUtilitiesService: CommonUtilitiesService,
    private fb: FormBuilder) {

    this.action = data?.action || ACTIONS.CREATE;
    
  }

  ngOnInit(): void {
    this.plantsSubscription = this.commonUtilitiesService.plantSubject$.subscribe((result) => {
      if (result?.plantInfo?.Plant1) {
        this.plantId = result.plantInfo.Plant1;
        this.plantInfo = result.plantInfo;
        this.initializeForm();
        this.getAllEquipmentData();
      }
    });
  }

  initializeForm(): void {
    this.maintenanceForm = this.fb.group({
      equipment: ['', Validators.required],
      interval: ['', Validators.required],
      plannedStartDate: ['', Validators.required],
      shift: ['', Validators.required],
    });
  }

  getAllEquipmentData(): void {
    this.managerService.getEquipment(this.plantId).subscribe((result) => {
      if (result) {
        this.equipmentList = result;
        if (this.action === ACTIONS.UPDATE) {
          this.patchFormValues();
        }
      }
    });
  }

  patchFormValues(): void {
    if (!this.data?.rowData) return;
    
    // Add null checks to avoid errors
    const cleanedShift = this.data.rowData.Shift ? this.data.rowData.Shift.trim() : '';

    // Handle null Interval
    let cleanedInterval = '';
    if (this.data.rowData?.Interval) {
      const intervalArray = this.data.rowData.Interval.split('-');
      cleanedInterval = intervalArray.length > 1 ? intervalArray[1] : intervalArray[0];
    }
  
    this.maintenanceForm.patchValue({
      Notif_Number: this.data.rowData.Notif_Number || '', 
      equipment: this.equipmentList.find(e => e.EQUNR === this.data.rowData.Equnr) || null,
      interval: this.intervalList.find(i => i.value === cleanedInterval) || null,
      plannedStartDate: this.data.rowData.StartDate ? moment(this.data.rowData.StartDate).format('YYYY-MM-DD') : '',
      shift: this.shiftList.find(s => s.id === cleanedShift) || null,
    });
  
    // Disable fields AFTER patching, without clearing their values
    if (this.action === ACTIONS.UPDATE) {
      this.maintenanceForm.controls['equipment'].disable();
      //this.maintenanceForm.controls['plannedStartDate'].disable();
    }
  }

  createCalendarReport(): void {
    this.createPayload();
    if (this.maintenanceForm.valid) {
      const operationType = this.action === ACTIONS.CREATE ? 'Created' : 'Updated';
      const message = `${operationType} PM Notification successfully `
      this.pmService.createPmNotification(this.pmNotification).subscribe((result) => {
        if(result){
          this.toasterService.showSuccess(message);
          this.closeDialog(ACTIONS.OK);
        }
      });
    }
  }

  createPayload(): void {
    const formValue = this.maintenanceForm.getRawValue();
  
    if (this.action === ACTIONS.UPDATE) {
      // For update, include all fields but only populate the ones needed for update
      this.pmNotification = {
        Notif_Number: formValue.Notif_Number || this.data?.rowData?.Notif_Number || '',
        NotifType: '',
        Short_text: '',
        Equnr: '',
        Equip_Desc: '',
        Plant: formValue.equipment?.SWERK || this.data?.rowData?.Plant || '',
        Name1: '',
        NotifDateTime: '',
        StartDate: formValue.plannedStartDate 
        ? moment(formValue.plannedStartDate).format(DATE_FORMATS.DATE_SERVER) 
        : (this.data?.rowData?.StartDate ? moment(this.data.rowData.StartDate).format(DATE_FORMATS.DATE_SERVER) : ''),
        EndDate: '', // Note: this has a space rather than empty string
        CreatedBy: formValue.CreatedBy || '', // You may need to adjust where CreatedBy comes from
        Interval: formValue.interval?.value,
        Shift: formValue.shift?.id || '',
        Category: '',
        OprType: 'C'
      };
    } else {
      // For create, include all fields as before
      this.pmNotification = {
        Equnr: formValue.equipment?.EQUNR || this.data?.rowData?.Equnr || '',
        Plant: formValue.equipment?.SWERK || this.data?.rowData?.Plant || '',
        Name1: this.plantInfo?.Name1 || '',
        StartDate: formValue.plannedStartDate 
          ? moment(formValue.plannedStartDate).format('YYYYMMDD') 
          : (this.data?.rowData?.StartDate ? moment(this.data.rowData.StartDate).format('YYYYMMDD') : ''),
        Interval: formValue.interval?.value,
        Shift: formValue.shift?.id || '',
        Notif_Number: formValue.Notif_Number || this.data?.rowData?.Notif_Number || '',
        NotifType: 'N1',
        Short_text: '',
        Equip_Desc: '',
        NotifDateTime: '',
        EndDate: '',
        CreatedBy: '',
        Category: "022",
        OprType: ""
      };
    }
  }

  closeDialog(action?: any): void {
    this.dialog.close(action);
  }

  ngOnDestroy(): void {
    this.plantsSubscription?.unsubscribe();
  }
}