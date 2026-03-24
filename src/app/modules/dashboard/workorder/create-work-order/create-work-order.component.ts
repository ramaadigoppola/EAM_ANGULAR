import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ACTIONS, General, Intervals, Maintactytype, OrderNotifyCode, OrderPriority, TabsEnum } from '../../../../shared/enums/common.enums';
import { FormControlTypeEnum } from '../../../../shared/components/ns-form-control/form-control-type.enum';
import { ButtonStyleEnum } from '../../../../shared/components/ns-button/ns-button.interface';
import { Router } from '@angular/router';
import { ManagerService } from '../../../../services/manager.service';
import { CommonUtilitiesService } from '../../../../shared/services/common-utilities.service';
import { ToasterService } from '../../../../shared/services/toaster.service';
import { SweetAlertService } from '../../../../shared/services/sweet-alert.service';
import { forkJoin, Subscription } from 'rxjs';
import { Equipment } from '../../../../shared/models/equipment.interface';
import { RequestTypeSet } from '../../../../shared/models/requestType.interface';
import { IssueCodeSet } from '../../../../shared/models/issueCode.interface';
import { ActivitycodeSet } from '../../../../shared/models/activityCode.interface';
import { CategoryCodeSet } from '../../../../shared/models/categoryCodeSet.interface';
import { SubEquipmentAPI } from '../../../../shared/models/subEquipment.interface';
import { ReportedBySet } from '../../../../shared/models/reportedBy.interface';
import { CauseCodeSet } from '../../../../shared/models/causeCode.interface';
import { PartCodeSet } from '../../../../shared/models/partCode.interface';
import { UserStatusCodeSet } from '../../../../shared/models/userStatusCode.interface';
import { WOOperation, WorkOrder, documentObj } from '../../../../shared/models/workorder.interface';
import moment from 'moment';

@Component({
  selector: 'app-create-work-order',
  templateUrl: './create-work-order.component.html',
  styleUrl: './create-work-order.component.scss'
})
export class CreateWorkOrderComponent implements OnInit {
  workOrder: WorkOrder = new WorkOrder();
  documentObj: documentObj = new documentObj();
  workOrderTypeList = [
    { "key": "024", "text": "Preventive"}, 
    { "key": "022", "text": "Corrective"}, 
    { "key": "021", "text": "Breakdown"}, 
    { "key": "020", "text": "Damage"}
  ]

  workOrderForm!: FormGroup;
  workorderSummaryData: any;
  equipmentList!: Equipment[];
  requestType!: RequestTypeSet[]
  activityCodes!: ActivitycodeSet[];
  categoryList!: CategoryCodeSet[]
  issueCodes!: IssueCodeSet[];
  woorderStatusCodes!: UserStatusCodeSet[];
  causeCodes!: CauseCodeSet[];
  subEquipmentList!: SubEquipmentAPI[];
  reportedBy!: ReportedBySet[];
  priorityList = [
    { value: "1", label: "VERY HIGH" },
    { value: "2", label: "HIGH" },
    { value: "3", label: "MEDIUM" },
    { value: "4", label: "LOW" },
  ];
  woCenter = 'MECHANIC';
  ActivityType!: string;
  intervalList = Intervals;
  // intervalList = Intervals.filter(item => item.label !== 'Corrective');
  categoryPartList!: PartCodeSet[];
  type = General.Create;
  CONTROL_TYPE = FormControlTypeEnum;
  buttonStyle = ButtonStyleEnum;
  plantInfo: any;
  woType: string;
  defaultType: any;
  maxNumber = 9007199254740991;
  Priority!: string;
  OrderType!: string;
  loginUser = '';
  uploadFlag = '';
  isReadOnly: boolean = true;
  attachmentCount: number = 0;
  failedFiles: any = [];
  fileArray: any = [];
  equipmentFacility = '';
  tabSubscription: any;
  images: File[] | undefined;
  private fileSubscription!: Subscription;

  constructor(public fb: FormBuilder, private router: Router,
    private readonly managerService: ManagerService,
    public utils: CommonUtilitiesService,
    public cdr: ChangeDetectorRef,
    private toasterService: ToasterService,
    private sweetAlertService: SweetAlertService) {
    const state = this.router.getCurrentNavigation()?.extras.state;
    this.type = state?.['type'] ?? General.Create;
    this.woType = state?.['woType'] ?? '022';
    this.defaultType = this.woType === '028' ? 'Facilities' : 
    (this.woType === '031' ? 'Daily Inspection Defect' : this.workOrderTypeList.find((type) => type.key === this.woType) || this.workOrderTypeList[1]);
    this.workorderSummaryData = state?.['workorderSummary'];
  }

  ngOnInit(): void {
    this.subscribeToTabChanges();
    this.getMasterDataPlantData();
    this.fileSubscription = this.utils.filesSubject.subscribe((result) => {
      this.images = result;
    })
  }

  subscribeToTabChanges(): void {
    this.tabSubscription =
      this.utils.dashboardTabSubject$.subscribe((tabIndex) => {
        if (tabIndex?.tabIndex === TabsEnum.FD) {
          this.defaultType = 'Facilities';
          this.woType = '028';
        }
      });
  }

  
  setSummaryData() {
    const WOSummary = new WorkOrder();
    const categorySummary = this.categoryList?.find(cat => cat.Codegruppe === this.workorderSummaryData.Category) || null;
    const equipmentSummary = (this.woType === '028') ? this.workorderSummaryData.EquiDescrip : (this.workorderSummaryData.SuperiorEquipNum !== "" ? this.equipmentList?.find(eq => eq.EQUNR === this.workorderSummaryData.SuperiorEquipNum) : this.equipmentList?.find(eq => eq.EQUNR === this.workorderSummaryData.Equipment));
    this.onCategoryChange(categorySummary);
    this.onEquipmentChange(equipmentSummary);
    this.workOrderForm.get('previousData')?.setValue(this.workorderSummaryData.LongText);
    if (this.woType === '024') {
      const intervalMatch = Intervals.find(interval => interval.value === this.workorderSummaryData.ShortText);
      this.workOrderForm.get('interval')?.setValue(intervalMatch || null);
    }
    const subStatusKeys = new Set(JSON.parse(JSON.stringify((this.workorderSummaryData.WOStatus.replaceAll(" ", "")).split(",")))) || '';
    const woStatusData = this.woorderStatusCodes
      .filter((option: UserStatusCodeSet) => subStatusKeys.has(option.Status))
      .map((option: UserStatusCodeSet) => option);
    this.workOrderForm.patchValue({
      workOrderType: this.defaultType,
      equipment: equipmentSummary,
      shortDescription: this.workorderSummaryData.ShortText,
      wostatus: woStatusData,
      dateIssueDetected: this.utils.convertDateToCalenderFormate(this.workorderSummaryData.NotifDateTime),
      equipWentDown: this.workorderSummaryData?.Eqp_Dwn_Date_time ? this.utils.convertDateToCalenderFormate(this.workorderSummaryData?.Eqp_Dwn_Date_time) : null,
      estReturnToService: this.workorderSummaryData?.Est_Return_Service_Date_Time ? this.utils.convertDateToCalenderFormate(this.workorderSummaryData?.Est_Return_Service_Date_Time) : null,
      workCenter: this.workorderSummaryData.WorkCenter,
      requestType: this.requestType?.find(req => req.Code === this.workorderSummaryData.Coding) || null,
      reportedBy: this.reportedBy?.find(rep => rep.RacifId === this.workorderSummaryData.ReportedBy) || '',
      basicSatrtDate: this.workorderSummaryData.StartDate ? moment(this.workorderSummaryData.StartDate, 'YYYYMMDD').toDate() : '',
      basicEndDate: this.workorderSummaryData.FinishDate ? moment(this.workorderSummaryData.FinishDate, 'YYYYMMDD').toDate() : '',
      issue: this.issueCodes?.find(issue => issue.Code === this.workorderSummaryData.Issue_Code) || null,
      category: categorySummary,
      priority: this.priorityList?.find(priority => priority.value === this.workorderSummaryData.Priority) || null,
      workOrderCenter: this.woType === '028' || this.woType === 'Facilities' ? 'FACILITY' : this.woCenter,
      cause: this.causeCodes?.find(cause => cause.Code === this.workorderSummaryData.Cause_Code) || null,
      activity: this.activityCodes?.find(activity => activity.Code === this.workorderSummaryData.Actvity_Code) || null,
      additionalDetails: '',
    })
    if (this.defaultType) {
      this.setActivityTypeForWorkOrderType(this.woType);
    }
  }

  initializeForm() {
    if (this.woType === Maintactytype.FacilityCode) {
      this.equipmentFacility = `FEM-${this.plantInfo?.Name1} Terminal`;
    }

    const today = new Date();
    const nextDate = new Date();
    nextDate.setDate(today.getDate() + 1);

    // Set default priority based on initial work order type
    const defaultPriority = this.defaultType
      ? this.getPriorityForWorkOrderType(this.woType)
      : this.priorityList.find(p => p.label === 'MEDIUM');
    this.workOrderForm = this.fb.group({
      workOrderType: [this.defaultType, Validators.required],
      equipment: [this.equipmentFacility, Validators.required],
      subEquipment: [''],
      interval: [''],
      shortDescription: ['', Validators.required],
      categoryPart: [{ value: '', disabled: false }],
      wostatus: [''],
      dateIssueDetected: [new Date(), Validators.required],
      equipWentDown: ['', Validators.required],
      estReturnToService: ['', Validators.required],
      workCenter: [this.woCenter],
      requestType: [''],
      reportedBy: [''],
      basicSatrtDate: [today],
      basicEndDate: [nextDate],
      issue: [''],
      category: [''],
      priority: [defaultPriority],
      workOrderCenter: [this.woType === 'Facilities' ? 'FACILITY' : this.woCenter],
      cause: [{ value: '', disabled: false }],
      activity: [{ value: '', disabled: false }],
      additionalDetails: [''],
      previousData: [''],
    });

    if (this.defaultType) {
      this.setActivityTypeForWorkOrderType(this.woType);
    }

    switch (this.woType) {
      case '024':
        // Disable and clear sub equipment
        this.workOrderForm.get('subEquipment')?.clearValidators();
        this.workOrderForm.get('subEquipment')?.setValue('');
        this.workOrderForm.get('equipment')?.setValue('');
        this.workOrderForm.get('subEquipment')?.disable();
        // Enable interval
        this.workOrderForm.get('interval')?.setValidators([Validators.required]);
        this.workOrderForm.get('interval')?.enable();
        this.workOrderForm.get('basicSatrtDate')?.setValue(today);
        this.workOrderForm.get('basicEndDate')?.setValue(nextDate);

        this.workOrderForm.get('dateIssueDetected')?.clearValidators();
        this.workOrderForm.get('shortDescription')?.clearValidators();
        break;
      case '028':
        // Disable and clear sub equipment
        this.workOrderForm.get('subEquipment')?.clearValidators();
        this.workOrderForm.get('subEquipment')?.setValue('');
        this.workOrderForm.get('equipment')?.setValue(this.equipmentFacility);
        this.workOrderForm.get('equipment')?.clearValidators();
        this.workOrderForm.get('subEquipment')?.disable();
        this.workOrderForm.get('basicSatrtDate')?.setValue(today);
        this.workOrderForm.get('basicEndDate')?.setValue(nextDate);
        this.workOrderForm.get('shortDescription')?.setValidators([Validators.required]);
        break;
      case '021':
        this.workOrderForm.get('issue')?.setValidators([Validators.required]);
        this.workOrderForm.get('cause')?.setValidators([Validators.required]);
        this.workOrderForm.get('basicSatrtDate')?.setValue(today);
        this.workOrderForm.get('basicEndDate')?.setValue(today);
        this.workOrderForm.get('shortDescription')?.setValidators([Validators.required]);
        break;
      case '020':
      case '022':
        this.workOrderForm.get('basicSatrtDate')?.setValue(today);
        this.workOrderForm.get('basicEndDate')?.setValue(nextDate);
        this.workOrderForm.get('shortDescription')?.setValidators([Validators.required]);
        break;
    }
    // Recheck form validation
    this.workOrderForm.get('subEquipment')?.updateValueAndValidity();
    this.workOrderForm.get('interval')?.updateValueAndValidity();
    this.workOrderForm.get('issue')?.updateValueAndValidity();
    this.workOrderForm.get('cause')?.updateValueAndValidity();
    this.workOrderForm.get('basicSatrtDate')?.updateValueAndValidity();
    this.workOrderForm.get('basicEndDate')?.updateValueAndValidity();
    this.workOrderForm.get('dateIssueDetected')?.updateValueAndValidity();
    this.workOrderForm.get('shortDescription')?.updateValueAndValidity();
  }

  getMasterDataPlantData() {
    this.utils.plantSubject$.subscribe((result) => {
      if (result?.plantInfo) {
        this.plantInfo = result.plantInfo;
        this.loginUser = result.plantInfo?.IMflag;
        this.uploadFlag = result.plantInfo?.ImgFlg;
        this.initializeForm(); // Initialize form after plantInfo is available
      }
    });

    forkJoin([
      this.managerService.getEquipment(this.plantInfo?.Plant1),
      this.managerService.getCategories(),
      this.managerService.getRequestType(),
      this.managerService.getIssueCodeSet(),
      this.managerService.getCauseCodeSet(),
      this.managerService.getActivitycodeSet(),
      this.managerService.getReportedBySet(this.plantInfo?.Plant1),
      this.managerService.getWOStatusCodeSet(),
    ]).subscribe(
      ([
        equipmentRes,
        categoriesRes,
        requestTypeRes,
        issueCodesRes,
        causeCodesRes,
        activityCodesRes,
        reportedByRes,
        woorderStatusRes,
      ]) => {
        this.equipmentList = equipmentRes;
        this.categoryList = categoriesRes?.results || [];
        this.requestType = requestTypeRes?.results || [];
        this.issueCodes = issueCodesRes?.results || [];
        this.causeCodes = causeCodesRes?.results || [];
        this.activityCodes = activityCodesRes?.results || [];
        this.reportedBy = reportedByRes?.results || [];
        this.woorderStatusCodes = woorderStatusRes?.results || [];
        if (this.type !== General.Create && this.workorderSummaryData) {
          this.setSummaryData();
        }
      }
    );
    this.workOrderForm.get('issue')?.valueChanges.subscribe((selectedIssue: string) => {
      if (selectedIssue) {
        this.workOrderForm.get('cause')?.enable();
        this.workOrderForm.get('activity')?.enable();
      } else {
        this.workOrderForm.get('cause')?.disable();
        this.workOrderForm.get('activity')?.disable();
      }
    });
  }

  getPriorityForWorkOrderType(woType: string) {
    const today = new Date();
    const nextDate = new Date();
    nextDate.setDate(today.getDate() + 1);
    switch (woType) {
      case '021':
      case '020':
        return this.priorityList.find(p => p.label === 'VERY HIGH');
      case '024':
        return '';
      case '022':
      case '028':
      case '031':
        return this.priorityList.find(p => p.label === 'MEDIUM');
      default:
        return this.priorityList.find(p => p.label === 'MEDIUM');
    }
  }

  // Helper method to set ActivityType
  setActivityTypeForWorkOrderType(woType: string) {
    switch (woType) {
      case '021':
        this.ActivityType = Maintactytype.BreakdownCode;
        this.OrderType = OrderNotifyCode.RestOrderType;
        break;
      case '020':
        this.ActivityType = Maintactytype.DamageCode;
        this.OrderType = OrderNotifyCode.RestOrderType;
        break;
      case '024':
        this.ActivityType = Maintactytype.PreventiveActivityTypeCode;
        this.OrderType = OrderNotifyCode.PreventiveOrderType;
        break;
      case '022':
        this.ActivityType = Maintactytype.CorrectiveCode;
        this.OrderType = OrderNotifyCode.RestOrderType;
        break;
      case '028':
        this.ActivityType = Maintactytype.FacilityCode;
        this.OrderType = OrderNotifyCode.FacilitiesOrderType;
        break;
      case '031':
        this.ActivityType = Maintactytype.DailyInspection;
        this.OrderType = OrderNotifyCode.InspectorOrderType;
        break;
      default:
        this.ActivityType = '';
    }
  }

  onPriorityChange(priority: any) {
    const today = new Date();
    const nextDate = new Date();
    nextDate.setDate(today.getDate() + 1);
    switch (priority.value) {
      case '1':
      case '2':
        this.workOrderForm.get('basicSatrtDate')?.setValue(today);
        this.workOrderForm.get('basicEndDate')?.setValue(today);
        break;
      case '3':
      case '4':
        this.workOrderForm.get('basicSatrtDate')?.setValue(today);
        this.workOrderForm.get('basicEndDate')?.setValue(nextDate);
        break;
      default:
        this.workOrderForm.get('basicSatrtDate')?.setValue(today);
        this.workOrderForm.get('basicEndDate')?.setValue(nextDate);
        break;
    }
  }

  onWorkOrderTypeChange(selectedWorkedType: any) {
    // Update woType
    this.woType = selectedWorkedType.key;

    //this.defaultType
    this.defaultType = this.workOrderTypeList.find((type) => type.key === this.woType)

    // Set ActivityType
    this.setActivityTypeForWorkOrderType(this.woType);

    this.initializeForm();
    // // Set priority
    // this.workOrderForm.get('priority')?.setValue(
    //   this.getPriorityForWorkOrderType(this.woType)
    // );

    // switch(this.woType){
    //   case '022':
    //   this.workOrderForm.get('interval')?.setValidators([Validators.required]);
    //   this.workOrderForm.get('interval')?.enable();
    //   this.workOrderForm.get('')?.clearValidators();
    // }

    // // Update form validation and visibility for different fields
    // if (this.woType === '024' || this.woType === '028') {
    //   // Disable and clear sub equipment
    //   this.workOrderForm.get('subEquipment')?.clearValidators();
    //   this.workOrderForm.get('subEquipment')?.setValue('');
    //   this.workOrderForm.get('equipment')?.setValue('');
    //   this.workOrderForm.get('subEquipment')?.disable();

    //   // Enable interval
    //   this.workOrderForm.get('interval')?.setValidators([Validators.required]);
    //   this.workOrderForm.get('interval')?.enable();
    // } else if (['020', '022', '021', '028'].includes(this.woType)) {
    //   // Disable interval for these types
    //   this.workOrderForm.get('interval')?.clearValidators();
    //   this.workOrderForm.get('interval')?.setValue('');
    //   this.workOrderForm.get('equipment')?.setValue('');
    //   this.workOrderForm.get('interval')?.disable();

    //   // Enable sub equipment
    //   this.workOrderForm.get('subEquipment')?.setValidators([Validators.required]);
    //   this.workOrderForm.get('subEquipment')?.enable();
    // }

    // // Recheck form validation
    // this.workOrderForm.get('subEquipment')?.updateValueAndValidity();
    // this.workOrderForm.get('interval')?.updateValueAndValidity();
  }

  onCategoryChange(category: any) {
    if (!category) {
      this.categoryPartList = []; // Clear sub equipment list
      this.workOrderForm.get('categoryPart')?.disable();
      this.workOrderForm.get('categoryPart')?.setValue(null);
      this.cdr.detectChanges(); // Trigger change detection
      return;
    }

    this.managerService.getpartCodeSet(category.Codegruppe).subscribe
      ((response: any) => {
        this.categoryPartList = response.results || [];
        if (this.categoryPartList.length > 1) {
          this.workOrderForm.get('categoryPart')?.enable();
          if (this.workorderSummaryData?.Part) {
            this.workOrderForm.get('categoryPart')?.setValue(this.categoryPartList?.find(part => part.Code === this.workorderSummaryData?.Part) || '')
          }
        } else {
          this.workOrderForm.get('categoryPart')?.disable();
          this.workOrderForm.get('categoryPart')?.setValue(null); // Clear value when no parts
        }
        this.cdr.detectChanges(); // Trigger change detection
      })
  }

  onEquipmentChange(selectedEquipment: any) {
    // Clear subEquipmentList and disable subEquipment control when the equipment is cleared
    if (!selectedEquipment) {
      this.workOrderForm.get('subEquipment')?.disable();
      this.subEquipmentList = []; 
      this.cdr.detectChanges(); 
      return; 
    }
    // If there is a selected equipment, fetch its sub-equipment
    if (selectedEquipment?.EQUNR) {
      this.managerService.getSubEquipment(selectedEquipment.EQUNR).subscribe(
        (response: any) => {
          // Update subEquipmentList with the response
          this.subEquipmentList = response || [];
          // Enable subEquipment control if there are more than 1 options
          if (this.subEquipmentList.length > 1) {
            if (this.workorderSummaryData) this.workOrderForm.get('subEquipment')?.setValue(this.subEquipmentList?.find(eq => eq.EQUNR === (this.workorderSummaryData.SuperiorEquipNum !== "" ? this.workorderSummaryData.Equipment : "")))
            this.workOrderForm.get('subEquipment')?.enable();
          } else {
            this.workOrderForm.get('subEquipment')?.disable();
          }

          // Set the Equipment value in the notification object
          // this.notification.Equipment = selectedEquipment?.EQKTX;

          // Trigger change detection to update the template
          this.cdr.detectChanges();
        },
        (error) => {
          this.workOrderForm.get('subEquipment')?.disable();
          this.subEquipmentList = []; // Reset the list on error
          this.cdr.detectChanges(); // Trigger change detection
        }
      );
    }
  }

  initializeWO(): void {
    // Get the form values
    const formValue = this.workOrderForm.value;
    try {
      // Initialize a new WorkOrder object
      const payloadValue = new WorkOrder();

      // Populate payload fields based on form values
      payloadValue.OrderId = this.workorderSummaryData ? this.workorderSummaryData?.OrderId : '';
      payloadValue.OrderType = this.OrderType;
      payloadValue.ActivityType = this.ActivityType;
      payloadValue.Coding = formValue.requestType?.Code || '';
      payloadValue.CodeGroup = formValue.requestType?.Codegruppe || '';
      payloadValue.Maintplant = this.plantInfo.Plant1;
      payloadValue.Equipment = this.woType === Maintactytype.FacilityCode ? `FEM-${this.plantInfo?.Plant1}` : formValue.subEquipment?.EQUNR ?? formValue.equipment?.EQUNR ?? this.workOrderForm.controls['equipment'].value.EQUNR;;
      payloadValue.subEquipment = formValue.subEquipmentList?.EQUNR;
      payloadValue.LocWkCtr = formValue.workOrderCenter || this.woCenter;
      payloadValue.LongText = ''; // Initialize as empty
      payloadValue.NewLongText = `\n${formValue.additionalDetails}\n` || '';
      payloadValue.NotifDateTime = this.utils.convertDate(formValue.dateIssueDetected) || '';
      payloadValue.Priority = (this.woType === Maintactytype.PreventiveActivityTypeCode?'': (formValue.priority?.value || '4'));
      payloadValue.RemStatus = '';
      payloadValue.Reportedby = formValue.reportedBy?.RacifId || '';
      payloadValue.RndOfInsp = '';
      payloadValue.ShortText = formValue.interval.value || formValue.shortDescription || '';
      payloadValue.StartDate = formValue.basicSatrtDate ? moment(formValue.basicSatrtDate).format('YYYY-MM-DD') : '';
      payloadValue.FinishDate = formValue.basicEndDate ? moment(formValue.basicEndDate).format('YYYY-MM-DD') : '';
      payloadValue.StrmlfnDateTime = this.utils.convertDate(formValue.equipWentDown) || '';
      payloadValue.EndmlfnDateTime = this.utils.convertDate(formValue.estReturnToService) || '';

      // Concatenate status codes if present
      payloadValue.WOStatus = (formValue.wostatus.length > 0 ? formValue.wostatus?.map((item: any) => item.Status).join(',') || '' : '');

      // Initialize the WOHeader to WOOperation array
      if (!payloadValue.WOHeadertoWOOperation) {
        payloadValue.WOHeadertoWOOperation = [];
      }

      if (!payloadValue.WOHeadertoWOOperation[0]) {
        payloadValue.WOHeadertoWOOperation[0] = new WOOperation();
      }

      // Set properties on the first operation
      const operation = payloadValue.WOHeadertoWOOperation[0];

      // ActCode as activity
      operation.ActCode = formValue.activity?.Code || '';
      operation.ActCodegrp = formValue.activity?.Codegruppe || '';
      // Cause
      operation.CauseCode = formValue.cause?.Code || '';
      operation.CauseCodegrp = formValue.cause?.Codegruppe || '';
      // Category part
      operation.DlCodegrp = formValue.categoryPart?.Codegruppe || '';
      operation.Dlcode = formValue.categoryPart?.Code || '';
      // Issue
      operation.Dcode = formValue.issue?.Code || '';
      operation.DCodegrp = formValue.issue?.Codegruppe || '';
      // Additional fields (if needed)
      operation.DlCodegrp = formValue.category?.Codegruppe || '';
      operation.Dcode = formValue.issue?.Code || '';
      this.workOrder = payloadValue;
    } catch (error) {
      console.error('Error initializing Work Order payload', error);
    }
  }

  submit() {
    this.initializeWO();
    if (this.workOrderForm.valid) {
      this.managerService.createWorkOrder(this.workOrder).subscribe((response) => {
        if (this.images && this.images.length > 0) {
          this.attachmentCount = 1;
          this.postAttachments(this.images, response.d);
        } else {
          const workOrderType = this.type === General.Create ? 'Create' : 'Update';
          const message = `Work Order ${response.d.OrderId} has been successfully ${workOrderType}d!`;
          this.toasterService.showSuccess(message);
          this.router.navigate(['/workorder/summary'], {
            state: { workorderNo: response.d.OrderId },
          });
        }
      });
    } else {
      this.workOrderForm.markAllAsTouched();
    }
  }

  createNewWO() {
    const workOrderType = this.type === General.Create ? 'Create' : 'Update';
    const message = `${workOrderType} Work Order?`;
    const confirmDialog = this.sweetAlertService.openConfirmationDialog('Confirmation', message);
    confirmDialog.subscribe(result => {
      if (result === ACTIONS.OK) {
        this.submit();
      }
    })
  }
  
  cancelWO() {
    const message = (this.workorderSummaryData ? `The changes will be reset once navigated, Continue?` : `The changes will get Cleared`)
    const warningDialog = this.sweetAlertService.openConfirmationDialog('Warning', message);
    warningDialog.subscribe(result => {
      if (result === ACTIONS.OK) {
        if (!this.workorderSummaryData) {
          this.initializeForm();
        } else {
          this.router.navigate(['/workorder/summary'], {
            state: { workorderNo: this.workorderSummaryData.OrderId },
          });
        }
      }
    })
  }

  postAttachments(files: any[], workOrderResponse: any) {
    if (!files || files.length === 0) return;

    this.failedFiles = this.failedFiles || [];
    this.attachmentCount = this.attachmentCount || 0;

    const filedata: any[] = [];
    let filesProcessed = 0;

    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (readerEvt: any) => {
        const base64 = btoa(readerEvt.currentTarget.result);
        filedata.push({
          FileName: (this.loginUser === "I" ? "I_" : "M_") + file.name,
          FileCont: base64,
          MimeType: file.type,
        });

        filesProcessed++;
        if (filesProcessed === files.length) {
          this.uploadAllAttachments(filedata, workOrderResponse);
        }
      };
      reader.readAsBinaryString(file);
    });
  }

  uploadAllAttachments(filedata: any[], workOrderResponse: any) {
    const oDocPayload = new documentObj();
    oDocPayload.DocKey = workOrderResponse.DocKey || "";
    oDocPayload.DoctoFileMulti = filedata;
    this.documentObj = oDocPayload;

    this.managerService.uploadAttachments(this.documentObj).subscribe({
      next: (data) => {
        this.attachmentCount++;
        const files = data.d.DoctoFileMulti.results;
        let successMessages = "", failedMessages = "";

        files.forEach((ele: any) => {
          let sFileName = ele.FileName.replace(/^(I_|M_)/, "");
          let nameParts = sFileName.split(".");
          if (nameParts.length > 1 && nameParts[nameParts.length - 2].slice(-14).match(/^[0-9]+$/)) {
            nameParts[nameParts.length - 2] = nameParts[nameParts.length - 2].slice(0, -14);
          }
          sFileName = nameParts.join(".");

          if (ele.MsgType === "S") {
            successMessages += `${sFileName} ${ele.Message}\n`;
          } else if (ele.MsgType === "E") {
            failedMessages += `${sFileName} - failed to upload with error: ${ele.Message}<br>`;
            this.failedFiles.push(ele);
          }
        });

        if (this.failedFiles.length === 0) {
          const message = `Work Order ${workOrderResponse.OrderId} has been successfully Created!\n${successMessages}`;
          this.sweetAlertService.openSuccessDialog("Success", message);
          setTimeout(() => {
            this.resetImages([]);
            this.router.navigate(["/workorder/summary"], { state: { workorderNo: workOrderResponse.OrderId } });
          }, 3000);
        } else if (this.failedFiles.length > 0 && this.attachmentCount < 3) {
          this.fileArray = files.filter((ele: any) =>
            this.failedFiles.some((f: any) => f.FileName === ele.FileName)
          );
          this.postAttachments(this.fileArray, workOrderResponse);
        } else {
          const htmlMessage = `<p>Work Order ${workOrderResponse.OrderId} has been successfully Created!<br><br>Images:<br>${successMessages}<p style='color:red;'>${failedMessages}</p></p>`;
          const confirmDialog = this.sweetAlertService.openAttachErrorDialog("error", htmlMessage);
          confirmDialog.subscribe((result) => {
            if (result === ACTIONS.PROCEED) {
              this.resetImages([]);
              this.router.navigate(["/workorder/summary"], { state: { workorderNo: workOrderResponse.OrderId } });
            } else {
              this.fileArray = files.filter((ele: any) =>
                this.failedFiles.some((f: any) => f.FileName === ele.FileName)
              );
              this.postAttachments(this.fileArray, workOrderResponse);
            }
          });
        }
      },
    });
  }

  resetImages(newFiles: any[]) {
    this.utils.filesSubject.next(newFiles);
  }

  ngOnDestroy() {
    this.tabSubscription.unsubscribe();
    if (this.fileSubscription) {
      this.fileSubscription.unsubscribe();
    }
  }

}
