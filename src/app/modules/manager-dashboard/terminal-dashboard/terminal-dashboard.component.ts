import { Component, OnInit, OnDestroy } from '@angular/core';
import { GridApi, GridOptions, ColumnState } from '@ag-grid-community/core';
import { Subscription } from 'rxjs';
import { General } from '../../../shared/enums/common.enums';
import { CommonUtilitiesService } from '../../../shared/services/common-utilities.service';
import { ManagerDashboardReportService } from '../../../services/manager-reports.service';
import { ManagerDashboard } from '../../../shared/enums/common.enums';

@Component({
  selector: 'app-terminal-dashboard',
  templateUrl: './terminal-dashboard.component.html',
  styleUrl: './terminal-dashboard.component.scss',
})
export class TerminalDashboardComponent implements OnInit, OnDestroy {
  gridApi!: GridApi<any>;
  gridData: any = [];
  columnDefs: any = [];
  viewPortHeight = General.ReportsGridHeight;
  gridOptions: GridOptions;
  terminalSubscription!: Subscription;
  showCheckbox: boolean = true;
  plantId = '';
  loginUser: any;
  plantsSubscription!: Subscription;

  constructor(
    private readonly managerService: ManagerDashboardReportService,
    private readonly commonUtilitiesService: CommonUtilitiesService
  ) {
    this.gridOptions = {
      rowClassRules: {
        'offline-row': (params: any) => params.data?.status === 'Offline',
      },
    };
  }

  ngOnInit(): void {
    this.setColumnDefs();
    this.gridData = [];

    this.plantsSubscription =
      this.commonUtilitiesService.plantSubject$.subscribe((result) => {
        if (result && result.plantInfo.Plant1) {
          this.plantId = result.plantInfo?.Plant1;
          this.loginUser = result.plantInfo?.IMflag;
          this.setColumnDefs();
        }
        this.loadTerminalData();
      });
  }

  setColumnDefs(): void {
    this.columnDefs = [
      {
        headerName: 'Plant',
        field: 'Plant',
        hide: this.plantId !== '*',
        exportToExcel: true,
        minWidth: 250,
        valueGetter: (params: any) => {
          return `${params.data.Plant} - ${params.data.Name1}`;
        },
      },
      {
        headerName: 'Total Equipment Count',
        field: 'Total',
        minWidth: 100,
      },
      {
        headerName: 'Available Equipment',
        field: 'Avlb',
        minWidth: 100,
      },
      {
        headerName: 'Unavailable Equipment',
        field: 'UnAvlb',
        minWidth: 100,
      },
      {
        headerName: 'Breakdown',
        field: 'BDMT',
        minWidth: 100,
      },
      {
        headerName: 'Damage',
        field: 'DMMT',
        minWidth: 100,
      },
      {
        headerName: 'Corrective',
        field: 'CRMT',
        minWidth: 100,
      },
      {
        headerName: 'Preventive',
        field: 'PMMT',
        minWidth: 100,
      },
    ];
  }

  loadTerminalData(isForklift: string = ManagerDashboard.isForklift): void {
    this.managerService
      .getTerminalReportData(isForklift)
      .subscribe(
        (response: any) => {
          if (response?.d) {
            this.gridData = response.d.results;
          }
        }
      );
  }

  onGridReady(params: any): void {
    this.gridApi = params.api;
    const defaultSortModel: ColumnState[] = [
      { colId: 'UnAvlb', sort: 'desc', sortIndex: 0 },
    ];
    params.columnApi.applyColumnState({ state: defaultSortModel });
  }

  onCheckboxOptionChange(checked: boolean) {
    this.loadTerminalData(checked ? ManagerDashboard.isForklift : '');
  }

  ngOnDestroy(): void {
    if (this.terminalSubscription) {
      this.terminalSubscription.unsubscribe();
    }
    if (this.plantsSubscription) {
      this.plantsSubscription.unsubscribe();
    }
  }
}
