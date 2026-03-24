//Crated By: JEOGU (SWATIKIRAN)
//Story:  https://nscorp.atlassian.net/browse/EFEINT2-1413 (11/11/2024)

import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ManagerService } from '../../../../services/manager.service';
import { CommonUtilitiesService } from '../../../../shared/services/common-utilities.service';
import { Subscription } from 'rxjs';
import { ButtonStyleEnum } from '../../../../shared/components/ns-button/ns-button.interface';
import { format, parse } from 'date-fns';
import { ACTIONS, DATE_FORMATS } from '../../../../shared/enums/common.enums';
import { ToasterService } from '../../../../shared/services/toaster.service';
import { SweetAlertService } from '../../../../shared/services/sweet-alert.service';

@Component({
  selector: 'app-notification-summary',
  templateUrl: './notification-summary.component.html',
  styleUrl: './notification-summary.component.scss',
})
export class NotificationSummaryComponent {
  formData: any;
  additionalDetails: string[] = [];
  subscriptions!: Array<Subscription>;
  notificationNo: string = '';
  buttonStyle = ButtonStyleEnum;
  startDate: any;
  FinishDate: any;
  displayPriority!: string;


  constructor(private router: Router,
    private readonly ManagerService: ManagerService,
    public readonly commonUtils: CommonUtilitiesService,
    private sweetAlertService: SweetAlertService,
    private toasterService: ToasterService) {

    const navigation = this.router?.getCurrentNavigation();
    this.notificationNo = navigation?.extras?.state?.['notifyNo'];

    this.subscriptions = new Array<Subscription>();
  }

  ngOnInit(): void {
    this.getNotificationSummary();
  }

  getNotificationSummary() {
    this.ManagerService.getNotificationSummary(this.notificationNo).subscribe((res) => {
      if(res){
        this.formData = res;
        this.additionalDetails = res.NotifAdditional_Details.split('\n');
        this.startDate = format(parse(res.StartDate, DATE_FORMATS.DATE_NUMBER, new Date()), DATE_FORMATS.DATE_WITH_HYPHEN);
        this.FinishDate = format(parse(res.FinishDate, DATE_FORMATS.DATE_NUMBER, new Date()), DATE_FORMATS.DATE_WITH_HYPHEN);
      }
    })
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

  // Navigate to edit notification screen
  editNotification() {
    this.router.navigate(['/notification/create'], { state: {
        notificationSummary: this.formData,
        type: 'UPDATE',
      },
    });
  }

  public handleConvertNotification() {
    // Call your API to convert notification here
    this.ManagerService.convertNotifToWo(this.formData?.Maint_Plant, this.notificationNo,
      this.formData.Maintactytype).subscribe((res) => {
      const message = `${this.formData?.NotifTypeDesc} Work Order -${res.d?.OrderId} for ${this.formData?.Equip_Desc}  has been Created!`;
      this.toasterService.showSuccess(message);
      this.router.navigate(['/notification'])
    });
  }

  public handleRemoveNotification(feedback: string) {
    this.ManagerService.removeNotification(this.notificationNo, feedback).subscribe((res) => {
      const message = `${this.formData?.NotifTypeDesc} Notification - ${this.formData?.Notif_Number} for ${this.formData?.Equip_Desc} has been successfully removed!`;
      this.toasterService.showSuccess(message);
      this.router.navigate(['/notification'])
    });
  }

  // Created By: YXJ1R (Pallabi)
  // Story: EFEINT2-1397
  // Implementation of dialog trigger for Notification conversion
  convertNotificationWO() {
    const message = `Convert this Notification to Work Order?`;
    const confirmDialog = this.sweetAlertService.openConfirmationDialog('Confirmation', message);
    confirmDialog.subscribe(result => {
      if (result === ACTIONS.OK) {
        this.handleConvertNotification();
      }
    })
  }

  // Created By: YXJ1R (Pallabi)
  // Story: EFEINT2-1397
  // Implementation of dialog trigger for Notification removal
  removeNotification() {
    const title = `Remove Notification?`
    const message = `Provide a reason for removing this Notification <span style="color: red">*</span>`; 
    const confirmDialog = this.sweetAlertService.openInputDialog(title, message);
    confirmDialog.subscribe(result => {
      if (result) {
        this.handleRemoveNotification(result);
      }
    })
  }

  ngOnDestroy(): void { 
    //Called once, before the instance is destroyed.
    this.formData = '';
    this.subscriptions.forEach((subscription) => {
      subscription.unsubscribe();
    });
  }

}
