import { Component } from '@angular/core';
import moment from 'moment';
import {
  ACTIONS,
  DATE_FORMATS,
  General,
  shiftData,
} from '../../../shared/enums/common.enums';
import { CommonUtilitiesService } from '../../../shared/services/common-utilities.service';
import { Subscription } from 'rxjs';
import { ICellRendererParams } from '@ag-grid-community/core';
import { ButtonStyleEnum } from '../../../shared/components/ns-button/ns-button.interface';
import { PreventiveMaintenanceService } from '../../../services/preventive-maintenance.service';
import { PmCalendarComponent } from '../pm-calender/pm-calendar.component';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { SweetAlertService } from '../../../shared/services/sweet-alert.service';
import { ToasterService } from '../../../shared/services/toaster.service';
import { EquipmentNotification } from '../../../shared/models/pmNotification.interface';
import { Router } from '@angular/router';

@Component({
  selector: 'app-pm-dashboard-list',
  templateUrl: './pm-dashboard-list.component.html',
  styleUrl: './pm-dashboard-list.component.scss',
})
export class PmDashboardListComponent {
  gridData: any = [];
  columnDefs: any;
  viewPortHeight = '210px';
  buttonStyle = ButtonStyleEnum;
  shiftList = shiftData;
  showPMPlannerbtn = true;

  complete = false; // Maintain 'complete' flag as a boolean
  filteredGridData = [];
  plantName = '';

  plantsSubscription!: Subscription;
  selectedTile!: Subscription;
  fromRoute: any;
  todaysDate: string;
  date7DaysFuture: string;

  constructor(private pmService: PreventiveMaintenanceService,
    private readonly commonUtilitiesService: CommonUtilitiesService,
    private sweetAlertService: SweetAlertService,
    private toasterService: ToasterService,
    private readonly router: Router,
    public dialog: MatDialog ) {

    this.todaysDate = moment().format(DATE_FORMATS.DATE_SERVER);
    this.date7DaysFuture = moment().add(7, 'days').format(DATE_FORMATS.DATE_SERVER);

  }

  ngOnInit(): void {
    //Component using from 2 dashboards
    this.fromRoute = this.router.url;

    if (this.fromRoute === '/managerdashboard/pmtracker') {
      this.viewPortHeight = General.ReportsFiltersGridHeight;
      this.showPMPlannerbtn = false;
    }

    this.plantsSubscription =
      this.commonUtilitiesService.plantSubject$.subscribe((result) => {
        if (result && result.plantInfo) {
          this.plantName = result.plantInfo?.Plant1;
        }
      });

    this.setColumnDefs();
    this.filteredGridData = this.gridData; // Initially show all data
    this.getPMTrackerList(this.todaysDate, this.date7DaysFuture);
  }

  setColumnDefs() {
    this.columnDefs = [
      {
        headerName: 'Plant',
        field: 'Plant',
        minWidth: 200,
        hide: this.plantName !== '*',
        valueGetter: (params: any) => {
          return `${params.data?.Plant} - ${params.data?.Name1}`;
        },
      },
      {
        headerName: 'Date',
        field: 'StartDate',
        minWidth: 150,
        valueGetter: (params: any) => {
          return params.data?.StartDate
            ? moment(params.data.StartDate).format(DATE_FORMATS.MOMENT_DATE)
            : '';
        },
        comparator: CommonUtilitiesService.sortingDateComparator,
      },
      {
        headerName: 'Equipment',
        field: 'Equip_Desc',
        minWidth: 250,
      },
      {
        headerName: 'Category',
        field: 'Category',
        minWidth: 170,
      },
      {
        headerName: 'Interval',
        field: 'Interval',
        minWidth: 100,
        valueGetter: (params: any) => {
          if(params.data.Interval){
            const intervalArray = params.data.Interval.split('-');
            return intervalArray.length > 1 ? intervalArray[1]: intervalArray[0];
          }
        }
      },
      {
        headerName: 'Shift',
        field: 'Shift',
        minWidth: 100,
        valueGetter: (params: any) => {
          // Find the matching shift name for the ID
          const shiftItem = this.shiftList.find(
            (item) => item.id === params.data?.Shift
          );
          return shiftItem ? shiftItem.name : params.data?.Shift || '';
        },
      },
      {
        headerName: '',
        field: '',
        minWidth: 60,
        cellRenderer: this.pencilIcon.bind(this),
        hide: !this.showPMPlannerbtn
      },
      {
        headerName: '',
        field: '',
        minWidth: 60,
        cellRenderer: this.deleteIcon.bind(this),
        hide: !this.showPMPlannerbtn
      },
    ];
  }

  pencilIcon(params: ICellRendererParams) {
    const iconHtml = `<i class="fa fa-pencil" style="color: #F4BA05; font-size: 20px; cursor: pointer;" data-action="E"></i>`; // Pencil icon with edit action
    return `<div class="icon-cell">${iconHtml}</div>`;
  }

  deleteIcon(params: ICellRendererParams) {
    const iconHtml = `<i class="fa fa-trash" style="color: #E74C3C; font-size: 20px; cursor: pointer;" data-action="D"></i>`; // Delete icon
    return `<div class="icon-cell">${iconHtml}</div>`;
  }

  // Fixed order of arguments to match the service call
  getPMTrackerList(fromDate: string, toDate: string) {
    this.pmService.getPMTrackerList(this.plantName, fromDate, toDate)
      .subscribe((response: any) => {
        if (response?.d) {
          this.gridData = response.d.results.sort((a: any, b: any) =>{
            const dateA = moment(a.StartDate, DATE_FORMATS.DATE_SERVER, true).toDate().getTime();
            const dateB = moment(b.StartDate, DATE_FORMATS.DATE_SERVER, true).toDate().getTime();
            return dateB - dateA;
          })
        }
      });
  }

  deletePMPlannerData(rowData: EquipmentNotification) {
    // Clone the rowData to avoid direct mutation
    const pmNotification: any = { ...rowData, OprType: 'D' };
    const message = `PM Notification Deleted successfully`;
    this.pmService.createPmNotification(pmNotification).subscribe(() => {
      this.toasterService.showSuccess(message);
      this.getPMTrackerList(this.todaysDate, this.date7DaysFuture);
    });
  }

  deletePMPlanner(rowData: any) {
    const message = `Are you sure you want to delete ${rowData.Equip_Desc}`;
    const confirmDialog = this.sweetAlertService.openConfirmationDialog(
      'Confirmation', message
    );
    confirmDialog.subscribe((result) => {
      if (result === ACTIONS.OK) {
        this.deletePMPlannerData(rowData);
      }
    });
  }

  // Fixed to pass the 'complete' flag when calling the filter
  onFilterApplied(filter: any) {
    const { startDate, endDate } = filter;
    this.todaysDate = startDate;
    this.date7DaysFuture = endDate;
    this.getPMTrackerList(startDate, endDate);
  }

  onFilterOptionChange(value: any) {
    this.getPMTrackerList(this.todaysDate, this.date7DaysFuture);
  }

  addPMPlanner(event?: any) {

    if(!this.showPMPlannerbtn) return; //Blocking actions from - Manager Reports

    const action = event?.event?.target?.getAttribute('data-action');
    if (action === 'D') {
      const rowData = event?.data;
      this.deletePMPlanner(rowData);
    } else {
      const data: any = {
        title: 'Preventive Maintenance Calendar Input',
        action: event?.data ? ACTIONS.UPDATE : ACTIONS.CREATE,
        rowData: event?.data,
      };
      const dialogRef = this.dialog.open(PmCalendarComponent, {
        disableClose: true,
        maxHeight: '100vh',
        width: '35%',
        data: data,
      });
  
      dialogRef.afterClosed().subscribe((result: any) => {
        if (result === ACTIONS.OK) {
          this.getPMTrackerList(this.todaysDate, this.date7DaysFuture);
        }
      });
    }
  }

}
