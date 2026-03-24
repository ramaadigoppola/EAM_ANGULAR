//Crated By: JEOGU (SWATIKIRAN)
//Story:  https://nscorp.atlassian.net/browse/EFEINT2-1410 (11/11/2024)

import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { FormControlTypeEnum } from '../../../../shared/components/ns-form-control/form-control-type.enum';
import { CommonUtilitiesService } from '../../../../shared/services/common-utilities.service';
import { ManagerService } from '../../../../services/manager.service';
import { Equipment } from '../../../../shared/models/equipment.interface';
import { CategoryCodeSet } from '../../../../shared/models/categoryCodeSet.interface';
import { RequestTypeSet } from '../../../../shared/models/requestType.interface';
import { IssueCodeSet } from '../../../../shared/models/issueCode.interface';
import { CauseCodeSet } from '../../../../shared/models/causeCode.interface';
import { ActivitycodeSet } from '../../../../shared/models/activityCode.interface';
import { ReportedBySet } from '../../../../shared/models/reportedBy.interface';
import { SubEquipmentAPI } from '../../../../shared/models/subEquipment.interface';
import { PartCodeSet } from '../../../../shared/models/partCode.interface';
import { Notification, NotifItem } from '../../../../shared/models/notification.interface';
import { ACTIONS, General, Maintactytype, OrderPriority, OrderTypes } from '../../../../shared/enums/common.enums';
import { ButtonStyleEnum } from '../../../../shared/components/ns-button/ns-button.interface';
import { forkJoin } from 'rxjs';
import { ToasterService } from '../../../../shared/services/toaster.service';
import { SweetAlertService } from '../../../../shared/services/sweet-alert.service';

@Component({
  selector: 'app-notification-create',
  templateUrl: './notification-create.component.html',
  styleUrls: ['./notification-create.component.scss'],
})
export class NotificationCreateComponent implements OnInit, OnDestroy {
  [x: string]: any;
  notificationForm!: FormGroup;
  type = General.Create;
  CONTROL_TYPE = FormControlTypeEnum;
  buttonStyle = ButtonStyleEnum;
  plantInfo: any;
  notificationTypeList = [
    { key: '022', name: 'Corrective' },
    { key: '021', name: 'Breakdown' },
    { key: '020', name: 'Damage' }
  ]

  minEquipWentDownDate!: Date;
  minEstReturnToServiceDate!: Date;
  notification: Notification = new Notification();
  notificationSummaryData: any;
  equipmentList!: Equipment[];
  subEquipmentList!: SubEquipmentAPI[];
  categoryList!: CategoryCodeSet[];
  requestType!: RequestTypeSet[];
  categoryPartList!: PartCodeSet[];
  reportedBy!: ReportedBySet[];
  issueCodes!: IssueCodeSet[];
  causeCodes!: CauseCodeSet[];
  activityCodes!: ActivitycodeSet[];
  notificationName!: string;
  isSubmitting = false;
  woType = 'corrective';
  defaultType = this.notificationTypeList[0];
  isSubEquipment: boolean = true;

  constructor(private fb: FormBuilder, private router: Router,
    private readonly managerService: ManagerService,
    private readonly utils: CommonUtilitiesService,
    private readonly cdr: ChangeDetectorRef,
    private toasterService: ToasterService,
    private sweetAlertService: SweetAlertService) {

    const state = this.router.getCurrentNavigation()?.extras.state;
    this.type = state?.['type'] ?? General.Create;
    this.woType = state?.['woType'];
    // this.defaultType = this.notificationTypeList.find(type => type.name === this.woType) || this.notificationTypeList[0];
    this.defaultType =
      this.woType === ''
        ? this.notificationTypeList[0]
        : this.notificationTypeList.find((type) => type.key === this.woType) || this.notificationTypeList[0];
    this.notificationSummaryData = state?.['notificationSummary'];
  }

  ngOnInit(): void {
    // notification form
    this.notificationForm = this.fb.group({
      notificationType: [this.defaultType, Validators.required],
      equipment: ['', Validators.required],
      subEquipment: [''],
      shortDescription: ['', Validators.required],
      category: [''],
      categoryPart: [{ value: '', disabled: true }],
      dateIssueDetected: [new Date()],
      equipWentDown: ['', Validators.required],
      estReturnToService: ['', Validators.required],
      requestType: [''],
      reportedBy: [''],
      issue: [''],
      cause: [{ value: '', disabled: true }],
      activity: [{ value: '', disabled: true }],
      additionalDetails: [''],
      previousData: [''],
    });
    this.minEquipWentDownDate = new Date(); // Initialize to today
    this.minEstReturnToServiceDate = new Date(); // Initialize to today
    this.getNotificationData();
    //this.updateEquipWentDownMin();
    //this.updateEstReturnToServiceMin();

    if (this.defaultType) {
      this.getNotificationType(this.defaultType);
    }

    // Add valueChanges watcher for the category field
    this.notificationForm.get('category')?.valueChanges.subscribe((selectedCategory) => {
      if (selectedCategory) {
        // Trigger onCategoryChange logic
        this.onCategoryChange(selectedCategory);
      } else {
        // Handle cases where category is cleared
        this.notificationForm.get('categoryPart')?.disable();
        this.notificationForm.get('categoryPart')?.setValue(null);
        this.categoryPartList = [];
      }
    });
    this.isSubEquipment = this.type === General.Create;
  }

  setSummaryData() {
    this.notification = new Notification();
    const data = this.notificationSummaryData;
    const summaryNotificationName = this.notificationTypeList?.find(type => type.key === data?.Maintactytype);
    this.notificationName = summaryNotificationName?.name || '';
    const categorySummary = this.categoryList?.find(cat => cat.Codegruppe === data?.NotifHdr_to_NotifItem?.results[0]?.DlCodegrp);
    const equipmentSummary = data.SuperiorEquipNum && data.SuperiorEquipNum !== '' ? this.equipmentList?.find(eq => eq.EQUNR === data?.SuperiorEquipNum) :
    this.equipmentList?.find(eq => eq.EQUNR === data?.Equip_Number);
    this.onCategoryChange(categorySummary);
    this.onEquipmentChange(equipmentSummary);
    this.notificationForm.get('previousData')?.setValue(data?.NotifAdditional_Details);
    
    // Patch form data with the notification summary data
    this.notificationForm.patchValue({
      notificationType: this.notificationTypeList?.find(type => type.name === data?.NotifTypeDesc) || '',
      shortDescription: data?.Description || '',
      dateIssueDetected: this.utils.convertDateToCalenderFormate(data?.NotifDateTime) || this.minEquipWentDownDate,
      equipWentDown: this.utils.convertDateToCalenderFormate(data?.CraneWentDownDateTime) || this.minEquipWentDownDate,
      estReturnToService: this.utils.convertDateToCalenderFormate(data?.EstReturnServiceDateTime),
      equipment: equipmentSummary || '',
      category: categorySummary || '',
      categoryPart: this.categoryPartList?.find(part => part.Code === data?.NotifHdr_to_NotifItem?.results[0]?.DlCode) || '',
      requestType: this.requestType?.find(req => req.Codegruppe === data?.Code_group) || '',
      reportedBy: this.reportedBy?.find(rep => rep.RacifId === data?.ReportedBy) || '',
      issue: this.issueCodes?.find(issue => issue.Code === data?.NotifHdr_to_NotifItem?.results[0]?.DCode) || '',
      cause: this.causeCodes?.find(cause => cause.Code === data?.NotifHdr_to_NotifItem?.results[0]?.CauseCode) || '',
      activity: this.activityCodes?.find(activity => activity.Code === data?.NotifHdr_to_NotifItem?.results[0]?.ActCode) || ''
    });

    // Set the notification fields
    this.notification.OrderId = data?.Notif_Number || '';
    this.notification.Maintactytype = data?.Maintactytype || '';
    this.notification.Priority = data?.Priority || '';
    this.minEquipWentDownDate = this.utils.convertDateToCalenderFormate(data?.NotifDateTime) || this.minEquipWentDownDate;
    this.minEstReturnToServiceDate = this.utils.convertDateToCalenderFormate(data?.EstReturnServiceDateTime) || this.minEquipWentDownDate;
  }

  // Update minEquipWentDownDate based on dateIssueDetected
  // updateEquipWentDownMin() {
  //   const dateIssueDetected = this.notificationForm.get('dateIssueDetected')?.value;
  //   this.minEquipWentDownDate = new Date(dateIssueDetected); // Set min date to dateIssueDetected
  // }

  // Update minEstReturnToServiceDate based on equipWentDown
  // updateEstReturnToServiceMin() {
  //   const equipWentDown = this.notificationForm.get('equipWentDown')?.value;
  //   this.minEstReturnToServiceDate = new Date(equipWentDown); // Set min date to equipWentDown
  // }

  getNotificationData() {
    this.utils.plantSubject$.subscribe(result => {
      if (result && result.plantInfo) {
        this.plantInfo = result.plantInfo;
      }
    });
    forkJoin([
      this.managerService.getEquipment(this.plantInfo?.Plant1),
      this.managerService.getCategories(),
      this.managerService.getRequestType(),
      this.managerService.getIssueCodeSet(),
      this.managerService.getCauseCodeSet(),
      this.managerService.getActivitycodeSet(),
      this.managerService.getReportedBySet(this.plantInfo?.Plant1)
    ]).subscribe(([equipmentRes, categoriesRes, requestTypeRes, issueCodesRes, causeCodesRes, activityCodesRes, reportedByRes]) => {
      this.equipmentList = equipmentRes;
      this.categoryList = categoriesRes?.results || [];
      this.requestType = requestTypeRes?.results || [];
      this.issueCodes = issueCodesRes?.results || [];
      this.causeCodes = causeCodesRes?.results || [];
      this.activityCodes = activityCodesRes?.results || [];
      this.reportedBy = reportedByRes?.results || [];

      // Now call setSummaryData() after all the data is loaded
      if (this.type !== General.Create) {
        this.setSummaryData();
      }
    });

    // Handle valueChanges subscriptions here
    this.notificationForm.get('issue')?.valueChanges.subscribe((selectedIssue: string) => {
      if (selectedIssue) {
        this.notificationForm.get('cause')?.enable();
        this.notificationForm.get('activity')?.enable();
      } else {
        this.notificationForm.get('cause')?.disable();
        this.notificationForm.get('activity')?.disable();
      }
    });

    if (this.type === General.Create) {
      this.notification.Maintactytype = Maintactytype.CorrectiveCode;
      this.notification.Priority = OrderPriority.THREE;
    }
  }

  onEquipmentChange(selectedEquipment: any) {
    if (!selectedEquipment) {
      this.isSubEquipment= false;
      this.subEquipmentList = [];
      this.cdr.detectChanges(); 
      return;
    }
    if (selectedEquipment?.EQUNR) {
      this.managerService.getSubEquipment(selectedEquipment.EQUNR).subscribe(
        (response: any) => {
          this.subEquipmentList = response || [];
          if (this.subEquipmentList.length > 1) {
            if (this.notificationSummaryData?.Equip_Number) this.notificationForm.get('subEquipment')?.setValue(this.subEquipmentList?.find(eq => eq.EQUNR === this.notificationSummaryData.Equip_Number));
            this.isSubEquipment= false;
          } else {
            this.isSubEquipment= true;
            this.notificationForm.get('subEquipment')?.setValue(null); 
          }
          this.notification.Equipment = selectedEquipment?.EQKTX;
          this.cdr.detectChanges();
        },
        (error) => {
          this.isSubEquipment= false;
          this.subEquipmentList = []; 
          this.cdr.detectChanges(); 
        }
      );
    }
  }

  onCategoryChange(categoryEquipment: any) {

    // Always reset the categoryPart field first
    this.notificationForm.get('categoryPart')?.disable();
    this.notificationForm.get('categoryPart')?.setValue(null);
    this.categoryPartList = [];

    if (!categoryEquipment) {
      this.notificationForm.get('categoryPart')?.disable();
      this.categoryPartList = []; 
      this.cdr.detectChanges(); 
      return; 
    }

    if (categoryEquipment) {
      this.managerService.getpartCodeSet(categoryEquipment.Codegruppe).subscribe
        ((response: any) => {
          this.categoryPartList = response.results || [];
          if (this.categoryPartList.length > 1) {
            this.notificationForm.get('categoryPart')?.enable();
            if (this.notificationSummaryData?.NotifHdr_to_NotifItem?.results[0]?.DlCode) {
              this.notificationForm.get('categoryPart')?.setValue(this.categoryPartList?.find(part => part.Code === this.notificationSummaryData?.NotifHdr_to_NotifItem?.results[0]?.DlCode) || null)
            }
          } else {
            this.notificationForm.get('categoryPart')?.disable();
            this.notificationForm.get('categoryPart')?.setValue(null); // Clear value when no parts
          }
          this.cdr.detectChanges(); // Trigger change detection
        })
    } else {
      this.categoryPartList = []; // Clear sub equipment list
      this.notificationForm.get('categoryPart')?.disable();
      this.notificationForm.get('categoryPart')?.setValue(null);
      this.cdr.detectChanges(); // Trigger change detection
    }
  }

  getNotificationType(woTypekey: { key: string, name: string; }) {
    this.notificationName = woTypekey.name;
    const key = woTypekey.key;
    switch (key) {
      case '020': {
        this.notification.Maintactytype = Maintactytype.DamageCode;
        this.notification.Priority = OrderPriority.ONE;
        break;
      }
      case '021': {
        this.notification.Maintactytype = Maintactytype.BreakdownCode;
        this.notification.Priority = OrderPriority.ONE;
        break;
      }
      case '022': {
        this.notification.Maintactytype = Maintactytype.CorrectiveCode;
        this.notification.Priority = OrderPriority.THREE;
        break;
      }
      default: {
        this.notification.Maintactytype = Maintactytype.CorrectiveCode;
        this.notification.Priority = OrderPriority.THREE;
        break;
      }
    }
  }

  initializeNotification(): void {
    const formValue = this.notificationForm.value;
    const notification = new Notification();
    notification.Equipment = formValue.subEquipment?.EQUNR ?? formValue.equipment?.EQUNR;
    notification.MalfunendDateTime = this.utils.convertDate(formValue.estReturnToService)!;
    notification.StrmlfnDateTime = this.utils.convertDate(formValue.equipWentDown)!;
    notification.NotifDateTime = this.utils.convertDate(formValue.dateIssueDetected)!;
    notification.ShortText = formValue.shortDescription;
    notification.Reportedby = formValue.reportedBy;
    notification.Maintplant = this.plantInfo.Plant1;
    notification.Maintactytype = this.notification.Maintactytype;
    notification.Priority = this.notification.Priority;

    notification.CodeGroup = formValue.requestType?.Codegruppe;
    notification.Coding = formValue.requestType?.Code;

    notification.NoLongText = `\n${formValue.additionalDetails}\n`;

    if (!notification.NotifHeader_to_NotifItem) {
      notification.NotifHeader_to_NotifItem = [];
    }

    if (!notification.NotifHeader_to_NotifItem[0]) {
      notification.NotifHeader_to_NotifItem[0] = new NotifItem();
    }

    // category
    notification.NotifHeader_to_NotifItem[0].DlCodegrp = formValue.category?.Codegruppe || '';
    // part
    notification.NotifHeader_to_NotifItem[0].Dlcode = formValue.categoryPart?.Code || '';
    // issue
    notification.NotifHeader_to_NotifItem[0].DCodegrp = formValue.issue?.Codegruppe || '';
    notification.NotifHeader_to_NotifItem[0].Dcode = formValue.issue?.Code || '';
    // cause
    notification.NotifHeader_to_NotifItem[0].CauseCodegrp = formValue.cause?.Codegruppe || '';
    notification.NotifHeader_to_NotifItem[0].CauseCode = formValue.cause?.Code || '';
    // activity
    notification.NotifHeader_to_NotifItem[0].ActCodegrp = formValue.activity?.Codegruppe || '';
    notification.NotifHeader_to_NotifItem[0].ActCode = formValue.activity?.Code || '';
    notification.NotifNo = this.notificationSummaryData?.Notif_Number || '';

    this.notification = notification;

  }

  submit() {
    if (this.isSubmitting) return;
    this.isSubmitting = true;

    this.initializeNotification();
    if (this.notificationForm.valid) {
      this.managerService.createNotification(this.notification).subscribe((response) => {
        const notificationType = this.type === General.Create ? 'Create' : 'Update';
        const message = `${this.notificationName} Notification ${response.d.NotifNo} has been successfully ${notificationType}d!`;
        this.toasterService.showSuccess(message);
        this.router.navigate(['/notification/summary'], { state: { notifyNo: response.d.NotifNo } });
        this.isSubmitting = false;
      });
    } else {
      this.notificationForm.markAllAsTouched();
      this.isSubmitting = false;
    }
  }

  createNotification() {
    const notificationType = this.type === General.Create ? 'Create' : 'Update';
    const message = `${notificationType} ${this.notificationName} Notification?`;
    const confirmDialog = this.sweetAlertService.openConfirmationDialog('Confirmation', message);
    confirmDialog.subscribe(result => {
      if (result === ACTIONS.OK) {
        this.submit();
      }
    })
  }

  notificationCancel() {
    const message = `The changes will be reset once navigated, Continue?`;
    const warningDialog = this.sweetAlertService.openConfirmationDialog('Warning', message);
    warningDialog.subscribe(result => {
      if (result === ACTIONS.OK) {
        this.router.navigate(['/notification/summary'], { state: { notifyNo: this.notificationSummaryData?.Notif_Number } });
      }
    })
  }


  ngOnDestroy(): void {

  }


}
