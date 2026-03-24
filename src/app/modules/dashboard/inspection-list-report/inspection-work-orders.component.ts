import { Component } from '@angular/core';
import { ManagerService } from '../../../services/manager.service';
import moment from 'moment';
import { DATE_FORMATS, General } from '../../../shared/enums/common.enums';
import { CommonUtilitiesService } from '../../../shared/services/common-utilities.service';
import { DatePipe } from '@angular/common';
import { Subscription } from 'rxjs';
import { Router } from '@angular/router';

@Component({
  selector: 'app-inspection-work-orders',
  templateUrl: './inspection-work-orders.component.html',
  styleUrls: ['./inspection-work-orders.component.scss'], // Updated 'styleUrl' to 'styleUrls'
  providers: [DatePipe],
})
export class InspectionWorkOrdersComponent {
  gridData: any = [];
  columnDefs: any;
  viewPortHeight = General.FiltersGridHeight;

  complete = false; // Maintain 'complete' flag as a boolean
  filteredGridData = [];
  filterOpenComplete = true;

  todaysDate: string;
  date7DaysAgo: string;
  plantId = "";
  loginUser = "";
  fromRoute: any;
  gridHeaderName: string = 'Inspection WO List';
  endMaxDate!: Date | string;
  startMaxDate!: Date | string;

  plantsSubscription!: Subscription;

  constructor(private managerService: ManagerService,
    private readonly router: Router,
    private readonly commonUtilitiesService: CommonUtilitiesService) {
    this.todaysDate = moment().format(DATE_FORMATS.DATE_SERVER);
    this.date7DaysAgo = moment().subtract(7, 'days').format(DATE_FORMATS.DATE_SERVER);
    this.endMaxDate = new Date();
    this.startMaxDate = new Date();

  }

  ngOnInit(): void {
     //Component using from 2 dashboards
    this.fromRoute = this.router.url;
    if(this.fromRoute === '/managerdashboard/reports/allInspectionListReport'){
      this.viewPortHeight = General.ReportsFiltersGridHeight;
      this.gridHeaderName = 'All Inspection WO List';
    } 

    this.plantsSubscription = this.commonUtilitiesService.plantSubject$.subscribe((result) => {
      if (result && result.plantInfo) {
        this.plantId = result.plantInfo?.Plant1;
        this.loginUser = result.plantInfo?.IMflag; //EFEINT2- 1354++
      }
    });
    this.setColumnDefs();
    this.filteredGridData = this.gridData; // Initially show all data
    this.getInspectionWorkorders(this.complete, this.date7DaysAgo, this.todaysDate);
  }

  setColumnDefs() {
    this.columnDefs = [
      {
        headerName: 'Plant Name',
        field: 'Plant',
        hide: this.plantId !== '*',
        exportToExcel: true,
        minWidth: 250,
        valueGetter: (params: any) => {
          return `${params.data.Plant} - ${params.data.Name1}`;
        },


      },

      {
        headerName: 'Machine',
        field: 'Equidescr',
        minWidth: 200,
      },
      {
        headerName: 'Inspection WO',
        field: 'Orderid',
        minWidth: 150,
      },
      {
        headerName: 'WO Created Date',
        field: 'CreatDate',
        minWidth: 160,
        valueGetter: (params: any) => {
          return params.data?.CreatDate
            ? moment(params.data.CreatDate).format(DATE_FORMATS.MOMENT_DATE)
            : '';
        },
        comparator: CommonUtilitiesService.sortingDateComparator,
      },
      {
        headerName: 'Operations',
        field: 'Description',
        minWidth: 300,
      },
      {
        headerName: 'Priority',
        field: 'Priority',
        minWidth: 150,
        cellClass: 'ag-center-aligned-cell',
        headerClass: 'ag-center-aligned-header',
        valueGetter: (params: any) => {
          const priorityValue = params.data?.Priority;
          
          if (priorityValue === '*') {
            return "Note";
          }
      
          const priority = priorityValue !== undefined ? parseInt(priorityValue) : '';
      
          if (priority === 1) {
            return "Low";
          } else if (priority === 5) {
            return "High";
          } else if (priority === 999 || priority === 0) {
            return "Note";
          } else {
            return "";
          }
        }
      },
      
      {
        headerName: 'Status',
        field: 'Status',
        minWidth: 150,
      },
      {
        headerName: 'Date Completed',
        field: 'ComplDate',
        minWidth: 160,
        valueGetter: (params: any) => {
          return params.data?.ComplDate && params.data.ComplDate !== '00000000'
            ? moment(params.data.ComplDate).format(DATE_FORMATS.MOMENT_DATE)
            : '';
        },
        comparator: CommonUtilitiesService.sortingDateComparator,
      }
    ];
//    if(this.loginUser !== "M"){
//     this.columnDefs.unshift({
//         headerName: 'Plant',
//         field: 'Plant Name',
//         minWidth: 200,
//         valueGetter: (params: any) =>
//           params.data.Plant + ' ' + params.data.Name1,
//         cellRenderer: (params: any) =>
//           `<b>${params.data.Plant}</b>` + ' - ' + params.data.Name1,
//       }) 
// }
  }

  // Fixed order of arguments to match the service call
  getInspectionWorkorders(complete: boolean, fromDate: string, toDate: string) {
    this.managerService
      .getInspectionWorkorders(this.plantId, complete, fromDate, toDate)
      .subscribe((response: any) => {
        if (response?.d) {
          this.gridData = response.d.results;
        }
      });
  }

  // Fixed to pass the 'complete' flag when calling the filter
  onFilterApplied(filter: any) {
    const { startDate, endDate } = filter;
    this.todaysDate = endDate;
    this.date7DaysAgo = startDate;
    this.getInspectionWorkorders(
      this.complete, // Use the current 'complete' state
      startDate,
      endDate
    );
  }

  onFilterOptionChange(value: string) {
    this.complete = value === '2';
    this.filterOpenComplete = value === '1';
    this.getInspectionWorkorders(this.complete, this.date7DaysAgo, this.todaysDate);
  }
  
}
