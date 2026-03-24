import { Component } from '@angular/core';
import { GridApi, GridOptions, ColumnState } from '@ag-grid-community/core';
import { Subscription } from 'rxjs';
import { General, DATE_FORMATS, ManagerDashboard } from '../../../shared/enums/common.enums';
import { CommonUtilitiesService } from '../../../shared/services/common-utilities.service';
import moment from 'moment';
import { MatMenuRendererComponent } from '../../../shared/utils/MatMenuRendererComponent';
import { ManagerDashboardReportService } from '../../../services/manager-reports.service';

@Component({
  selector: 'app-downtime-report',
  templateUrl: './downtime-report.component.html',
  styleUrl: './downtime-report.component.scss'
})
export class DowntimeReportComponent {
  gridApi!: GridApi<any>;
  gridData: any = [];
  columnDefs: any = [];
  viewPortHeight = General.ReportsGridHeight;
  gridOptions: GridOptions;
  terminalSubscription!: Subscription;
  showCheckbox: boolean = true;

  constructor(
    private readonly managerService: ManagerDashboardReportService,
  ) {
    this.gridOptions = {
      rowClassRules: {
        'offline-row': (params: any) => params.data?.status === 'Offline'
      }
    };
  }

  ngOnInit(): void {
    this.setColumnDefs();
    this.gridData = [];
    this.loadDownTimeReportData();
  }

  setColumnDefs(): void {
    this.columnDefs = [
      {
        headerName: 'Plant',
        minWidth: 100,
        valueGetter: (params: any) => `${params.data?.WERKS || ''} - ${params.data?.NAME1 || ''}`
      },
      {
        headerName: 'Equipment',
        field: 'EQKTX',
        minWidth: 100
      },
      {
        headerName: 'Status',
        field: 'STATUSTXT',
        minWidth: 100
      },
      {
        headerName: 'From Date',
        field: 'BEGDTTIME',
        minWidth: 160,
        valueGetter: (params: any) => {
          return params.data?.BEGDTTIME
            ? moment(params.data.BEGDTTIME).format(
              DATE_FORMATS.MOMENT_DATE_HOUR_MIN_MIL
            )
            : '';
        },
        comparator: CommonUtilitiesService.dateTimeComparator,
      },
      {
        headerName: 'Expected Return Date',
        field: 'EXRDTTIME',
        minWidth: 160,
        valueGetter: (params: any) => {
          return params.data?.EXRDTTIME
            ? moment(params.data.EXRDTTIME).format(
              DATE_FORMATS.MOMENT_DATE_HOUR_MIN_MIL
            )
            : '';
        },
        comparator: CommonUtilitiesService.dateTimeComparator,
      },
      {
        headerName: 'Reason',
        field: 'REASON',
        cellRenderer: MatMenuRendererComponent,
        cellStyle: { 'white-space': 'nowrap' },
        minWidth: 270,
      },
      {
        headerName: 'Waiting Status',
        field: 'SUBTXT',
        minWidth: 100
      },
    ];
  }

  loadDownTimeReportData(isForklift: string = ManagerDashboard.isForklift): void {
    this.managerService.getDowntimereportData(ManagerDashboard.DownTime, isForklift).subscribe((response: any) => {
      if (response?.d) {
        this.gridData = response.d.results;
      }
    }
    );
  }

  onGridReady(params: any): void {
    this.gridApi = params.api;
    const defaultSortModel: ColumnState[] = [
      { colId: 'terminalId', sort: 'asc', sortIndex: 0 }
    ];
    params.columnApi.applyColumnState({ state: defaultSortModel });
  }

  onCheckboxOptionChange(checked: boolean) {
    this.loadDownTimeReportData(checked ? ManagerDashboard.isForklift : '');
  }

  ngOnDestroy(): void {
    if (this.terminalSubscription) {
      this.terminalSubscription.unsubscribe();
    }
  }
}
