import { ICellRendererParams } from '@ag-grid-community/core/dist/cjs/es5/rendering/cellRenderers/iCellRenderer';
import { Component } from '@angular/core';
import { DATE_FORMATS, General, TabsEnum } from '../../../../shared/enums/common.enums';
import moment from 'moment';
import { ColumnState } from '@ag-grid-community/core/dist/cjs/es5/columns/columnModel';
import { Router } from '@angular/router';
import { CommonUtilitiesService } from '../../../../shared/services/common-utilities.service';
import { ManagerService } from '../../../../services/manager.service';
import { GridApi } from '@ag-grid-community/core';
import { Subscription } from 'rxjs';
import { format } from 'date-fns';

@Component({
  selector: 'app-manager-work-orders-list',
  templateUrl: './manager-work-orders-list.component.html',
  styleUrl: './manager-work-orders-list.component.scss'
})
export class ManagerWorkOrdersListComponent {
  headerlistName: any = [
    "Opened WO List",
    "Opened WO List for more than 7 Days",
    "Opened WO List for Yesterday"
  ]
  gridApi!: GridApi<any>;
  gridData: any = [];
  columnDefs: any;
  viewPortHeight = General.ReportsGridHeight;
  gridOptions: {
    rowClassRules: { 'exclamation-row': (params: any) => boolean };
  };
  plantsSubscription!: Subscription;
  plantId = '';
  woType!: string;
  activeTabIndex!: number;
  loginUser = '';
  Date7Days: any;
  Date180Days: any;
  Date24Hrs: any;
  fromRoute: any;
  gridHeaderName: string = 'Work Order List';
  yesterdaysDate: any;

  startDate = format(new Date(), DATE_FORMATS.DATE_NUMBER);
  endDate: any

  constructor(
    private readonly managerService: ManagerService,
    private readonly commonUtilitiesService: CommonUtilitiesService,
    private readonly router: Router
  ) {
    this.fromRoute = this.router.url;
    this.Date7Days = format(new Date(new Date().setDate(new Date().getDate() - 7)), 'yyyyMMdd');
    // this.Date24Hrs = format(new Date(new Date().setHours(new Date().getHours() - 24)), 'yyyyMMdd');
    this.yesterdaysDate = format(new Date(new Date().setDate(new Date().getDate() - 1)), 'yyyyMMdd');
    this.Date180Days = format(new Date(new Date().setDate(new Date().getDate() - 180)), 'yyyyMMdd');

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
    this.plantsSubscription = this.commonUtilitiesService.plantSubject$.subscribe((result) => {
      if (result && result.plantInfo) {
        this.plantId = result.plantInfo?.Plant1;
        // this.loginUser = result.plantInfo?.IMflag; //EFEINT2- 1354++
        this.getWorkOrderList();
      }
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
        headerName: 'Plant Name',
        field: 'Plant',
        valueGetter: (params: any) => `${params.data.Plant} - ${params.data.Name1}`,
        minWidth: 200,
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
        headerName: 'Equipment Hours',
        field: 'EqpReading',
        minWidth: 150,
        hide: true,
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
        field: 'CombinedPeriod',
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
    const activityType = '';
    let startDate = this.startDate; // Current date is always the start date
    let endDate = '';
    let repType = '';
    // Set parameters based on route URL
    if (this.fromRoute.includes('WOlist24Hrs')) {
      startDate = this.yesterdaysDate; // 24 hours ago
      endDate = this.startDate
      repType = '24';
      this.gridHeaderName = this.headerlistName[2]; // "Last 24 Hours Work Order List"
    } else if (this.fromRoute.includes('WOListgreaterthat7days')) {
      startDate = '19000101'; // 7 days ago
      endDate = this.Date7Days;
      this.gridHeaderName = this.headerlistName[1]; // "More Than 7 Work Order List"
    } else if (this.fromRoute.includes('allopenedwo')) {
      // No end date filtering needed for all opened work orders
      endDate = '';
      this.gridHeaderName = this.headerlistName[0]; // "All Complete Work Order List"
    }

    this.managerService
      .getWorkOrderList(this.plantId, activityType, startDate, endDate, repType)
      .subscribe((response: any) => {
        if (response?.d) {
          this.gridData = response.d.results;
        }
      });
  }

  ngOnDestroy() {
    this.plantsSubscription.unsubscribe();
  }
}
