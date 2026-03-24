import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ManagerService } from '../../../services/manager.service';
import { Equipment } from '../../../shared/models/equipment.interface';
import { ButtonStyleEnum } from '../../../shared/components/ns-button/ns-button.interface';
import { FormControlTypeEnum } from '../../../shared/components/ns-form-control/form-control-type.enum';
import { CommonUtilitiesService } from '../../../shared/services/common-utilities.service';
import { Subscription } from 'rxjs';
import { SweetAlertService } from '../../../shared/services/sweet-alert.service';
import { ACTIONS } from '../../../shared/enums/common.enums';
import { differenceInHours } from 'date-fns';
import { ToasterService } from '../../../shared/services/toaster.service';
@Component({
  selector: 'app-update-measurement',
  templateUrl: './update-measurement.component.html',
  styleUrl: './update-measurement.component.scss'
})
export class UpdateMeasurementComponent {

  measurement: any;
  measurementForm!: FormGroup;
  equipmentList!: Equipment[];
  buttonStyle = ButtonStyleEnum;
  CONTROL_TYPE = FormControlTypeEnum;
  plantsSubscription!: Subscription;
  plant: any;
  equipment: Equipment | undefined;
  private readonly NON_PREVENTIVE_MAINTENANCE = 'X';
  minValue: number = 0;
  maxValue: number = 0;
  measurementList: any;

  constructor(private readonly router: Router,
    private readonly fb: FormBuilder,
    private readonly service: ManagerService,
    private readonly commonUtilitiesService: CommonUtilitiesService,
    private readonly sweetAlertService: SweetAlertService,
    private readonly toasterService: ToasterService
  ) {
    const state = this.router.getCurrentNavigation()?.extras.state;
    this.measurement = state?.['measurementsData'];
    this.measurementList = state?.['measurementList'];
    if (this.measurement?.LastCaptDateTime) {
      const lastCapDateTime = new Date(parseInt(this.measurement.LastCaptDateTime.substring(6, 19), 10));
      const currentDate = new Date();
      const hours = differenceInHours(currentDate, lastCapDateTime);
      this.minValue = parseInt(this.measurement.LastReading, 10);
      this.maxValue = parseInt(this.measurement.LastReading, 10) + hours;
    }
    this.plantsSubscription = this.commonUtilitiesService.plantSubject$.subscribe((result) => {
      this.plant = result;
      if (result && result.plantInfo) {
        this.getEquipmentList(result.plantInfo?.Plant1)
      }
    })
  }

  ngOnInit(): void {
    this.measurementForm = this.fb.group({
      equipNumber: [this.equipment],
      MeasPoint: ['ENGINE_HOURS'],
      LastReading: [this.measurement.LastReading],
      CurrReading: ['', [Validators.required, Validators.max(this.maxValue), Validators.min(this.minValue)]],
      LastCaptDateTime: [this.commonUtilitiesService.convertDateToCalenderFormate(this.measurement.LastCaptDateTime)],
      LastCaptByName: [this.measurement.LastCaptByName],
    })
  }
  
  getEquipmentList(plantId: string) {
    this.service.getEquipment(plantId).subscribe((res: Equipment[]) => {
      this.equipmentList = res;
      this.equipment = this.equipmentList?.find(eq => eq.EQUNR === this.measurement.EquipNumber);
      this.measurementForm.get('equipNumber')?.setValue(this.equipment);
    })
  }

  onEquipmentChange(selectedEquipment: any) {
    if (selectedEquipment?.EQUNR) {
      this.measurement = this.measurementList.find(
        (item: any) => item.EquipNumber === selectedEquipment.EQUNR
      );
      if (this.measurement) {
        // Update the form with data from the selected measurement
        this.measurementForm.patchValue({
          equipNumber: selectedEquipment,
          MeasPoint: this.measurement.MeasPoint,
          LastReading: this.measurement.LastReading,
          CurrReading: '',  // Ensure required field has fallback
          LastCaptDateTime: this.commonUtilitiesService.convertDateToCalenderFormate(this.measurement?.LastCaptDateTime),
          LastCaptByName: this.measurement.LastCaptByName,
        });
      } 
    }
  }


  submit() {
    this.measurement.CurrReading = this.measurementForm.get('CurrReading')?.value;
    this.service.updateMeasurement(this.measurement).subscribe(res => {
      const message = `Engine Hours have been updated for ${this.equipment?.EQKTX}`;
      this.toasterService.showSuccess(message);
      this.backToMeasurementList();
    })

  }

  confirmUpdate() {
    const message = `Update Engine Hours for ${this.equipment?.EQKTX}?`;
    const confirmDialog = this.sweetAlertService.openConfirmationDialog('Confirmation', message);
    confirmDialog.subscribe(result => {
      if (result === ACTIONS.OK) {
        this.submit();
      }
    })
  }

  isRemovedTask(): boolean {
    return this.plant?.plantInfo?.pmflag === this.NON_PREVENTIVE_MAINTENANCE;
  }

  backToMeasurementList() {
    this.router.navigate(['/measurements']);
  }
}
