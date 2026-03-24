import { Component } from '@angular/core';
import { ManagerService } from '../../../services/manager.service';
import moment from 'moment';
import { DATE_FORMATS, General } from '../../../shared/enums/common.enums';
import { CommonUtilitiesService } from '../../../shared/services/common-utilities.service';
import { DatePipe } from '@angular/common';
import { Subscription } from 'rxjs';
import { MatMenuRendererComponent } from '../../../shared/utils/MatMenuRendererComponent';
import { Router } from '@angular/router';
import { ColumnState, GridApi } from '@ag-grid-community/core';

@Component({
  selector: 'app-parts-report',
  templateUrl: './parts-report.component.html',
  styleUrl: './parts-report.component.scss',
  providers: [DatePipe]
})
export class PartsReportComponent {
  gridData: any = [];
  columnDefs: any;
  viewPortHeight = General.FiltersGridHeight;

  complete = false; // Maintain 'complete' flag as a boolean
  filteredGridData = [];
  plantName = '*';
  filterOpenComplete = true;
  todaysDate: string;
  date7DaysAgo: string;
  plantId = '';
  loginUser = '';
  columnsToExportRaw = ['PartDetails', 'LongDetails'];
  plantsSubscription!: Subscription;
  fromRoute: any;
  gridApi!: GridApi<any>;

  constructor(private managerService: ManagerService,
    private readonly router: Router,
    private readonly commonUtilitiesService: CommonUtilitiesService) {
    this.todaysDate = moment().format(DATE_FORMATS.DATE_SERVER);
    this.date7DaysAgo = moment()
      .subtract(7, 'days')
      .format(DATE_FORMATS.DATE_SERVER);
  }

  ngOnInit(): void {
    //Component using from 2 dashboards
    this.fromRoute = this.router.url;
    if (this.fromRoute === '/managerdashboard/reports/managerPartsReport') {
      this.viewPortHeight = General.ReportsFiltersGridHeight;
    }

    this.plantsSubscription =
      this.commonUtilitiesService.plantSubject$.subscribe((result) => {
        if (result && result.plantInfo) {
          this.plantId = result.plantInfo?.Plant1;
          this.loginUser = result.plantInfo?.IMflag; //EFEINT2- 1354++
        }
      });
    this.setColumnDefs();
    this.filteredGridData = this.gridData; // Initially show all data
    this.getPartsReport(this.date7DaysAgo, this.todaysDate);
  }

  setColumnDefs() {
    this.columnDefs = [
      {
        headerName: 'Terminal',
        field: 'Plant',
        hide: this.plantId !== '*',
        exportToExcel: true,
        minWidth: 250,
        valueGetter: (params: any) => {
          return `${params.data.Plant} - ${params.data.Name1}`;
        },
      },
      {
        headerName: 'Equipment',
        field: 'Equidescr',
        minWidth: 200,
        valueGetter: (params: any) => {
          return params.data?.SuperiorEquip.length > 0
            ? params.data.SuperiorEquip
            : params.data.Equidescr;
        },
      },
      {
        headerName: 'Work Order ID',
        field: 'OrderId',
        minWidth: 150,
      },
      {
        headerName: 'Operations',
        field: 'OperationId',
        minWidth: 150,
        hide: this.plantId === '*',
        exportToExcel: this.plantId !== '*',
      },
      {
        headerName: 'Last Update',
        field: 'LastUpd',
        minWidth: 160,
        valueGetter: (params: any) => {
          return params.data?.CreatDate
            ? moment(params.data.CreatDate).format(
                DATE_FORMATS.DATE_HOURS_PLACEHOLDER
              )
            : '';
        },
        comparator: CommonUtilitiesService.dateTimeComparator,
      },
      {
        headerName: 'Parts Consumed',
        field: 'PartDetails',
        minWidth: 250,
        cellRenderer: MatMenuRendererComponent,
        cellStyle: { 'white-space': 'nowrap' },
      },
      {
        headerName: 'Long Text',
        field: 'LongDetails',
        minWidth: 250,
        cellRenderer: MatMenuRendererComponent,
        cellStyle: { 'white-space': 'nowrap' },
      },
    ];
  }

  // Fixed order of arguments to match the service call
  getPartsReport(fromDate: string, toDate: string) {
    this.managerService
      .getTerminalOperationWorkOrderCount(this.plantId, fromDate, toDate)
      .subscribe((response: any) => {
        if (response?.d) {
          //this.gridData = response.d.results;
          this.gridData = response.d.results.filter((item: any) => {
            return (
              item.PartDetails !== '' &&
              item.PartDetails !== null &&
              item.PartDetails !== undefined
            );
          });
        }
      });
  }

  // Fixed to pass the 'complete' flag when calling the filter
  onFilterApplied(filter: any) {
    const { startDate, endDate } = filter;
    this.getPartsReport(startDate, endDate);
  }

  onGridReady(params: any): void {
    this.gridApi = params.api;
    const defaultSortModel: ColumnState[] = [
      { colId: 'LastUpd', sort: 'desc', sortIndex: 0 },
    ];
    params.columnApi.applyColumnState({ state: defaultSortModel });
  }
}
