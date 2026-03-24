import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, UntypedFormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { ACTIONS, General, Intervals, Maintactytype, OrderNotifyCode, OrderPriority } from '../../../../shared/enums/common.enums';
import { FormControlTypeEnum } from '../../../../shared/components/ns-form-control/form-control-type.enum';
import { ButtonStyleEnum } from '../../../../shared/components/ns-button/ns-button.interface';
import { Router } from '@angular/router';
import { ManagerService } from '../../../../services/manager.service';
import { CommonUtilitiesService } from '../../../../shared/services/common-utilities.service';
import { ToasterService } from '../../../../shared/services/toaster.service';
import { SweetAlertService } from '../../../../shared/services/sweet-alert.service';
import { forkJoin } from 'rxjs';
import { Equipment } from '../../../../shared/models/equipment.interface';
import { WOOperation, WorkOrder } from '../../../../shared/models/workorder.interface';
import moment from 'moment';
import { PeriodicElement, dailyInspection_List } from '../../../../shared/utils/daily-inspections-list';
import { SelectionModel } from '@angular/cdk/collections';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { SELECTION_LIST } from '@angular/material/list';

@Component({
  selector: 'app-create-dialy-inspection-order',
  templateUrl: './create-dialy-inspection-order.component.html',
  styleUrl: './create-dialy-inspection-order.component.scss'
})
export class CreateDialyInspectionOrderComponent implements OnInit {
  workOrder: WorkOrder = new WorkOrder();
  ActivityType!: string;
  workOrderForm!: UntypedFormGroup;
  workorderSummaryData: any;
  equipmentList!: Equipment[];
  type = General.Create;
  CONTROL_TYPE = FormControlTypeEnum;
  buttonStyle = ButtonStyleEnum;
  plantInfo: any;
  woType: string;
  defaultType: any;
  isSubmitting = false;
  maxNumber = 9007199254740991;
  Priority!: string;
  OrderType!: string;
  selectedItems: any = [];
  i: number = 10;
  dailyInspectionList = dailyInspection_List;
  displayedColumns: string[] = ['seqNo', 'item', 'defect'];
  dataSource = new MatTableDataSource<PeriodicElement>(dailyInspection_List);
  selection = new SelectionModel<PeriodicElement>(true, []);
  selectedRecords: string[] = [];


  constructor(
    private fb: FormBuilder,
    private router: Router,
    private readonly managerService: ManagerService,
    private readonly utils: CommonUtilitiesService,
    private readonly cdr: ChangeDetectorRef,
    private toasterService: ToasterService,
    private sweetAlertService: SweetAlertService
  ) {
    const state = this.router.getCurrentNavigation()?.extras.state;
    this.type = state?.['type'] ?? General.Create;
    this.woType = state?.['woType'];
  }

  ngOnInit(): void {
    this.getMasterDataPlantData();
  }

  initializeForm() {
    this.workOrderForm = this.fb.group({
      workOrderType: ['Daily Inspection', Validators.required],
      equipment: ['', Validators.required],
      selectedItems: [''],
    });
  }
  
  getMasterDataPlantData() {
    this.utils.plantSubject$.subscribe((result) => {
      if (result?.plantInfo) {
        this.plantInfo = result.plantInfo;
        this.initializeForm(); // Initialize form after plantInfo is available
      }
    });

    this.managerService.getEquipment(this.plantInfo?.Plant1).subscribe((equipmentRes) => {
      this.equipmentList = equipmentRes;
    });

  }

  onSelectionChange(event: any): void {
    this.selectedItems = event.source.selectedOptions.selected.map((Option: { value: any; }) => Option.value);
  }

  /** Whether the number of selected elements matches the total number of rows. */
  isAllSelected() {
    const numSelected = this.selection.selected.length;
    const numRows = this.dataSource.data.length;
    return numSelected === numRows;
  }

  /** The label for the checkbox on the passed row */
  checkboxLabel(row?: PeriodicElement): string {
    if (!row) {
      return `${this.isAllSelected() ? 'deselect' : 'select'} all`;
    }
    return `${this.selection.isSelected(row) ? 'deselect' : 'select'} row ${row.seqno + 1}`;
  }

  initializeWO(): void {
    // Get the form values
    const formValue = this.workOrderForm.value;
    try {
      // Initialize a new WorkOrder object
      const payloadValue = new WorkOrder();

      // Populate payload fields based on form values
      payloadValue.OrderId = '';
      payloadValue.OrderType = 'NM02';
      payloadValue.ActivityType = '030';
      payloadValue.Coding = '';
      payloadValue.CodeGroup = 'PM-NOT';
      payloadValue.Maintplant = this.plantInfo.Plant1;
      payloadValue.Equipment = formValue.equipment?.EQUNR || '';
      payloadValue.LocWkCtr = 'MECHANIC';
      payloadValue.LongText = ''; // Initialize as empty
      payloadValue.NotifDateTime = this.utils.convertDate(moment().format()) || '';
      payloadValue.Priority = formValue.priority?.value || '3';
      payloadValue.ShortText = 'Daily Inspection - ' + moment().format('DD-MM-YYYY');
      payloadValue.StartDate = moment().format('YYYY-MM-DD');
      payloadValue.FinishDate = moment().format('YYYY-MM-DD');
      payloadValue.StrmlfnDateTime = this.utils.convertDate(moment().format()) || '';
      payloadValue.EndmlfnDateTime = this.utils.convertDate(moment().format()) || '';

      // Initialize the WOHeader to WOOperation array
      payloadValue.WOHeadertoWOOperation = [];


      for (let item of this.selectedItems) {
        payloadValue.WOHeadertoWOOperation.push({
          "Orderid": "",
          "Activity": this.i.toString().padStart(4, '0'),
          "ControlKey": "",
          "Description": item['Item'],
          "ActCodegrp": "",
          "ActCode": "",
          "CauseCodegrp": "",
          "CauseCode": "",
          "DCodegrp": "",
          "DlCodegrp": "",
          "Dcode": "",
          "Dlcode": ""

        });
        this.i += 10;
      }
      this.workOrder = payloadValue;
    } catch (error) {
      console.error('Error initializing Work Order payload', error);
    }
  }

  submit() {
    this.initializeWO();
    if (this.workOrderForm.valid) {
      this.managerService.createWorkOrder(this.workOrder).subscribe((response) => {
        const workOrderType = 'Create';
        const message = (this.selectedItems.length>0?`Work Order ${response.d.OrderId} has been successfully ${workOrderType}d!` :
          `Work Order ${response.d.OrderId} has been successfully ${workOrderType}d! with no defects`);
        this.toasterService.showSuccess(message);
        //this.router.navigate(['/workorder']);
        this.workOrderForm.get('equipment')?.setValue('');
        this.workOrderForm.get('selectedItems')?.setValue('');
        this.selectedItems = [];
        this.resetFormState();
      });
    } else {
      this.workOrderForm.markAllAsTouched();
    }
  }

  createNewWO() {
    const workOrderType = 'Create';
    const message = `${workOrderType} Work Order?`;
    const confirmDialog = this.sweetAlertService.openConfirmationDialog('Confirmation', message);
    confirmDialog.subscribe(result => {
      if (result === ACTIONS.OK) {
        this.submit();
      }
    })
  }

  cancelWO() {
    const message = `The changes will be reset once navigated, Continue?`;
    const warningDialog = this.sweetAlertService.openConfirmationDialog('Warning', message);
    warningDialog.subscribe(result => {
      if (result === ACTIONS.OK) {
       this.router.navigate(['/dashboard']);
      }
    })
  }

  resetFormState(): void {
    this.workOrderForm.get('equipment')?.reset({value: ''});
    this.workOrderForm.get('selectedItems')?.reset({value: []});
    this.workOrderForm.markAsPristine();
    this.workOrderForm.markAsUntouched();
    this.workOrderForm.updateValueAndValidity();
  }

}

