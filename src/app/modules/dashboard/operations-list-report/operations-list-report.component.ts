import { Component } from '@angular/core';
import { ManagerService } from '../../../services/manager.service';
import moment from 'moment';
import { DATE_FORMATS, General } from '../../../shared/enums/common.enums';
import { DatePipe } from '@angular/common';
import { CommonUtilitiesService } from '../../../shared/services/common-utilities.service';
import { Subscription } from 'rxjs';
import { MatMenuRendererComponent } from '../../../shared/utils/MatMenuRendererComponent';
import { Router } from '@angular/router';

@Component({
  selector: 'app-operations-list-report',
  templateUrl: './operations-list-report.component.html',
  styleUrls: ['./operations-list-report.component.scss'],
  providers: [DatePipe],

})
export class OperationsListReportComponent {
  gridData: any = [];
  columnDefs: any;
  viewPortHeight= '';
  complete = false; // Maintain 'complete' flag as a boolean
  filteredGridData = [];
  plantName = '';

  plantsSubscription!: Subscription;

  todaysDate: string;
  date7DaysAgo: string;

  columnsToExportRaw = ['Details', 'LongDetails'];
  currentUrl = '';

  constructor(private managerService: ManagerService,
    private readonly router: Router,
    private readonly commonUtilitiesService: CommonUtilitiesService) {
    this.todaysDate = moment().format(DATE_FORMATS.DATE_SERVER);
    this.date7DaysAgo = moment().subtract(7, 'days').format(DATE_FORMATS.DATE_SERVER);
  }

  ngOnInit(): void {
    this.currentUrl = this.router.url;
    this.viewPortHeight =
      this.currentUrl === '/managerdashboard/reports/operationlistreport'
        ? General.ReportsFiltersGridHeight
        : General.FiltersGridHeight;
    this.setColumnDefs();
    this.plantsSubscription = this.commonUtilitiesService.plantSubject$.subscribe((result) => {
      if (result && result.plantInfo) {
        this.plantName = result.plantInfo?.Plant1;
      }
    });
    this.filteredGridData = this.gridData; // Initially show all data
    this.getworkOrderListReport(this.date7DaysAgo, this.todaysDate);
  }

 setColumnDefs(): void {
    this.columnDefs = [
      {
        headerName: 'Plant Name',
        field: 'Plant',
        hide: !this.currentUrl.includes('operationlistreport'),
        exportToExcel: true,
        minWidth: 250,
        valueGetter: (params: any) => {
          return `${params.data.Plant} - ${params.data.Name1}`;
        },
      },
      {
        headerName: 'Equipment',
        field: 'Equidescr',
        minWidth: 250,
      },
      {
        headerName: 'Work Order ID',
        field: 'OrderId',
        minWidth: 160,
      },
      {
        headerName: 'Operations',
        field: 'OperationId',
        minWidth: 100,
      },
      {
        headerName: 'Workers',
        field: 'Workers',
        minWidth: 100,
      },
      {
        headerName: 'Planned Hours',
        field: 'PlannedHours',
        minWidth: 100,
      },
      {
        headerName: 'Details',
        field: 'Details',
        minWidth: 250,
        cellRenderer: MatMenuRendererComponent,
        cellStyle: { 'white-space': 'nowrap' },
      },
      {
        headerName: 'Priority',
        field: 'Priority',
        minWidth: 100,
      },
      {
        headerName: 'Status',
        field: 'Status',
        minWidth: 150,
      },
      {
        headerName: 'Actual Man Hours',
        field: 'ActualHours',
        minWidth: 100,
      },
      {
        headerName: 'Time Equipment Went Down',
        field: 'TotalDownTime',
        minWidth: 150,
      },
     {
        headerName: 'Last Update',
        field: 'LastUpd',
        minWidth: 180,
        valueGetter: (params: any) => {
          return params.data?.LastUpd
            ? moment(params.data.LastUpd).format(DATE_FORMATS.DATE_HOURS_PLACEHOLDER)
            : '';
        },
        comparator: CommonUtilitiesService.dateTimeComparator
      },
      {
         headerName: 'Long Text',
         field: 'LongDetails',
         minWidth: 250,
         cellRenderer: MatMenuRendererComponent,
         cellStyle: { 'white-space': 'nowrap' },
       },
      {
        headerName: 'Created At',
        field: 'CreatDate',
        minWidth: 150,
        valueGetter: (params: any) => {
          return params.data?.CreatDate
            ? moment(params.data.CreatDate).format(DATE_FORMATS.MOMENT_DATE)
            : '';
        },
      },
      {
        headerName: 'Completion Date',
        field: 'ComplDate',
        minWidth: 150,
        valueGetter: (params: any) => {
          const rawDate = params.data?.ComplDate?.trim?.() || '';
          const isValidDate = rawDate.replace(/0/g, '') !== '';
          return isValidDate
            ? moment(rawDate, 'YYYYMMDDHHmmss').format(DATE_FORMATS.MOMENT_DATE_HOUR_MIN_MIL)
            : '';
        }
      },
      {
        headerName: 'Parts Consumed',
        field: 'PartDetails',
        minWidth: 150,
      },
    ];
  }

  // Fixed order of arguments to match the service call
  getworkOrderListReport(fromDate: string, toDate: string) {
    this.managerService
      .getTerminalOperationWorkOrderCount(this.plantName, fromDate, toDate)
      .subscribe((response: any) => {
        if (response?.d) {
          // this.gridData = response.d.results;
          // Sort data by "Last Updated" (CreatDate) descending order
          this.gridData = response.d.results.sort((a: any, b: any) => {
            const dateA = moment(a.CreatDate, DATE_FORMATS.DATE_SERVER).toDate();
            const dateB = moment(b.CreatDate, DATE_FORMATS.DATE_SERVER).toDate();
            return dateB.getTime() - dateA.getTime();
          });

        }
      });
  }

  // Fixed to pass the 'complete' flag when calling the filter
  onFilterApplied(filter: any) {
    const { startDate, endDate } = filter;
    this.getworkOrderListReport(
      startDate,
      endDate
    );
  }

  onFilterOptionChange(value: string) {
    this.getworkOrderListReport(this.date7DaysAgo, this.todaysDate);
  }

}