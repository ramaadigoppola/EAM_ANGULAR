import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ACTIONS, General, Intervals, Maintactytype, OrderNotifyCode, OrderPriority } from '../../../../shared/enums/common.enums';
import { FormControlTypeEnum } from '../../../../shared/components/ns-form-control/form-control-type.enum';
import { ButtonStyleEnum } from '../../../../shared/components/ns-button/ns-button.interface';
import { Router } from '@angular/router';
import { ManagerService } from '../../../../services/manager.service';
import { CommonUtilitiesService } from '../../../../shared/services/common-utilities.service';
import { ToasterService } from '../../../../shared/services/toaster.service';
import { SweetAlertService } from '../../../../shared/services/sweet-alert.service';
import { forkJoin, Subscription } from 'rxjs';
import { Equipment } from '../../../../shared/models/equipment.interface';
import { ReportedBySet } from '../../../../shared/models/reportedBy.interface';
import { UserStatusCodeSet } from '../../../../shared/models/userStatusCode.interface';
import { WOOperation, WorkOrder, documentObj } from '../../../../shared/models/workorder.interface';
import moment from 'moment';

@Component({
  selector: 'app-create-work-order',
  templateUrl: './inspection-create-work-order.component.html',
  styleUrl: './inspection-create-work-order.component.scss'
})
export class InspectionCreateWorkOrderComponent implements OnInit {
  workOrder: WorkOrder = new WorkOrder();
  documentObj: documentObj = new documentObj();
  RoundOfInspection = [
    {
      "key": "R1",
      "RndOfInsp": "Round 1"
    },
    {
      "key": "R2",
      "RndOfInsp": "Round 2"
    },
    {
      "key": "TO",
      "RndOfInsp": "Turnover"
    }
  ];
  workOrderTypeList = [
    {
      "key": "027",
      "text": "Audit/Inspection"
    }
  ]
  workOrderForm!: FormGroup;
  workorderSummaryData: any;
  equipmentList!: Equipment[];
  woorderStatusCodes!: UserStatusCodeSet[];
  reportedBy!: ReportedBySet[];
  woCenter = 'MECHANIC';
  ActivityType!: string;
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
  loginUser = '';
  uploadFlag = '';
  isReadOnly: boolean = true;
  attachmentCount: number = 0;
  failedFiles: any = [];
  fileArray: any = [];
  images: File[] | undefined;
  private fileSubscription!: Subscription;


  constructor(public fb: FormBuilder, public router: Router,
    public readonly managerService: ManagerService,
    public readonly utils: CommonUtilitiesService,
    public readonly cdr: ChangeDetectorRef,
    public toasterService: ToasterService,
    public sweetAlertService: SweetAlertService) {

    const state = this.router.getCurrentNavigation()?.extras.state;
    this.type = state?.['type'] ?? General.Create;
    this.woType = state?.['woType'] ?? '027';
    this.defaultType =
      this.woType === '027'
        ? 'Audit/Inspection'
        : (this.workOrderTypeList.find((type) => type.key === this.woType) || this.workOrderTypeList[1]);
    this.workorderSummaryData = state?.['workorderSummary'];

  }

  ngOnInit(): void {
    this.getMasterDataPlantData();
    this.fileSubscription = this.utils.filesSubject.subscribe((result) => {
      this.images = result;
    })
  }

  setSummaryData() {
    const WOSummary = new WorkOrder();
    const equipmentSummary = (this.workorderSummaryData.SuperiorEquipNum !== "" ? this.equipmentList?.find(eq => eq.EQUNR === this.workorderSummaryData.SuperiorEquipNum) : this.equipmentList?.find(eq => eq.EQUNR === this.workorderSummaryData.Equipment));
    //this.onEquipmentChange(equipmentSummary);
    this.workOrderForm.get('previousData')?.setValue(this.workorderSummaryData.LongText);
    const subStatusKeys = new Set(JSON.parse(JSON.stringify((this.workorderSummaryData.WOStatus.replaceAll(" ", "")).split(",")))) || '';
    const woStatusData = this.woorderStatusCodes
      .filter((option: UserStatusCodeSet) => subStatusKeys.has(option.Status))
      .map((option: UserStatusCodeSet) => option);
    this.workOrderForm.patchValue({
      workOrderType: this.defaultType,
      equipment: equipmentSummary,
      roundOfInspection: this.RoundOfInspection?.find(rep => rep.key === this.workorderSummaryData.RndOfInsp) || '',
      shortDescription: this.workorderSummaryData.ShortText,
      wostatus: woStatusData,
      dateIssueDetected: this.utils.convertDateToCalenderFormate(this.workorderSummaryData.NotifDateTime),
      workCenter: this.workorderSummaryData.WorkCenter,
      reportedBy: this.reportedBy?.find(rep => rep.RacifId === this.workorderSummaryData.ReportedBy) || '',
      basicSatrtDate: this.workorderSummaryData.StartDate ? new Date(this.workorderSummaryData.StartDate.substring(0, 4), this.workorderSummaryData.StartDate.substring(4, 6), this.workorderSummaryData.StartDate.substring(6, 8)) : '',
      basicEndDate: this.workorderSummaryData.FinishDate ? new Date(this.workorderSummaryData.FinishDate.substring(0, 4), this.workorderSummaryData.FinishDate.substring(4, 6), this.workorderSummaryData.FinishDate.substring(6, 8)) : '',
      workOrderCenter: [this.woCenter],
      additionalDetails: '',
      totalScore: this.workorderSummaryData.TotScore
    })
    if (this.defaultType) {
      this.setActivityTypeForWorkOrderType(this.woType);
    }
  }

  initializeForm() {
    const today = new Date();
    const nextDate = new Date();
    nextDate.setDate(today.getDate() + 1);
    // Set default priority based on initial work order type
    this.workOrderForm = this.fb.group({
      workOrderType: [this.defaultType, Validators.required],
      equipment: ['', Validators.required],
      roundOfInspection: ['', Validators.required],
      shortDescription: ['', Validators.required],
      wostatus: [''],
      dateIssueDetected: [new Date(), Validators.required],
      workCenter: [this.woCenter],
      reportedBy: [''],
      basicSatrtDate: [today],
      basicEndDate: [nextDate],
      workOrderCenter: [this.woCenter],
      additionalDetails: [''],
      previousData: [''],
      totalScore: ['']
    });
    if (this.defaultType) {
      this.setActivityTypeForWorkOrderType(this.woType);
    }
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
      this.managerService.getReportedBySet(this.plantInfo?.Plant1),
      this.managerService.getWOStatusCodeSet(),
    ]).subscribe(
      ([
        equipmentRes,
        reportedByRes,
        woorderStatusRes,
      ]) => {
        this.equipmentList = equipmentRes;
        this.reportedBy = reportedByRes?.results || [];
        this.woorderStatusCodes = woorderStatusRes?.results || [];
        if (this.type !== General.Create && this.workorderSummaryData) {
          this.setSummaryData();
        }
      }
    );
  }

  // Helper method to set ActivityType
  setActivityTypeForWorkOrderType(woType: string) {
    switch (woType) {
      case '027':
        this.ActivityType = Maintactytype.InspectorCode;
        this.OrderType = OrderNotifyCode.InspectorOrderType;
        break;
      default:
        this.ActivityType = '';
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
      payloadValue.Coding = '';
      payloadValue.CodeGroup = '';
      payloadValue.Maintplant = this.plantInfo.Plant1;
      payloadValue.Equipment = (this.workorderSummaryData ? this.workorderSummaryData?.Equipment : formValue.equipment?.EQUNR) || '';
      payloadValue.LocWkCtr = formValue.workOrderCenter || this.woCenter;
      payloadValue.LongText = ''; // Initialize as empty
      payloadValue.NewLongText = formValue.additionalDetails || '';
      payloadValue.NotifDateTime = this.utils.convertDate(formValue.dateIssueDetected) || '';
      payloadValue.Priority = '3';
      payloadValue.RemStatus = '';
      payloadValue.Reportedby = formValue.reportedBy?.RacifId || '';
      payloadValue.RndOfInsp = formValue.roundOfInspection?.key;
      payloadValue.ShortText = formValue.shortDescription || formValue.interval.value || '';
      payloadValue.StartDate = formValue.basicSatrtDate ? moment(formValue.basicSatrtDate).format('YYYY-MM-DD') : '';
      payloadValue.FinishDate = formValue.basicEndDate ? moment(formValue.basicEndDate).format('YYYY-MM-DD') : '';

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
      console.log('Error initializing Work Order payload', error);
    }
  }

  submit() {
    if (this.isSubmitting) return;
    this.isSubmitting = true;

    this.initializeWO();
    if (this.workOrderForm.valid) {
      this.managerService.createWorkOrder(this.workOrder).subscribe((response) => {
        this.isSubmitting = false;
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
      this.isSubmitting = false;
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

    // Initialize failedFiles and attachmentCount if not already set
    this.failedFiles = this.failedFiles || [];
    this.attachmentCount = this.attachmentCount || 0;

    const filedata: any[] = [];
    let filesProcessed = 0;

    // Read each file and process it
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (readerEvt: any) => {
        const base64 = btoa(readerEvt.currentTarget.result);

        // Prepare the file data to be uploaded
        filedata.push({
          FileName: (this.loginUser === "I" ? "I_" : "M_") + file.name,
          FileCont: base64,
          MimeType: file.type,
        });

        // Track when all files are processed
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

    // API call to upload attachments
    this.managerService.uploadAttachments(this.documentObj).subscribe({
      next: (data) => {
        this.attachmentCount++;
        const files = data.d.DoctoFileMulti.results;
        let successMessages = "", failedMessages = "";

        // Process each file response
        files.forEach((ele: any) => {
          let sFileName = ele.FileName.replace(/^(I_|M_)/, ""); // Remove "I_" or "M_"
          let nameParts = sFileName.split(".");
          if (nameParts.length > 1 && nameParts[nameParts.length - 2].slice(-14).match(/^[0-9]+$/)) {
            nameParts[nameParts.length - 2] = nameParts[nameParts.length - 2].slice(0, -14); // Clean up timestamp
          }
          sFileName = nameParts.join(".");

          // Collect success and failure messages
          if (ele.MsgType === "S") {
            successMessages += `${sFileName} ${ele.Message}\n`;
          } else if (ele.MsgType === "E") {
            failedMessages += `${sFileName} - failed to upload with error: ${ele.Message}<br>`;
            this.failedFiles.push(ele);
          }
        });

        // Handle the success or failure scenario based on the files uploaded
        if (this.failedFiles.length === 0) {
          const message = `Work Order ${workOrderResponse.OrderId} has been successfully Created!\n${successMessages}`;
          this.sweetAlertService.openSuccessDialog("Success", message);
          setTimeout(() => {
            this.resetImages([]);
            this.router.navigate(["/workorder/summary"], { state: { workorderNo: workOrderResponse.OrderId } });
          }, 3000);
        } else if (this.failedFiles.length > 0 && this.attachmentCount < 3) {
          // Retry failed files up to 3 times
          this.fileArray = files.filter((ele: any) =>
            this.failedFiles.some((f: any) => f.FileName === ele.FileName)
          );
          this.postAttachments(this.fileArray, workOrderResponse); // Retry upload
        } else {
          // Show the failure message with details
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
              this.postAttachments(this.fileArray, workOrderResponse); // Retry upload
            }
          });
        }
      },
    });
  }


  resetImages(newFiles: any[]) {
    this.utils.filesSubject.next(newFiles);
  }

  ngOnDestroy(): void {
    if (this.fileSubscription) {
      this.fileSubscription.unsubscribe();
    }
  }

}
