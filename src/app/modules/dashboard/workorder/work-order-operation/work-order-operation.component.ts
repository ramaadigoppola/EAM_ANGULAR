import { Component, Inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormControl, UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { FormControlTypeEnum } from '../../../../shared/components/ns-form-control/form-control-type.enum';
import { ButtonStyleEnum } from '../../../../shared/components/ns-button/ns-button.interface';
import { ACTIONS, General, UserRole, OperationsPriority } from '../../../../shared/enums/common.enums';
import { ToasterService } from '../../../../shared/services/toaster.service';
import { SweetAlertService } from '../../../../shared/services/sweet-alert.service';
import { WorkOrderService } from '../../../../services/work-order.service';
import { CommonUtilitiesService } from '../../../../shared/services/common-utilities.service';
import { documentObj } from '../../../../shared/models/workorder.interface';
import { ManagerService } from '../../../../services/manager.service';
import { stringToKeyValue } from '@angular/flex-layout/extended/style/style-transforms';
import { BehaviorSubject, of, Subscription } from 'rxjs';
interface Image {
  DocKey: string;
  FileName: string;
  UserName: string;
}
interface Part {
  partName: string;
  partQuantity: string;
  newPart: boolean;
}
@Component({
  selector: 'app-work-order-operation',
  templateUrl: './work-order-operation.component.html',
  styleUrl: './work-order-operation.component.scss'
})

export class WorkOrderOperationComponent implements OnInit {
  documentObj: documentObj = new documentObj();
  operationsForm!: UntypedFormGroup;
  CONTROL_TYPE = FormControlTypeEnum;
  buttonStyle = ButtonStyleEnum;
  partsList: Part[] = [];
  action!: ACTIONS;
  actions = ACTIONS;
  workPlanData: any;
  loginUser = '';
  uploadFlag = '';
  plantInfo: any;
  OperationsPriority = OperationsPriority;
  images: File[] | undefined;
  public filesSubject = new BehaviorSubject<any[]>([]);
  attachmentCount: number = 0;
  failedFiles: any = [];
  fileArray: any = [];
  private fileSubscription!: Subscription;

  constructor(public dialog: MatDialogRef<WorkOrderOperationComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    public fb: UntypedFormBuilder,
    private toasterService: ToasterService,
    private sweetAlertService: SweetAlertService,
    private workOrderService: WorkOrderService,
    private readonly utils: CommonUtilitiesService,
    private readonly managerService: ManagerService,
    private cdr: ChangeDetectorRef) {
    this.action = data.action;
  }

  ngOnInit(): void {
    this.utils.plantSubject$.subscribe((result) => {
      if (result?.plantInfo) {
        this.plantInfo = result.plantInfo;
        this.loginUser = result.plantInfo?.IMflag;
        this.uploadFlag = result.plantInfo?.ImgFlg;
      }
    });
    this.workPlanData = this.data?.rowData;
    this.initializeForm();
    if (this.action === ACTIONS.UPDATE && this.data?.rowData.RepType !== '027') {
      this.stateMaintainFormData();
    }
    this.fileSubscription = this.utils.filesSubject.subscribe((result) => {
      this.images = [];
      this.images = result;
    })
  }

  ngAfterViewInit(): void {
    if (this.action === ACTIONS.UPDATE) {
      this.operationsForm.get('ActualHours')?.setValue('0');
    }
  }

  removeChip(index: number): void {
    this.partsList.splice(index, 1);
  }

  initializeForm() {
    if (this.loginUser !== 'I') {
      const onPriorityDesc = this.priorityValue(this.data?.rowData?.Priority);
      this.operationsForm = this.fb.group({
        Orderid: [this.data?.OrderId],
        Activity: [this.data?.rowData?.OperationId ?? ''],
        ControlKey: ['PM01'],
        Description: [this.data?.rowData?.Details ?? '', Validators.required],
        Workers: ['1', [Validators.required, Validators.min(1)]],
        ActualHours: [{ value: '0', disabled: this.action === ACTIONS.CREATE }],
        PlannedHours: ['1', [Validators.required, Validators.min(1)]],
        CompleteOperation: [''],
        Priority: [''],
        NewLongText: [''],
        MDwntime: [''],
        NewPartsText: [''], //Chips
        //Not included in payload
        PriorityDesc: [onPriorityDesc],
        totalManHours: [{ value: '0', disabled: true }],
        previousDetails: [{ value: this.data?.rowData?.LongDetails ?? '', disabled: true }],
        partsConsumed: [''],
        partsQty: [''],
        partDetails: [{ value: '', disabled: true }]
      })
    } else {
      const oFormatPriority = (this.data?.rowData?.Priority === '999') ? '0' : this.data?.rowData?.Priority;
      const oPriority = this.OperationsPriority?.find(req => req.PriorityKey === oFormatPriority) || null;
      this.operationsForm = this.fb.group({
        Orderid: [this.data?.OrderId],
        Activity: [this.data?.rowData?.OperationId ?? ''],
        ControlKey: ['PM01'],
        Description: [this.data?.rowData?.Details ?? '', Validators.required],
        Priority: [oPriority, Validators.required],
        PriorityDesc: [''],
        NumOfDays: [''],
        NewLongText: [''],
        previousDetails: [{ value: this.data?.rowData?.LongDetails ?? '', disabled: true }],
      })
      this.onPriorityChange(oPriority);

    }
    if (this.data?.rowData.PartDetails) {
      const parts = this.data?.rowData.PartDetails.split(';');
      for (let i = 0; i < parts.length; i += 2) {
        const [partName, partQuantity] = parts.slice(i, i + 2);
        const newPart = false;
        this.partsList.push({ partName, partQuantity, newPart });
      }
    }
  }

  priorityValue(oVal: string) {
    if (parseInt(oVal) === 1) {
      return "1 - 30 Days";
    } else if (parseInt(oVal) === 5) {
      return "5 - 5 Days";
    } else {
      return "0 - 0 Days";
    }
  }

  onPriorityChange(event: any) {
    let oText = '';
    if (event?.PriorityKey === '5') {
      oText = `5 Days`;
    } else if (event?.PriorityKey === '1') {
      oText = `30 Days`;
    } else {
      oText = `0 Days`
    }
    this.operationsForm.get('NumOfDays')?.setValue(oText);
    this.operationsForm.get('PriorityDesc')?.setValue(event?.PriorityText);

  }

  closeDialog(action?: any) {
    this.dialog.close(action);
  }


  addClick() {
    const partsConsumed = this.operationsForm.get('partsConsumed')?.value;
    const partsQty = this.operationsForm.get('partsQty')?.value;
    if (partsConsumed && partsQty) {
      this.partsList.push({
        partName: partsConsumed,
        partQuantity: partsQty,
        newPart: true,
      });
      this.operationsForm.get('partsConsumed')?.setValue('');
      this.operationsForm.get('partsQty')?.setValue('');
    }
  }

  createUpdateOperation() {
    if (this.operationsForm.invalid) return;
    const operationType = this.action === ACTIONS.CREATE ? 'Create' : 'Update';
    const message = `${operationType} Operation: ${this.operationsForm.get('Description')?.value}?`;
    const confirmDialog = this.sweetAlertService.openConfirmationDialog('Confirmation', message);
    confirmDialog.subscribe(result => {
      if (result === ACTIONS.OK) {
        this.postWorkOrderOperations('A');
      }
    })
  }

  postWorkOrderOperations(flag: string) {
    const payload = {
      ...this.operationsForm.getRawValue()
    }
    payload.CompleteOperation = (flag === "C" ? 'X' : '');
    if (this.loginUser === 'I') {
      payload.Priority = this.operationsForm?.value?.Priority?.PriorityKey;
      payload.Workers = "1";
      payload.ActualHours = "0";
      payload.PlannedHours = "1";
    }
    delete payload.totalManHours;
    delete payload.previousDetails;
    delete payload.partsConsumed;
    delete payload.partsQty;
    delete payload.partDetails;
    delete payload.NumOfDays;
    delete payload.PriorityDesc;

    payload.NewPartsText = this.partsList
      .reduce((accumulator: string[], item: Part) => {
        if (item.newPart) {
          accumulator.push(`${item.partName};${item.partQuantity}`);
        }
        return accumulator;
      }, [])
      .join(';');

    this.workOrderService.createUpdateWorkOrderOperations(payload).subscribe(result => {
      if (result) {
        let operationType: string = "";
        if (flag === 'C') {
          operationType = 'Completed';
        } else {
          operationType = this.action === ACTIONS.CREATE ? 'Created' : 'Updated';
        }
        if (this.images && this.images.length > 0) {
          this.attachmentCount = 1;
          this.postAttachments(this.images, operationType, result?.d?.DocKey,);
        }
        else {
          const message = `Operation: ${this.operationsForm.get('Description')?.value} was successfully ${operationType}`
          this.toasterService.showSuccess(message);
          this.closeDialog(ACTIONS.OK)
        }
      }
    })

  }

  postAttachments(files: any[], operationType: string, DocKey: string) {
    if (!files || files.length === 0) return;

    this.failedFiles = this.failedFiles || [];
    this.attachmentCount = this.attachmentCount || 0;

    const filedata: any[] = [];
    let filesProcessed = 0; // Counter to track completed file reads

    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (readerEvt: any) => {
        const base64 = btoa(readerEvt.currentTarget.result);
        const fileNamePrefix = this.loginUser === "I" ? "I_" : "M_";
        filedata.push({
          Activity: this.data?.OperationId,
          FileName: fileNamePrefix + file.name,
          FileCont: base64,
          MimeType: file.type,
          OrderId: this.data?.OrderId,
        });

        filesProcessed++;

        // Wait until all files have been processed before making the API call
        if (filesProcessed === files.length) {
          this.uploadAllAttachments(filedata, operationType, DocKey);
        }
      };
      reader.readAsBinaryString(file);
    });
  }

  uploadAllAttachments(filedata: any[], operationType: string, DocKey: string) {
    const oDocPayload = new documentObj();
    oDocPayload.DocKey = operationType === 'Created' ? DocKey : this.data?.rowData?.DocKey;
    oDocPayload.DoctoFileMulti = filedata;
    this.documentObj = oDocPayload;

    this.managerService.uploadAttachments(this.documentObj).subscribe({
      next: (data) => {
        this.attachmentCount++;
        const files = data?.d?.DoctoFileMulti?.results || [];
        let successMessages = "";
        let failedMessages = "";
        this.images = [];

        files.forEach((ele: any) => {
          let sFileName = ele.FileName?.replace(/^(I_|M_)/, "") || "";

          // Remove timestamp if present
          const nameParts = sFileName.split(".");
          if (nameParts.length > 1 && nameParts[nameParts.length - 2].slice(-14).match(/^\d+$/)) {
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

        // No errors in uploading images
        if (this.failedFiles.length === 0) {
          const message = `Operation: ${this.operationsForm.get('Description')?.value} was successfully ${operationType}
            <br><br>
            Images:<br>${successMessages ? successMessages : ""}`;
          this.sweetAlertService.openSuccessDialog("Success", message);
          setTimeout(() => {
            this.closeDialog(ACTIONS.OK);
            this.resetImages([]);
          }, 3000);
        }
        // Error in uploading images, retry up to 3 times
        else if (this.failedFiles.length > 0 && this.attachmentCount < 3) {
          this.fileArray = files.filter((ele: any) =>
            this.failedFiles.some((f: any) => f.FileName === ele.FileName)
          );
          this.postAttachments(this.fileArray, operationType, DocKey);
        }
        // Error even after 3 tries, ask user to retry
        else {
          const htmlMessage = `
            <p>Operation: ${this.operationsForm.get('Description')?.value} was successfully ${operationType}
            <br><br>
            Images:<br>${successMessages ? successMessages : ""}
            <p style="color:red;">${failedMessages}</p>
          `;
          const confirmDialog = this.sweetAlertService.openAttachErrorDialog("error", htmlMessage);
          confirmDialog.subscribe((result) => {
            if (result === ACTIONS.PROCEED) {
              this.closeDialog(ACTIONS.OK);
              this.resetImages([]);
            } else {
              this.fileArray = files.filter((ele: any) =>
                this.failedFiles.some((f: any) => f.FileName === ele.FileName)
              );
              this.postAttachments(this.fileArray, operationType, DocKey);
            }
          });
        }
      },
    });
  }

  twoDecimalPointFilter(event: KeyboardEvent) {
    const target = event.target as HTMLInputElement;
    let input = target.value + event.key;
    const reg = /^\d{0,2}(\.\d{0,2})?$/;
    if (!/[\d.]/.test(event.key)) {
      event.preventDefault();
    }
    if (event.key === '.' && target.value.includes('.')) {
      event.preventDefault();
    }
    if (!reg.test(input)) {
      event.preventDefault();
    }
  }

  stateMaintainFormData() {
    if (this.data?.rowData) {
      this.operationsForm.patchValue(this.data.rowData);

      if (this.data.rowData?.PartDetails) {
        const partDetailsString = this.transformString(this.data.rowData.PartDetails);
        this.operationsForm.get('partDetails')?.setValue(partDetailsString);
      }

      if (this.data.rowData.ActualHours) {
        this.operationsForm.get('totalManHours')?.patchValue(this.data.rowData.ActualHours);
      }

      //const priority = this.data.rowData?.Priority === '0' ? '999' : this.data.rowData?.Priority
      //this.operationsForm.get('Priority')?.setValue(priority);

      this.operationsForm.updateValueAndValidity();
      this.cdr.detectChanges();

    }
  }


  transformString(input: string): string {
    const parts = input.split(';');
    const result = [];
    for (let i = 0; i < parts.length; i += 2) {
      if (i + 1 < parts.length) {
        result.push(`${parts[i]} (${parts[i + 1]})`);
      }
    }
    return result.join(' ');
  }

  removeOperation() {

    const message = `Remove Operation: ${this.operationsForm.get('Description')?.value}?`;
    const confirmDialog = this.sweetAlertService.openConfirmationDialog('Confirmation', message);

    confirmDialog.subscribe(result => {
      if (result === ACTIONS.OK) {

        const payload = {
          orderId: this.data?.rowData.OrderId,
          activityId: this.data?.rowData.OperationId
        }

        this.workOrderService.deleteWorkOrderOperation(payload).subscribe(result => {
          const message = `Operation: ${this.operationsForm.get('Description')?.value} was successfully removed`
          this.toasterService.showSuccess(message);
          this.closeDialog(ACTIONS.OK)
        })

      }
    })

  }

  completeOperation() {
    if (this.operationsForm.invalid) return;
    const MDwntime = this.operationsForm.get('MDwntime')?.value;
    const ActualHours = this.operationsForm.get('ActualHours')?.value;
    const totalManHours = this.operationsForm.get('totalManHours')?.value;
    const operationType = 'Complete';

    //Attachments check
    const oFlag = this.workPlanData?.FileMulti?.results?.some((ele: any) => ele.FileName?.substr(0, 1) === "I");

    if (oFlag && this.loginUser !== "I" && (this.images && this.images.length === 0)) {
      this.toasterService.showError('Please upload the image(s) to complete the operation');
      return;
    }

    if (this.data.rowData?.OperationId === "0010") {
      if (MDwntime === undefined || MDwntime === "" || MDwntime === 0 || MDwntime === "0") {
        this.toasterService.showError('Machine Downtime value is required to complete the operation');
        return;
      }
    }

    const message = (this.data.rowData?.OperationId === "0010" && (ActualHours <= 0 && totalManHours <= 0)) ? `Complete this Operation with NO Actual Hours reported for ${this.operationsForm.get('Description')?.value}?` : `${operationType} Operation: ${this.operationsForm.get('Description')?.value}?`;

    const confirmDialog = this.sweetAlertService.openConfirmationDialog('Confirmation', message);

    confirmDialog.subscribe(result => {
      if (result === ACTIONS.OK) {
        this.postWorkOrderOperations('C');
      }
    })

  }

  createImageUrl(docKey: string, fileName: string) {
    return `/sap/opu/odata/sap/ZMPM_EFE_WORKORDER_SRV/FileMobSet(DocKey='${docKey}',FileName='${fileName}')/$value`;
  }

  createFileName(oName: string) {
    let fileName = oName;
    if (!!fileName) {
      if (oName.substr(0, 2) === "I_" || oName.substr(0, 2) === "M_") {
        fileName = oName.slice(2);
      }
      //remove the timestamp from the file
      let oSplit = fileName.split(".");
      if (oSplit[oSplit.length - 2].slice(-14).match(/^[0-9]+$/)) {
        oSplit[oSplit.length - 2] = oSplit[oSplit.length - 2].slice(0, -14);
      }
      fileName = oSplit.join(".");
      return fileName;
    } else {
      return "";
    }
  }

  showImage(details: { DocKey: string; FileName: string } | string) {
    const data = {
      DocKey: (details as Image).DocKey,
      FileName: (details as Image).FileName,
    };
    this.managerService.showImage(data).subscribe(imageBlob => {
      const imageUrl = URL.createObjectURL(imageBlob);
      window.open(imageUrl);
    });

  }

  imageDeleteVisible(oFileName: any, oRole: string, uploadFlag: string, status: string) {
    let uploadbol = (uploadFlag === General.Flag),
      oInspectorInd = UserRole.InspectorShort;
    if (status === General.Complete || !uploadbol) {
      return true;
    }
    if ((oRole === oInspectorInd && oFileName?.substr(0, 1) === oInspectorInd) || (oRole !== oInspectorInd && oFileName?.substr(0, 1) !== oInspectorInd)) {
      return false;
    }
    return true;
  }

  RemoveImage(image: any) {
    // Confirmation message
    const message = `Are you sure you want to delete '${image.FileName}'?`;
    const confirmDialog = this.sweetAlertService.openConfirmationDialog('Confirmation', message);

    confirmDialog.subscribe((result) => {
      if (result === ACTIONS.OK) {
        this.managerService.getCsrfToken().subscribe({
          next: (csrfToken) => {
            const payload = {
              body: image,
              headers: {
                csrfToken: csrfToken,
              },
            };

            this.managerService.removeImage(payload).subscribe({
              next: () => {
                // The Image with Filename: Screenshot 2025-01-24 at 120250124052109.00.15 pm.p successfully Deleted
                const successMessage = `The Image with Filename: ${image.FileName} successfully Deleted`;
                this.toasterService.showSuccess(successMessage);
                this.closeDialog(ACTIONS.OK);
              },
              error: (error) => {
                this.toasterService.showError('Failed to remove image. Please try again.');
              },
            });
          },
          error: (error) => {
            this.toasterService.showError('Failed to fetch security token. Please try again.');
          },
        });
      }
    });
  }


  resetImages(newFiles: any[]) {
    this.utils.filesSubject.next(newFiles);
  }

  deleteAttachment(attachment: any) {
    this.RemoveImage(attachment);
  }
  ngOnDestroy(): void {
    if (this.fileSubscription) {
      this.fileSubscription.unsubscribe();
      this.fileSubscription = null!;
    }
  }

}
