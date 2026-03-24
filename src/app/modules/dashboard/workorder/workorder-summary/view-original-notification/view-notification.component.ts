import { Component, Inject, Input } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { CommonUtilitiesService } from '../../../../../shared/services/common-utilities.service';

@Component({
  selector: 'app-view-notification',
  templateUrl: './view-notification.component.html',
  styleUrl: './view-notification.component.scss'
})
export class ViewNotificationComponent {
  @Input() content = '';
  @Input() title = 'VIEW ORIGINAL NOTIFICATION';
  startDate: any;
  finishDate: any;
  formData!: any;
  additionalDetails: string[] = [];
  displayPriority!: string;


  constructor(public dialog: MatDialogRef<ViewNotificationComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    public readonly commonUtils: CommonUtilitiesService,
    
  ) { }
  
  ngOnInit(): void {
    this.formData = this.data;
    this.additionalDetails = this.formData?.LongText?.split('\n');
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
  close(){
    this.dialog.close();
  }

}
