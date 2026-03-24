// Created By: JEOGU (SWATIKIRAN)
// Story:  https://nscorp.atlassian.net/browse/EFEINT2-1413 (11/11/2024)

import { Component, Input, SimpleChanges } from '@angular/core';
import { Router } from '@angular/router';
import { ManagerService } from '../../../../services/manager.service';
import { CommonUtilitiesService } from '../../../../shared/services/common-utilities.service';
import { Subscription } from 'rxjs';
import { ButtonStyleEnum } from '../../../../shared/components/ns-button/ns-button.interface';
import { format, parse } from 'date-fns';
import { ACTIONS, CompleteWO, DATE_FORMATS, UserRole } from '../../../../shared/enums/common.enums';
import { ToasterService } from '../../../../shared/services/toaster.service';
import { SweetAlertService } from '../../../../shared/services/sweet-alert.service';
import { WorkOrderService } from '../../../../services/work-order.service';
import { ViewNotificationComponent } from './view-original-notification/view-notification.component';
import { MatDialog } from '@angular/material/dialog';

@Component({
  selector: 'app-workorder-summary',
  templateUrl: './workorder-summary.component.html',
  styleUrl: './workorder-summary.component.scss',
})
export class WorkorderSummaryComponent {
  formData: any;
  additionalDetails: string[] = [];
  subscriptions!: Array<Subscription>;
  workorderNo = '';
  buttonStyle = ButtonStyleEnum;
  startDate: any;
  finishDate: any;
  displayPriority!: string;
  disableCompleteWorkOrder = true;
  plantsSubscription!: Subscription;
  loginUser: any;
  notificationData!: any;
  isWOComplete = false;
  @Input() activeTab!: number;

  constructor(private router: Router,
    private readonly managerService: ManagerService,
    public readonly commonUtils: CommonUtilitiesService,
    public readonly sweetAlertService: SweetAlertService,
    private workOrderService: WorkOrderService,
    public readonly toasterService: ToasterService,
    private readonly dialog: MatDialog,
  ) {
    const navigation = this.router.getCurrentNavigation();
    this.workorderNo = navigation?.extras?.state?.['workorderNo'];
    this.isWOComplete = navigation?.extras?.state?.['isWOComplete'];
    this.subscriptions = new Array<Subscription>();
    this.subscriptions.push(
      this.managerService.getWorkOrderSummary(this.workorderNo).subscribe((res) => {
        this.startDate = format(
          parse(res.StartDate, DATE_FORMATS.DATE_NUMBER, new Date()),
          DATE_FORMATS.DATE_WITH_HYPHEN
        );
        this.finishDate = format(
          parse(res.FinishDate, DATE_FORMATS.DATE_NUMBER, new Date()),
          DATE_FORMATS.DATE_WITH_HYPHEN
        );

        this.formData = res;
        this.additionalDetails = res?.LongText?.split('\n');
      })
    );
    this.plantsSubscription = this.commonUtils.plantSubject$.subscribe((result) => {
      if (result && result.plantInfo) {
        this.loginUser = result.plantInfo?.IMflag;
      }
    });
    this.workplanComplete();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['activeTab'] && this.activeTab === 0) {
      this.workplanComplete();
    }
  }

  ngOnInit(): void {
    this.workplanComplete();
  }

  workplanComplete() {
    this.workOrderService.getWorkOrderOperations(this.workorderNo).subscribe((workPlans) => {
      if (workPlans.d.results.length > 0) {
        this.disableCompleteWorkOrder =
          workPlans.d.results.filter(
            (workPlan: { Status: string; }) =>
              workPlan.Status === 'IN PROCESS' || workPlan.Status === 'OPEN',
          ).length > 0 && (this.loginUser === UserRole.MechanicShort || this.loginUser === UserRole.ManagerShort || this.loginUser === 'A');
      }
    })
    return this.disableCompleteWorkOrder;
  }

  getPriorityDisplay(priority: string) {
    const value = priority?.split("-")[1];
    const priorityClasses: Record<string, string> = {
      High: 'high-priority',
      Medium: 'medium-priority',
      'Very High': 'very-high-priority',
      Low: 'low-priority',
    };
    const displayMap: Record<string, string> = {
      High: 'H',
      Medium: 'M',
      Low: 'L',
      'Very High': 'V'
    };
    const colorClass = priorityClasses[value] || '';
    this.displayPriority = displayMap[value] || '';
    return `${colorClass}`.trim();
  }

  getRoundofInspection(oVal: string) {
    if (oVal === "R1") {
      return "Round 1";
    } else if (oVal === "R2") {
      return "Round 2";
    } else if (oVal === "TO") {
      return "Turnover";
    } else {
      return "";
    }
  }

  confirmCompleteWO() {
    const message = `Complete Work Order ${this.workorderNo}?`;
    const confirmDialog = this.sweetAlertService.openConfirmationDialog('Confirmation', message);
    confirmDialog.subscribe(result => {
      if (result === ACTIONS.OK) {
        this.completeWO();
      }
    })
  }

  completeWO() {
    this.managerService.completeWo(this.workorderNo).subscribe(({ d: { MsgTyp } }) => {
      const message = MsgTyp === CompleteWO.MsgTypSuccess
        ? `Work Order - ${this.workorderNo} has successfully been completed`
        : `The Order is already technically completed.`;

      MsgTyp === CompleteWO.MsgTypSuccess
        ? this.toasterService.showSuccess(message)
        : this.toasterService.showError(message);

      this.router.navigate(['/workorder']);
    });
  }

  confirmSubmitWO() {
    const message = `Submit Audit/Inspection Work Order- ${this.workorderNo}?`;
    const confirmDialog = this.sweetAlertService.openConfirmationDialog('Confirmation', message);
    confirmDialog.subscribe(result => {
      if (result === ACTIONS.OK) {
        this.submitWO();
      }
    })
  }

  submitWO() {
    this.managerService.submitWo(this.workorderNo).subscribe(({ d: { MsgTyp: MsgTyp, RetMsg: RetMsg } }) => {
      let oMessage: string = "";

      if (MsgTyp === CompleteWO.MsgTypSuccess) {
        oMessage = `Inspection Work Order - ${this.workorderNo} has successfully been Submited`;
      } else {
        oMessage = RetMsg;
      }

      MsgTyp === CompleteWO.MsgTypSuccess
        ? this.toasterService.showSuccess(oMessage)
        : this.toasterService.showError(oMessage);

      this.router.navigate(['/workorder']);
    });
  }

  viewOriginalNotification() {
    this.managerService.getNotificationSummary(this.formData.Notif_Number).subscribe((res) => {
      this.notificationData = res;
      this.dialog.open(ViewNotificationComponent, {
        data: this.notificationData,
        maxHeight: '100vh',
        width: '85%',
        disableClose: false,
      });
    })
  }

  editWorkOrder() {
    if (this.formData?.ActivityCode === '027') {
      this.router.navigate(['/workorder/createinspection'], {
        state: {
          workorderSummary: this.formData,
          type: 'UPDATE',
          woType: this.formData?.ActivityCode
        },
      });
    } else {
      this.router.navigate(['/workorder/create'], {
        state: {
          workorderSummary: this.formData,
          type: 'UPDATE',
          woType: this.formData?.ActivityCode
        },
      });
    }
  }

  ngOnDestroy(): void {
    this.formData = '';
    this.subscriptions.forEach((subscription) => subscription.unsubscribe());
  }

}
