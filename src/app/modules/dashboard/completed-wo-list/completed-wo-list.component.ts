import { Component } from '@angular/core';
import { Subscription } from 'rxjs';
import { ManagerService } from '../../../services/manager.service';
import { CommonUtilitiesService } from '../../../shared/services/common-utilities.service';
import { format, subDays } from 'date-fns';
import { DATE_FORMATS, General } from '../../../shared/enums/common.enums';
import moment from 'moment';
import { FormControlTypeEnum } from '../../../shared/components/ns-form-control/form-control-type.enum';
import { ButtonStyleEnum } from '../../../shared/components/ns-button/ns-button.interface';
import { Router } from '@angular/router';

@Component({
  selector: 'app-completed-wo-list',
  templateUrl: './completed-wo-list.component.html',
  styleUrl: './completed-wo-list.component.scss'
})

export class CompletedWoListComponent {

  fromDate = format(subDays(new Date(), 7), DATE_FORMATS.DATE_NUMBER);
  toDate = format(new Date(), DATE_FORMATS.DATE_NUMBER);

  plantId = '';
  loginUser = '';

  plantsSubscription!: Subscription;
  columnDefs!: any;
  gridData: any = [];
  viewPortHeight = General.FiltersGridHeight;
  CONTROL_TYPE = FormControlTypeEnum;
  buttonStyle = ButtonStyleEnum;
  fromRoute: any;
  showFilters: boolean = true; 

  gridHeaderName: string = 'Completed Work Order List';

  constructor(private readonly managerService: ManagerService,
    private readonly commonUtilitiesService: CommonUtilitiesService,
    private readonly router: Router) { }

  ngOnInit(): void {

    //Component using from 2 dashboards
    this.fromRoute = this.router.url;

    if(this.fromRoute === '/managerdashboard/reports/allcompletedwo'){
      this.viewPortHeight = General.ReportsFiltersGridHeight;
    } 
    else if(this.fromRoute === '/managerdashboard/reports/completedwo24hrs'){
      this.fromDate = format(subDays(new Date(), 1), DATE_FORMATS.DATE_NUMBER);
      this.gridHeaderName = 'Completed WO List for Yesterday';
      this.viewPortHeight = General.ReportsGridHeight;
      this.showFilters = false; //Hiding filters for last 24 hrs report
    }

    this.plantsSubscription = this.commonUtilitiesService.plantSubject$.subscribe((result) => {
      if (result && result.plantInfo.Plant1) {
        this.plantId = result.plantInfo?.Plant1;
        this.loginUser = result.plantInfo?.IMflag; 
        this.setColumnDefs();
        this.CompleteWOCount();
      }
    });

  }

  getCompleteWO(filter: any) {
    const { startDate, endDate } = filter;
    this.fromDate = startDate;
    this.toDate = endDate;
    this.CompleteWOCount();
  }

  CompleteWOCount() {
    this.managerService
      .getTerminalCompleteWorkOrderCount(
        this.plantId,
        this.fromDate,
        this.toDate,
        false,
        !this.showFilters
      )
      .subscribe((response: any) => {
        if (response?.d) {
          this.gridData = response?.d?.results;
        }
      });
  }

  isInspectionBackground(params: any) {
    return this.loginUser !== 'I' && params.data?.ActivityType === '027'
      ? { backgroundColor: '#9433ff36' }
      : null;
  }

  setColumnDefs() {
    this.columnDefs = [
      {
        headerName: 'Plant Name',
        field: 'Plant',
        hide: this.plantId !== '*',
        exportToExcel: true,
        minWidth: 250,
        cellStyle: (params: any) => this.isInspectionBackground(params),
        valueGetter: (params: any) => {
          return `${params.data.Plant} - ${params.data.Name1}`;
        },
      },
      {
        headerName: 'Equipment',
        field: 'SuperiorEquip',
        minWidth: 250,
        valueGetter: (params: any) => {
          return params.data?.SuperiorEquip ? params.data.SuperiorEquip : params.data.Equidescr;
        },
        cellStyle: (params: any) => this.isInspectionBackground(params),
      },
      {
        headerName: 'Work Order Type',
        field: 'WoType',
        minWidth: 160,
        cellStyle: (params: any) => this.isInspectionBackground(params),
      },
      {
        headerName: 'Work Order ID',
        field: 'OrderId',
        minWidth: 150,
        cellStyle: (params: any) => this.isInspectionBackground(params),
      },
      {
        headerName: 'Equipment Hours',
        field: 'EqpReading',
        minWidth: 150,
        hide: true,
        exportToExcel: true,
      },
      {
        headerName: 'Created By',
        field: 'CreatedByName',
        minWidth: 200,
        cellStyle: (params: any) => this.isInspectionBackground(params),
      },
      {
        headerName: 'WO Status',
        field: 'WOStatus',
        cellStyle: (params: any) => this.isInspectionBackground(params),
      },
      {
        headerName: 'Created On',
        field: 'CreatedDateTime',
        minWidth: 160,
        valueGetter: (params: any) => {
          return params.data?.CreatedDateTime
            ? moment(params.data.CreatedDateTime).format(
                DATE_FORMATS.MOMENT_DATE
              )
            : '';
        },
        cellStyle: (params: any) => this.isInspectionBackground(params),
        comparator: CommonUtilitiesService.sortingDateComparator,
      },
      {
        headerName: 'Basic Start - End Date',
        field: 'CombinedPeriod',
        minWidth: 220,
        valueGetter: (params: any) => {
          const start = params.data?.BasicStartDate
            ? moment(params.data.BasicStartDate).format(
                DATE_FORMATS.MOMENT_DATE
              )
            : '';
          const end = params.data?.BasicFinishDate
            ? moment(params.data.BasicFinishDate).format(
                DATE_FORMATS.MOMENT_DATE
              )
            : '';
          return start && end ? `${start} - ${end}` : start || end;
        },
        cellStyle: (params: any) => this.isInspectionBackground(params),
      },
      {
        headerName: 'Completed On',
        field: 'CompDateTime',
        minWidth: 180,
        hide: this.plantId !== '*',
        exportToExcel: this.plantId === '*',
        cellStyle: (params: any) => this.isInspectionBackground(params),
        valueGetter: (params: any) => {
          return params.data?.CompDateTime ? moment(params.data.CompDateTime, "YYYYMMDDHHmmss").format("MM/DD/YYYY HH:mm") : '';
        },
        comparator: CommonUtilitiesService.dateTimeComparator,
      },
      {
        headerName: 'Total Actual Hours',
        field: 'TotalHours',
        minWidth: 180,
        cellStyle: (params: any) => this.isInspectionBackground(params),
      },
      {
        headerName: 'Machine Total Down Time',
        field: 'TotalDownTime',
        minWidth: 210,
        hide: true,
        exportToExcel: true
      },
      {
        headerName: 'Description',
        field: 'Shorttext',
        minWidth: 350,
        cellStyle: (params: any) => this.isInspectionBackground(params),
      },
      // future implementation Byron asked to add a column and hide it.
      // {
      //   headerName: 'Completed On',
      //   field: 'CreatedDateTime',
      //   minWidth: 160,
      //   valueGetter: (params: any) => {
      //     return params.data?.CreatedDateTime
      //       ? moment(params.data.CreatedDateTime).format(
      //         DATE_FORMATS.MOMENT_DATE
      //       )
      //       : '';
      //   },
      // },
    ];
  }

  onRowClick(event: any): void {
    if(this.plantId === '*') return;
    const workorderNo = event.data.OrderId;
    this.router.navigate(['/workorder/summary'], {
      state: { workorderNo: workorderNo, isWOComplete: true },
    });
  }

  ngOnDestroy() {
    this.plantsSubscription.unsubscribe();
  }
  
}
