import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { add, addYears, format, parse, subYears } from 'date-fns';
import { FormControlTypeEnum } from '../../../shared/components/ns-form-control/form-control-type.enum';
import { ButtonStyleEnum } from '../../../shared/components/ns-button/ns-button.interface';
import { CommonUtilitiesService } from '../../../shared/services/common-utilities.service';
import { ManagerService } from '../../../services/manager.service';
import { SweetAlertService } from '../../../shared/services/sweet-alert.service';
import { ToasterService } from '../../../shared/services/toaster.service';
import { ACTIONS, CreateNotificationOrWO, DAYJS_DATE_FORMATS, General, Maintactytype, OrderNotifyCode, OrderPriority, StatusType } from '../../../shared/enums/common.enums';
import { forkJoin } from 'rxjs';
import { backDateEquipmentStatus, EquipmentStatusOptions, WorkOrder, WorkOrderHeadToItem } from '../../../shared/models/equipmentStatus.interface';
import { StatusOption } from '../../../shared/models/equipmentSubStatu.interface';

@Component({
  selector: 'app-equipment-status-update',
  templateUrl: './equipment-status-update.component.html',
  styleUrl: './equipment-status-update.component.scss'
})
export class EquipmentStatusUpdateComponent {
  equipmentStatusForm!: FormGroup;
  equipmentStatus: any;
  CONTROL_TYPE = FormControlTypeEnum;
  buttonStyle = ButtonStyleEnum;
  previousData: any;
  workOrderId!: string;
  workOrder!: WorkOrder;
  equipmentNo: any;
  plantsSubscription: any;
  plantId: any;
  statusSubOptions: any;
  statusList: any;
  defaultValue: any;
  isStatusAvailable!: boolean;
  isStatusLimited!: boolean;
  maxNumber = 9007199254740991;
  OldFromDate = format(new Date(), DAYJS_DATE_FORMATS.DATE_ISO_TIME_FORMATE).toString();
  isBackDate = false;
  minFromDate = format(subYears(new Date(), 1), DAYJS_DATE_FORMATS.DATE_ISO_TIME_FORMATE).toString();
  maxFromDate = format(new Date(), DAYJS_DATE_FORMATS.DATE_ISO_TIME_FORMATE).toString();
  minReturnDate = format(new Date(), DAYJS_DATE_FORMATS.DATE_ISO_TIME_FORMATE).toString();
  maxReturnDate = format(addYears(new Date(), 10), DAYJS_DATE_FORMATS.DATE_ISO_TIME_FORMATE).toString();
  statusOptions: Array<EquipmentStatusOptions> = [];
  dateFields = CreateNotificationOrWO;

  constructor(public fb: FormBuilder,
    private router: Router,
    private readonly utils: CommonUtilitiesService,
    private readonly services: ManagerService,
    private toasterService: ToasterService,
    private sweetAlertService: SweetAlertService) {
    const navigation = this.router.getCurrentNavigation();
    this.equipmentStatus = navigation?.extras?.state?.['equipmentStatus'];
    this.workOrderId = this.equipmentStatus?.AUFNR;
    this.isStatusAvailable = this.equipmentStatus?.STATUS === 'AVLB';
    this.isStatusLimited = this.equipmentStatus?.STATUS === 'LMTD';
    this.initializeForm();
    this.equipmentNo = this.equipmentStatus?.EQKTX;
    this.isBackDate = navigation?.extras?.state?.['isBackDateEvent'];
    this.plantsSubscription = this.utils.plantSubject$.subscribe((result) => {
      if (result && result.plantInfo) {
        this.plantId = result.plantInfo?.Plant1;
        this.fetchEquipmentStatusData();
      }
    });
  }

  initializeForm(selectedStatus?: any) {
    if (!this.isBackDate) {
      this.equipmentStatusForm = this.fb.group({
        status: [selectedStatus || '', Validators.required],
        subStatus: [''],
        begdtTime: [this.minFromDate],
        exrdtTime: [this.minReturnDate],
        reason: [''],
        previousData: [this.previousData || ''],
      });
      if(!this.isStatusAvailable) this.equipmentStatusForm.get('subStatus')?.setValidators([Validators.required])
    }
    else this.backDateEvent();
  }

  fetchEquipmentStatusData(): void {
    if (!this.plantId) return;
    const data = {
      WERKS: this.plantId,
      EQUNR: this.equipmentStatus.EQUNR,
    };
    forkJoin({
      subStatusData: this.services.getEquipmentSubStatusData(this.plantId),
      statusListData: this.services.equipmentStatusListData(),
      longtext: this.services.getEquipmentStatusMoreData(data),
    }).subscribe(({ subStatusData, statusListData, longtext }) => {
      this.statusSubOptions = Array.isArray(subStatusData?.d?.results)
        ? subStatusData.d.results.map((option) => ({
          STATUSTXT: option.STATUSTXT,
          STATUS: option.STATUS,
        }))
        : [];
      this.statusList = statusListData?.d?.results || [];

      if (this.equipmentStatus?.SUBSTATUS) {
        const subStatusKeys = new Set(this.equipmentStatus.SUBSTATUS.split(','));
        const preSelectedSubStatus = this.statusSubOptions
          .filter((option: StatusOption) => subStatusKeys.has(option.STATUS))
          .map((option: StatusOption) => option);

        this.equipmentStatusForm.patchValue({ subStatus: preSelectedSubStatus });
      }
      this.statusList = statusListData?.d?.results || [];
      if (this.equipmentStatus && !this.isBackDate) {
        this.previousData = longtext.d.NEWLONGTXT;
        this.setEquipmentStatus(this.equipmentStatus);
      } else {
        this.statusList?.shift();
        this.backDateEvent();
      }
    });
  }

  setEquipmentStatus(selected?: any) { //data from equipment status list
    const data = this.equipmentStatus;
    const matchedStatus = this.statusList?.find(
      (type: { STATUS: string; }) => type?.STATUS === selected?.STATUS
    );

    if (!this.isBackDate) {
      this.minFromDate = data?.BEGDTTIME ? this.utils.convertDateToCalenderFormate(data?.BEGDTTIME).toString() : this.minFromDate;
      this.minReturnDate = this.minFromDate;
      this.isStatusAvailable = selected?.STATUS === 'AVLB';
      this.isStatusLimited = selected?.STATUS === 'LMTD';
      if (data.AUFNR) {
        this.services.getWorkOrderSummary(data.AUFNR).subscribe((res) => {
          this.workOrder = this.fromApiResponse(res);
        });
      }
      if (selected.STATUS === this.equipmentStatus.STATUS) {
        this.equipmentStatusForm.patchValue({
          status: matchedStatus ? matchedStatus : this.statusList[0],
          begdtTime: data?.BEGDTTIME ? this.utils.convertDateToCalenderFormate(data?.BEGDTTIME) : this.maxFromDate,
          exrdtTime: data?.EXRDTTIME ? this.utils.convertDateToCalenderFormate(data?.EXRDTTIME) : '',
          previousData: this.previousData || '',
        })
      }
      else {
        this.workOrderId = '';
        this.initializeForm(matchedStatus);
      }
    }
    else this.initializeForm(matchedStatus);
  }

  fromApiResponse(res: any): WorkOrder {
    const workOrder = new WorkOrder();
    workOrder.ActivityType = res.ActivityCode || '022';
    workOrder.EndmlfnDateTime = res.Est_Eqp_Ret_Date_Time;
    workOrder.Equipment = res.Equipment;
    workOrder.FinishDate = format(parse(res.FinishDate, 'yyyyMMdd', new Date()), 'yyyy-MM-dd');
    workOrder.LocWkCtr = res.LocWkCtr || General.MechUser;
    workOrder.Maintplant = res.Maintplant;
    workOrder.NotifDateTime = res.NotifDateTime;
    workOrder.OrderId = res.OrderId;
    workOrder.Priority = res.Priority;
    workOrder.ShortText = res.ShortText;
    workOrder.StartDate = format(parse(res.StartDate, 'yyyyMMdd', new Date()), 'yyyy-MM-dd');
    workOrder.StrmlfnDateTime = res.NotifDateTime;
    workOrder.WOStatus = res.WOStatus;
    workOrder.WOHeadertoWOOperation = new Array<WorkOrderHeadToItem>();
    workOrder.WOHeadertoWOOperation[0] = new WorkOrderHeadToItem();
    workOrder.WOHeadertoWOOperation[0].ActCode = res.Actvity_Code;
    workOrder.WOHeadertoWOOperation[0].ActCodegrp = res.Actvity_Group;
    workOrder.WOHeadertoWOOperation[0].CauseCode = res.Cause_Code;
    workOrder.WOHeadertoWOOperation[0].CauseCodegrp = res.Cause_Group;
    workOrder.WOHeadertoWOOperation[0].DCodegrp = res.Issue_Group;
    workOrder.WOHeadertoWOOperation[0].Dcode = res.Issue_Code;
    workOrder.WOHeadertoWOOperation[0].DlCodegrp = res.Category;
    workOrder.WOHeadertoWOOperation[0].Dlcode = res.Part;
    workOrder.WOHeadertoWOOperation[0].Orderid = res.OrderId;
    return workOrder;
  }

  saveEquipmentStatus() {
     // generate WO
    const statusValue = this.equipmentStatusForm.controls['status']?.value || this.equipmentStatus.STATUS;
    if (!this.isStatusAvailable && !this.isStatusLimited && (this.equipmentStatus.STATUS !== statusValue.STATUS) && !this.workOrderId &&
      !this.isBackDate) {
      const message = `Generate WO for Equipment:<br><br>${this.equipmentNo}?`;
      const confirmDialog = this.sweetAlertService.openConfirmationDialog('Confirmation', message, ACTIONS.YES, ACTIONS.No);
      confirmDialog.subscribe(result => {
        if (result === ACTIONS.OK) {
          this.generateWorkorderData();
          this.createWO();
        } else {
          this.submitEquipmentStatus();
        }
      })
    } else {
      this.updateEquipStatus();
    }
  }

  updateEquipStatus() {
    // Update equipment status
    const statusValue = this.equipmentStatusForm.controls['status']?.value;
    if (this.equipmentStatusForm.invalid) {
      return;
    }
    const message = this.isBackDate ? "Update the Equipment Status of Back Date event?" : "Update the Equipment Status?";
    const confirmDialog = this.sweetAlertService.openConfirmationDialog('Confirmation', message);
    confirmDialog.subscribe(result => {
      if (result === ACTIONS.OK) {
        if (this.equipmentStatus.AUFNR && !this.isBackDate) {
          this.createWO();
          this.submitEquipmentStatus();
        } else if (!this.isStatusAvailable && !this.isStatusLimited && (this.equipmentStatus.STATUS !== statusValue.STATUS) && !this.isBackDate) {
          this.createWO();
        } else {
          this.submitEquipmentStatus();
        }
      }
    })
  }

  generateWorkorderData() {
    this.workOrder = new WorkOrder();
    this.workOrder.Maintplant = this.plantId;
    const currentDate = new Date();
    this.workOrder.Equipment = this.equipmentStatus.EQUNR;
    this.workOrder.StrmlfnDateTime =
      this.utils.convertDate(this.equipmentStatusForm.controls['begdtTime'].value as string) ||
      this.equipmentStatus.BEGDTTIME;
    this.workOrder.EndmlfnDateTime =
      this.utils.convertDate(this.equipmentStatusForm.controls['exrdtTime'].value as string) ||
      this.equipmentStatus.EXRDTTIME;
    this.workOrder.NewLongText = this.equipmentStatusForm.controls['reason'].value || this.equipmentStatus.REASON;
    this.workOrder.ShortText =
      (this.equipmentStatusForm.controls['reason'].value as string).slice(0, 40) ||
      this.equipmentStatus.REASON.slice(0, 40);
    this.workOrder.StartDate = format(new Date(), 'yyyy-MM-dd');
    this.workOrder.FinishDate = format(add(currentDate, { days: 1 }), 'yyyy-MM-dd');
    this.workOrder.NotifDateTime = this.workOrder.StrmlfnDateTime;
    this.workOrder.LocWkCtr = General.MechUser;
    this.workOrder.WOHeadertoWOOperation = new Array<WorkOrderHeadToItem>();
    this.workOrder.WOHeadertoWOOperation[0] = new WorkOrderHeadToItem();
    this.workOrder.Reportedby = '';
    this.getActivityType();
  }

  createWO() {
    this.workOrder.NewLongText = this.equipmentStatusForm.controls['reason'].value || this.workOrder.NewLongText;
    this.workOrder.Equipment = this.equipmentStatus?.EQUNR;
    this.services.createWorkOrder(this.workOrder).subscribe(res => {
      this.submitEquipmentStatus(res.d.OrderId);
    })
  }

  updateEquipmentStatus() {
    if (this.equipmentStatusForm.invalid) {
      return;
    }
    const message = "Update the Equipment Status?";
    const confirmDialog = this.sweetAlertService.openConfirmationDialog('Confirmation', message);
    confirmDialog.subscribe(result => {
      if (result === ACTIONS.OK) {
        this.submitEquipmentStatus();
      }
    })
  }

  getActivityType() {
    switch (this.equipmentStatusForm.controls['status'].value?.STATUS.toString().toLowerCase()) {
      case StatusType.BreakdownShort: {
        this.workOrder.ActivityType = Maintactytype.BreakdownCode;
        this.workOrder.Priority = OrderPriority.ONE;
        break;
      }
      case StatusType.DamageShort: {
        this.workOrder.ActivityType = Maintactytype.DamageCode;
        this.workOrder.Priority = OrderPriority.ONE;
        break;
      }
      case StatusType.CorrectiveShort: {
        this.workOrder.ActivityType = Maintactytype.CorrectiveCode;
        this.workOrder.Priority = OrderPriority.THREE;
        break;
      }
      case StatusType.PreventiveShort: {
        this.workOrder.ActivityType = Maintactytype.PreventiveActivityTypeCode;
        this.workOrder.Priority = OrderPriority.THREE;
        this.workOrder.OrderType = OrderNotifyCode.PreventiveOrderType;
        this.workOrder.ShortText = General.WODefaultIntervalValue;
        break;
      }

      default:
        break;
    }
  }

  backDateEvent() {
    this.OldFromDate = this.equipmentStatus?.BEGDTTIME;
    this.equipmentStatusForm.reset({
      status: '',
      subStatus: [],
      begdtTime: this.utils.convertDateToCalenderFormate(this.equipmentStatus?.BEGDTTIME),
      exrdtTime: this.utils.convertDateToCalenderFormate(this.equipmentStatus?.BEGDTTIME),
      reason: '',
    });
    this.isBackDate = true;
    const fromDate = this.utils.convertDateToCalenderFormate(this.equipmentStatus?.BEGDTTIME).toString();
    const pastDate = new Date('2000-01-01');
    this.minFromDate = format(pastDate, DAYJS_DATE_FORMATS.DATE_ISO_TIME_FORMATE);
    this.minReturnDate = format(pastDate, DAYJS_DATE_FORMATS.DATE_ISO_TIME_FORMATE);
    this.maxFromDate = fromDate;
    this.maxReturnDate = fromDate;
    this.isStatusAvailable = false;
    this.isStatusLimited = false;
  }

  dateValidationBegdt(begdt: string){
    const statusForm = this.equipmentStatusForm.controls;
    this.maxFromDate = begdt;
    statusForm['begdtTime'].setValue(begdt); 
    if (statusForm['status'].value !== 'AVLB') {
    this.minReturnDate = statusForm['begdtTime'].value as string;
    }
  }

  dateValidationExrdt(exrdt: string){
    const statusForm = this.equipmentStatusForm.controls;
    statusForm['exrdtTime'].setValue(exrdt); 
  }

  submitEquipmentStatus(workOrderId?: string) {
    const formValue = this.equipmentStatusForm.value;
    const equip = this.equipmentStatus;
    const statusValue = this.equipmentStatusForm.controls['status']?.value || equip.STATUS;
    const subStatusValue = this.equipmentStatusForm.controls['subStatus']?.value;

    const subStatus = Array.isArray(subStatusValue)
      ? subStatusValue.map((item: { STATUS: string; }) => item.STATUS).join(',')
      : '';
    const isAvailableStatus = statusValue.STATUS === 'AVLB';

    const equipmentStatus = [
      {
        BEGDTTIME: this.utils.convertDate(formValue.begdtTime)! || equip.BEGDTTIME,
        EQKTX: equip.EQKTX,
        EQUNR: equip.EQUNR,
        EXRDTTIME: isAvailableStatus ? null : this.utils.convertDate(formValue.exrdtTime) || equip.EXRDTTIME,
        NEWLONGTXT: isAvailableStatus ? '' : this.equipmentStatusForm.controls['reason'].value || '',
        STATUS: statusValue.STATUS || equip.STATUS,
        SUBSTATUS: isAvailableStatus ? '' : subStatus,
        WERKS: this.plantId,
        AUFNR: isAvailableStatus ? '' : this.equipmentStatus.STATUS !== statusValue.STATUS  ? (workOrderId || '')  : this.equipmentStatus?.AUFNR,
       },
    ];
    const reqBody = {
      WERKS: this.plantId,
      EqpStHdToEqpAvlStatus: equipmentStatus,
    };

    const backDatePayload = {
      WERKS: this.plantId,
      EQUNR: equip.EQUNR,
      EQKTX: equip.EQKTX,
      STATUS: statusValue.STATUS || equip.STATUS,
      STATUSTXT: '',
      SUBSTATUS: isAvailableStatus ? '' : subStatus,
      SUBTXT: '',
      BEGDTTIME: this.utils.convertDate(formValue.begdtTime) || equip.BEGDTTIME,
      ENDDTTIME: isAvailableStatus ? null : this.utils.convertDate(formValue.exrdtTime) || equip.EXRDTTIME,
      NEWLONGTXT: isAvailableStatus ? '' : this.equipmentStatusForm.controls['reason'].value || '',
      EXBEGDTTIME: this.OldFromDate,
    };

    const serviceCall = this.isBackDate ? this.services.EquipmentStatusBackDate(backDatePayload as backDateEquipmentStatus) : this.services.updateEquipmentStatus(reqBody);

    serviceCall.subscribe(res => {
      const message = workOrderId ? `The Equipment status With WO # ${workOrderId} is successfully updated` : !this.isBackDate ? "The Equipment status is successfully updated" : "The Equipment status is successfully updated with Back Date";
      this.toasterService.showSuccess(message);
      this.services.equipmentStatusList(this.plantId).subscribe(response => {
        this.router.navigate(['/equipmentstatus']);
      })
    })

  }

  cancel() {
    this.router.navigate(['/equipmentstatus']);
  }

}
