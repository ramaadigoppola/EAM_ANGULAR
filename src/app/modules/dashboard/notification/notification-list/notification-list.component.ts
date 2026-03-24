// Created By: YXJ1R (Pallabi)
// Story: EFEINT2-1394 - Terminal Notification List (03/09/2024)
// Implementation of Notification List Component

import { Component, OnInit } from '@angular/core';
import { ManagerService } from '../../../../services/manager.service';
import moment from 'moment';
import { DATE_FORMATS, General } from '../../../../shared/enums/common.enums';
import { Router } from '@angular/router';
import { CommonUtilitiesService } from '../../../../shared/services/common-utilities.service';
import { ColumnDef } from '../../../../shared/models/FECommon.interface';

@Component({
  selector: 'app-notification-list',
  templateUrl: './notification-list.component.html',
  styleUrl: './notification-list.component.scss'
})
export class NotificationListComponent implements OnInit {

  gridData: any = [];
  columnDefs!: any;
  viewPortHeight = General.defaultGridHeight;
  plantName ='';
  fromRoute = '';
  todaysDate: string ='';
  date7DaysAgo: string = '';

  constructor(
    private managerService: ManagerService,
    private router: Router,
    private readonly utils: CommonUtilitiesService
    
  ) {}

  ngOnInit(): void {

    //Component using from 2 dashboards
    this.fromRoute = this.router.url;
    if (this.fromRoute === '/managerdashboard/reports/managerNotificationReport') {
      this.viewPortHeight = General.ReportsFiltersGridHeight;
      this.todaysDate = moment().format(DATE_FORMATS.DATE_SERVER);
      this.date7DaysAgo = moment().subtract(7, 'days').format(DATE_FORMATS.DATE_SERVER);
    }

    this.utils.plantSubject$.subscribe(result => {
      if (result && result.plantInfo) {
        this.plantName = result.plantInfo?.Plant1;
      }
    });
    this.setColumnDefs();
    this.getNotificationList();
  }

  // Setting up column definitions for grid
  setColumnDefs() {
    this.columnDefs = [
      {
        headerName: 'Plant Name',
        field: 'Plant',
        hide: this.plantName !== '*',
        exportToExcel: true,
        minWidth: 250,
        valueGetter: (params: any) => {
          return `${params.data.Plant} - ${params.data.Name1}`;
        },
      },
      {
        headerName: 'Priority',
        field: 'PriorityText',
        minWidth: 140,
        cellRenderer: (params: any) => {
          const value = params.value?.split("-")[1] as keyof typeof priorityClasses;
          const priorityClasses = {
            High: 'high-priority',
            Medium: 'medium-priority',
            'Very High': 'very-high-priority',
            Low: 'low-priority',
          };
          const colorClass = priorityClasses[value] || '';
          return value ? `<div class="priority ${colorClass}">${value}</div>` : '';
        },
      },
      {
        headerName: 'Equipment',
        field: 'EquipNum',  
        minWidth: 250,
        valueGetter: (params: any) => {
          return params.data?.SuperiorEquip ? params.data.SuperiorEquip : params.data.EquipDesc;
        }
      },
      {
        headerName: 'Sub-Equipment',
        field: 'EquipDesc',
        minWidth: 200,
        valueGetter: (params: any) => {
          return params.data?.SuperiorEquip ? params.data.EquipDesc : '--';
        }
      },
      {
        headerName: 'Notification Type',
        field: 'NotifTypeDesc',
        minWidth: 150,
      },
      {
        headerName: 'Notification ID',
        field: 'NotifNum',
        minWidth: 150,
      },
      {
        headerName: 'Reported By',
        field: 'ReportedByName',
        minWidth: 200,
      },
      {
        headerName: 'Created On',
        field: 'CreatedDateTime',
        minWidth: 160,
        valueGetter: (params: any) => {
          return params.data?.CreatedDateTime ? moment(params.data.CreatedDateTime).format(DATE_FORMATS.MOMENT_DATE) : '';
        },
        comparator: CommonUtilitiesService.sortingDateComparator
      },
      {
        headerName: 'Description',
        field: 'Desc',
        minWidth: 250,
      },
    ];
  }

  // Created By: YXJ1R (Pallabi)
  // Call the service to get the notification list and checking the response
  // Assign the results to the gridData property for displaying in the grid
  getNotificationList() {
    this.managerService.getTerminalNotificationCount(this.plantName, this.date7DaysAgo, this.todaysDate).subscribe((response: any) => {
      if (response?.d) {
        this.gridData = response.d.results;
      }
    });
  }

  onRowClick(event: any): void {
    if(this.plantName === '*') return;
    const notificationNo = event.data.NotifNum;
    this.router.navigate(['/notification/summary'], {
      state: { notifyNo: notificationNo }
    });
  }

   // Fixed to pass the 'complete' flag when calling the filter
   onFilterApplied(filter: any) {
    const { startDate, endDate } = filter;
    this.todaysDate = endDate;
    this.date7DaysAgo = startDate;
    this.getNotificationList();
  }

}
