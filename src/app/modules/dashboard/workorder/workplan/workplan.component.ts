import { Component, OnInit } from '@angular/core';
import { ManagerService } from '../../../../services/manager.service';
import { Router } from '@angular/router';
import { CommonUtilitiesService } from '../../../../shared/services/common-utilities.service';
import { WorkOrderService } from '../../../../services/work-order.service';
import { ButtonStyleEnum } from '../../../../shared/components/ns-button/ns-button.interface';
import { WorkOrderOperationComponent } from '../work-order-operation/work-order-operation.component';
import { MatDialog } from '@angular/material/dialog';
import { ACTIONS } from '../../../../shared/enums/common.enums';
import { ImagesListComponent } from '../images-list/images-list.component';
import { Subscription } from 'rxjs';
import { ICellRendererParams } from "@ag-grid-community/core";

@Component({
  selector: 'app-workplan',
  templateUrl: './workplan.component.html',
  styleUrl: './workplan.component.scss',
})
export class WorkplanComponent implements OnInit {

  workorderNo: any;
  woSummaryData: any;
  columnDefs: any;
  gridData: any = [];
  viewPortHeight: string = '270px';
  buttonStyle = ButtonStyleEnum;
  plannedHours: any = 0;
  actualHours: any = 0;
  displayPriority!: string;
  isWOComplete = false;
  plantsSubscription!: Subscription;
  loginUser: any;
  gridOptions: {
    rowClassRules: { 'exclamation-row': (params: any) => boolean };
  };

  constructor(private managerService: ManagerService,
    private router: Router,
    public commonUtils: CommonUtilitiesService,
    private workOrderService: WorkOrderService,
    public dialog: MatDialog) {

    const navigation = this.router.getCurrentNavigation();
    this.workorderNo = navigation?.extras?.state?.['workorderNo'];
    this.isWOComplete = navigation?.extras?.state?.['isWOComplete'];
    this.gridOptions = {
      rowClassRules: {
        'exclamation-row': (params: any) => {
          return !params.data?.Priority || params.data?.Priority === '5'; // Apply class for 'High' priority
        },
      },
    };
    this.getWorkOrderSummary();
    
  }

  ngOnInit(): void {
    this.plantsSubscription = this.commonUtils.plantSubject$.subscribe((result) => {
      if (result && result.plantInfo) {
        this.loginUser = result.plantInfo?.IMflag;
      }
    });
    this.setColumnDefs();
    this.getWorkOrderSummary();
    this.getWorkOrderOperations();
  }

  setColumnDefs() {
    this.columnDefs = [
      {
        headerName: 'Details',
        field: 'Details',
        minWidth: 400,
        cellRenderer: (params: any) => {
          const isComplete = params.data?.Status === 'COMPLETE';
          const color = params.data?.Status === 'IN PROCESS' ? '#008000' : '#E78C07';
          const iconHtml = !isComplete
            ? `<i class="fa-solid fa-circle" style="font-size: 22px; color: ${color}; margin-right: 10px; vertical-align: middle;"></i>`
            : `<img src="../../../../../assets/images/Completed.png" alt="Completed" width="22px" height="22px" style='margin-right: 10px'>`;

          return `<span>${iconHtml}<span>${params.value}</span></span>`;
        },
        cellStyle: (params: any) => this.isPriorityBackground(params)
      },
      {
        headerName: 'Priority',
        field: 'Priority',
        minWidth: 280,
        hide: (this.loginUser === 'I' ? false : true),
        valueFormatter: (params: any) => {
          switch (params.data?.Priority) {
            case '999':
            case '0':
              return `Priority: 0 | Note | 0 Days`;
            case '1':
              return `Priority: 1 | Low | 30 Days`;
            case '5':
              return `Priority: 5 | High | 5 Days`;
            default:
              return ``;
          }
        },
        cellStyle: (params: any) => this.isPriorityBackground(params)
      },
      {
        headerName: 'Workers',
        field: 'Workers',
        minWidth: 280,
        hide: (this.loginUser === 'I' ? true : false),
        valueFormatter: (params: any) => {
          return `Workers: ${params.data?.Workers} | Planned Hours: ${params.data?.PlannedHours}`;
        },
        cellStyle: (params: any) => this.isPriorityBackground(params)
      },
      {
        headerName: 'OperationId',
        field: 'OperationId',
        minWidth: 140,
        valueFormatter: (params: any) => {
          return `ID: ${params.value}`;
        },
        cellStyle: (params: any) => this.isPriorityBackground(params)
      },
      {
        headerName: 'Attachments',
        field: 'FileMulti',
        maxWidth: 50,
        cellRenderer: (params: any) => {
          if (params.data?.FileMulti?.results?.length > 0) {
            return `<i class="fa fa-paperclip attachment-icon" style="font-size: 22px; color: black; cursor: pointer;" data-action="images" ></i>`;
          }
          return '';
        },
        cellStyle: (params: any) => this.isPriorityBackground(params)
      },
      {
        headerName: 'icon',
        cellRenderer: this.arrowIcon.bind(this),
        maxWidth: 50,
        // cellStyle: {
        //   display: 'flex',
        //   justifyContent: 'flex-end',
        // },
        cellStyle: (params: any) => this.isPriorityBackground(params)
      },
    ];
  }

  isPriorityBackground(params: any) {
    return params.data?.Priority === '5' && params.data?.RepType === '027'
      ? { backgroundColor: '#9433ff36' }
      : null;
  }

  showAttachmentDropdown(images: any): void {
    const data = {
      title: 'Images',
      content: images
    }
    this.dialog.open(ImagesListComponent, {
      data: data,
      disableClose: false,
    });
  }

  getWorkOrderSummary() {
    this.managerService
      .getWorkOrderSummary(this.workorderNo)
      .subscribe((result) => {
        this.woSummaryData = result;
      });
  }

  getWorkOrderOperations() {
    this.workOrderService
      .getWorkOrderOperations(this.workorderNo)
      .subscribe((result) => {
        this.gridData = result?.d?.results;
        if (this.gridData?.length) {
          this.plannedHours = this.gridData.reduce((sum: any, item: any) => sum + parseFloat(item.PlannedHours), 0);
          this.actualHours = this.gridData.reduce((sum: any, item: any) => sum + parseFloat(item.ActualHours), 0);
        }
      });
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

  arrowIcon(params?: ICellRendererParams) {
    const iconHtml = `<i class="fa fa-chevron-right" style="color: #F4BA05; font-size: 20px;"></i>`; // Right arrow icon
    return `<div class="icon-cell">${iconHtml}</div>`;
  }

  operationsDialog(event?: any) {
    const action = event?.event?.target?.getAttribute('data-action');
    if (action === 'images') {
      if (event?.data?.FileMulti?.results?.length > 0) {
        this.showAttachmentDropdown(event?.data?.FileMulti?.results);
      }
    }
    else {
      const data: any = {
         title: event?.data
          ? `OPERATION ID: ${event?.data?.OperationId}`
          : 'CREATE OPERATION',
        action: event?.data ? ACTIONS.UPDATE : ACTIONS.CREATE,
        rowData: event?.data ?? '',
        OrderId: this.workorderNo,
      };

      const dialogRef = this.dialog.open(WorkOrderOperationComponent, {
        disableClose: true,
        maxHeight: '100vh',
        width: '65%',
        data: data,
      });

      dialogRef.afterClosed().subscribe((result: any) => {
        if (result === ACTIONS.OK) {
          this.getWorkOrderOperations();
        }
      });
    }
  }

  ngOnDestroy() {
    //this.plantsSubscription.unsubscribe();
  }

}
