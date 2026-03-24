//Crated By: YXJ1R (Pallabi)
//Story:  https://nscorp.atlassian.net/browse/EFEINT2-1411 (20/09/2024)

import { Component } from '@angular/core';
import { ManagerService } from '../../../../services/manager.service';
import moment from 'moment';
import { DATE_FORMATS, General, TabsEnum } from '../../../../shared/enums/common.enums';
import { ICellRendererParams } from '@ag-grid-community/core';
import { CommonUtilitiesService } from '../../../../shared/services/common-utilities.service';
import { Subscription } from 'rxjs';
import { Router } from '@angular/router';
import { GridApi, GridOptions, ColumnState } from "@ag-grid-community/core";

@Component({
  selector: 'app-work-order-list',
  templateUrl: './work-order-list.component.html',
  styleUrl: './work-order-list.component.scss',
})
export class WorkOrderListComponent {
  gridApi!: GridApi<any>;
  gridData: any = [];
  columnDefs: any;
  viewPortHeight = General.defaultGridHeight;
  gridOptions: {
    rowClassRules: { 'exclamation-row': (params: any) => boolean };
  };
  plantsSubscription!: Subscription;
  tabSubscription!: Subscription;
  plantId = '';
  ActivityType = '028';
  woType!: string;
  activeTabIndex!: number;
  loginUser = '';

  constructor(
    private readonly managerService: ManagerService,
    private readonly commonUtilitiesService: CommonUtilitiesService,
    private readonly router: Router
  ) {
    this.gridOptions = {
      rowClassRules: {
        'exclamation-row': (params: any) => {
          return !params.data?.Priodesc || params.data?.Priodesc === 'High'; // Apply class for 'High' priority
        },
      },
    };
  }

  ngOnInit(): void {
    this.setColumnDefs();
    this.subscribeToTabChanges();
    this.plantsSubscription = this.commonUtilitiesService.plantSubject$.subscribe((result) => {
      if (result && result.plantInfo) {
        this.plantId = result.plantInfo?.Plant1;
        this.loginUser = result.plantInfo?.IMflag; //EFEINT2- 1354++
        this.loginUser === "I" ? this.inspectionWOList() : this.getWorkOrderList();
      }
    });
  }

  subscribeToTabChanges(): void {
    this.tabSubscription =
      this.commonUtilitiesService.dashboardTabSubject$.subscribe((tabIndex) => {
        this.activeTabIndex = tabIndex?.tabIndex;
      });
  }

  dateTimeComparator(date1: any, date2: any) {
    const date1Number = date1 && (moment(date1, 'MM/DD/YYYY | HH:mm')).toDate();
    const date2Number = date2 && (moment(date2, 'MM/DD/YYYY | HH:mm')).toDate();;
    if (date1Number == null && date2Number == null) {
      return 0;
    }
    if (date1Number == null) return -1;
    if (date2Number == null) return 1;
    return date1Number - date2Number;
  }

  setColumnDefs() {
    this.columnDefs = [
      {
        headerName: 'Priority',
        field: 'Priodesc',
        minWidth: 140,
        cellRenderer: (params: any) => {
          const value = params.value.split("-")[1] as keyof typeof priorityClasses;
          const priorityClasses = {
            High: 'high-priority',
            Medium: 'medium-priority',
            'Very High': 'very-high-priority',
            Low: 'low-priority',
          };
          const colorClass = priorityClasses[value] || '';
          return value ? `<div class="priority ${colorClass}">${value}</div>` : '';
        },
        cellStyle: (params: any) => this.isInspectionBackground(params)
      },
      {
        headerName: 'Equipment',
        field: 'SuperiorEquip',
        minWidth: 250,
        valueGetter: (params: any) => {
          return params.data?.SuperiorEquip ? params.data.SuperiorEquip : params.data.Equidescr;
        },
        cellStyle: (params: any) => this.isInspectionBackground(params)
      },
      {
        headerName: 'Sub-Equipment',
        field: 'Equidescr',
        minWidth: 200,
        valueGetter: (params: any) => {
          return params.data?.SuperiorEquip ? params.data.Equidescr : '--';
        },
        cellStyle: (params: any) => this.isInspectionBackground(params)
      },
      {
        headerName: 'Work order Type',
        field: 'WoType',
        minWidth: 200,
        cellStyle: (params: any) => this.isInspectionBackground(params)
      },
      {
        headerName: 'Work Order ID',
        field: 'OrderId',
        minWidth: 150,
        cellStyle: (params: any) => this.isInspectionBackground(params)
      },
      {
        headerName: 'Created By',
        field: 'CreatedByName',
        minWidth: 200,
        cellStyle: (params: any) => this.isInspectionBackground(params)
      },
      {
        headerName: 'WO Status',
        field: 'WOStatus',
        minWidth: 200,
        cellStyle: (params: any) => this.isInspectionBackground(params),
        tooltipValueGetter: (params: any) => {
          return params.data?.WOStatusTxt;
        }
      },
      {
        headerName: 'Created On',
        field: 'CreatedDateTime',
        minWidth: 180,
        comparator: this.dateTimeComparator,
        valueGetter: (params: any) => {
          return params.data?.CreatedDateTime
            ? this.commonUtilitiesService.getFormattedDate(params.data.CreatedDateTime)
            : '';
        },
        cellStyle: (params: any) => this.isInspectionBackground(params)
      },
      {
        headerName: 'Basic Start - End Date',
        minWidth: 230,
        valueGetter: (params: any) => {
          const startDate = params.data?.BasicStartDate
            ? moment(params.data.BasicStartDate).format(
              DATE_FORMATS.MOMENT_DATE
            )
            : '';
          const endDate = params.data?.BasicFinishDate
            ? moment(params.data.BasicFinishDate).format(
              DATE_FORMATS.MOMENT_DATE
            )
            : '';
          return startDate && endDate ? `${startDate} - ${endDate}` : '';
        },
        cellStyle: (params: any) => this.isInspectionBackground(params)
      },
      {
        headerName: 'Description',
        field: 'Shorttext',
        minWidth: 330,
        pinned: 'right',
        cellStyle: (params: any) => this.isInspectionBackground(params)
      },
      {
        headerName: '',
        maxWidth: 50,
        pinned: 'right',
        cellRenderer: this.commonUtilitiesService.iconBasedOnPriority.bind(
          this.commonUtilitiesService
        ),
        cellStyle: (params: any) => this.isInspectionBackground(params)
      },
      {
        headerName: '',
        maxWidth: 50,
        pinned: 'right',
        cellRenderer: this.arrowIcon.bind(this),
        cellStyle: (params: any) => this.isInspectionBackground(params)
      },
    ];
  }

  isInspectionBackground(params: any) {
    return this.loginUser !== 'I' && params.data?.ActivityType === '027'
      ? { backgroundColor: '#9433ff36' }
      : null;
  }

  onGridReady(params: any) {
    this.gridApi = params.api;
    const defaultSortModel: ColumnState[] = [
      { colId: "CreatedDateTime", sort: "asc", sortIndex: 0 },
    ];

    params.columnApi.applyColumnState({ state: defaultSortModel });
    //this.gridReady.emit(params);
  }

  //Method By: YXJ1R (Pallabi)
  // Call the service to get the workOrder list on the bases of active tab and checking the response
  // Assign the results to the gridData property for displaying in the grid
  getWorkOrderList() {
    const activityType =
      this.activeTabIndex === TabsEnum.FD ? this.ActivityType : undefined; // Conditionally include ActivityType
    this.managerService
      .getWorkOrderList(this.plantId, activityType)
      .subscribe((response: any) => {
        if (response?.d) {
          this.gridData = response.d.results;
        }
      });
  }

  inspectionWOList() {
    this.managerService.getInspectionWorkOrderCount(this.plantId).subscribe((response: any) => {
      if (response?.d) {
        this.gridData = response.d.results;
      }
    });
  }

  arrowIcon(params: ICellRendererParams) {
    const iconHtml = `<i class="fa fa-chevron-right" style="color: #F4BA05; font-size: 20px;"></i>`; // Right arrow icon
    return `<div class="icon-cell">${iconHtml}</div>`;
  }

  onRowClick(event: any): void {
    const workorderNo = event.data.OrderId;
    this.router.navigate(['/workorder/summary'], {
      state: { workorderNo: workorderNo },
    });
  }

  ngOnDestroy() {
    this.plantsSubscription.unsubscribe();
    this.tabSubscription.unsubscribe();
  }
}
