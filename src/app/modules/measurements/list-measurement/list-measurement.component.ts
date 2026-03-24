import { Component } from '@angular/core';
import { Subscription } from 'rxjs';
import { CommonUtilitiesService } from '../../../shared/services/common-utilities.service';
import { ManagerService } from '../../../services/manager.service';
import { Router } from '@angular/router';
import { isToday } from 'date-fns';
import { MeasurementEquipment } from '../../../shared/models/measurements.interface';
import moment from 'moment';
import { General } from '../../../shared/enums/common.enums';

@Component({
  selector: 'app-list-measurement',
  templateUrl: './list-measurement.component.html',
  styleUrl: './list-measurement.component.scss'
})
export class ListMeasurementComponent {

  measurements: any;
  plantsSubscription!: Subscription;
  plantId = "";
  columnDefs!: any;
  gridData: MeasurementEquipment[] = [];
  viewPortHeight = General.defaultGridHeight;
  currentUrl = '';
  isMeasurementViewReport = false;

  constructor(private readonly commonUtilitiesService: CommonUtilitiesService,
    private readonly managerService: ManagerService,
    private readonly router: Router) { }

  ngOnInit(): void {
    this.currentUrl = this.router.url;
    this.viewPortHeight =
      this.currentUrl === 'managerdashboard/measurementsReport'
        ? General.ReportsFiltersGridHeight
        : General.FiltersGridHeight;

    this.plantsSubscription = this.commonUtilitiesService.plantSubject$.subscribe((result) => {
      if (result && result?.plantInfo) {
        this.plantId = result.plantInfo?.Plant1;
        this.getMasurementsList();
      }
    });
    this.isMeasurementViewReport = this.currentUrl.includes('measurementsReport');
  }

  getMasurementsList() {
    this.managerService.getMeasurementList(this.plantId).subscribe(res => {
      if (res?.results?.length > 0) {
        this.gridData = res.results;
        this.setColumnDefs();
      }
    })
  }

  setColumnDefs() {

    this.columnDefs = [
      {
        headerName: 'Plant Name',
        field: 'Plant',
        rowGroup: this.isMeasurementViewReport,
        hide: true, 
        suppressMenu: true,
        suppressColumnsToolPanel: true,
        valueGetter: (params: any) => {
          return `${params.data.Plant} - ${params.data.Name1}`;
        },
        exportToExcel: false,
      },
      {
        headerName: 'Plant Name',
        field: 'Plant',
        minWidth: 300,
        hide: !this.isMeasurementViewReport,
        suppressMenu: !this.isMeasurementViewReport,
        suppressColumnsToolPanel: !this.isMeasurementViewReport,
        cellRenderer: (params: any) => {
          const color = this.getColor(params.data.LastCaptDateTime);
          return `
            <i class="fa-solid fa-circle icon" style="color: ${color}; margin-right: 5px;"></i>
            ${params.data.Plant} - ${params.data.Name1}
          `;
        },
        exportToExcel: false ,
      },
      {
        headerName: 'Plant Name',
        field: 'Plant',
        hide: true,
        suppressMenu: true,
        suppressColumnsToolPanel: true,
        minWidth: 250,
        valueGetter: (params: any) => {
          return `${params.data.Plant} - ${params.data.Name1}`;
        },
        exportValueGetter: (params: any) => {
          // Ensure the export includes both fields
          return `${params.data.Plant} - ${params.data.Name1}`;
        },
        exportToExcel: this.isMeasurementViewReport,
      },
      {
        headerName: 'Equipment',
        field: 'EquipDescr',
        minWidth: 380,
        cellRenderer: (params: any) => {
          const color = this.getColor(params.data?.LastCaptDateTime);
          const equipDescr = params.data?.EquipDescr ? params.data.EquipDescr : params.data.EquipDesc;
          return this.isMeasurementViewReport
            ? `${equipDescr}`
            : `<i class="fa-solid fa-circle icon" style="color: ${color}; margin-right: 5px;"></i> ${equipDescr}`;
        }
      },
      {
        headerName: 'Last Captured',
        field: 'LastCaptDateTime',
        minWidth: 300,
        valueGetter: (params: any) => {
          return params.data?.LastCaptDateTime ? this.getFormattedCreatedByDateTime(params.data.LastCaptDateTime) : '--';
        },
        comparator: this.dateTimeComparator,
      },
      {
        headerName: 'Engine Hours',
        field: 'LastReading',
        hide: this.isMeasurementViewReport,
        suppressMenu: this.isMeasurementViewReport,
        suppressColumnsToolPanel: this.isMeasurementViewReport,
        minWidth: 300,
        exportToExcel: !this.isMeasurementViewReport,
        valueGetter: (params: any) => {
          return params.data?.LastReading ? params.data.LastReading : '--';
        }
      },
    ]
  }

  selectHandler(event: any) {
    if (!this.currentUrl.includes('measurementsReport')) {
      this.router.navigate(['/measurements/update'], {
        state: {
          measurementsData: event.data,
          measurementList: this.gridData,
        }
      });
    }
  }

  getColor(lastCaptDateTime: string) {
    const match = lastCaptDateTime?.match(/\/Date\((\d+)\)\//);
    return !match || isNaN(+match[1]) ? '#e30202' : isToday(new Date(+match[1])) ? '#4F772C' : '#e30202';
  }

  getFormattedCreatedByDateTime(date: string) {
    return this.commonUtilitiesService.getFormattedDate(date);
  }

  dateTimeComparator(date1: any, date2: any): number {
    const date1Moment = moment(date1, 'MM/DD/YYYY | HH:mm', true);
    const date2Moment = moment(date2, 'MM/DD/YYYY | HH:mm', true);
    const date1Valid = date1Moment.isValid() ? date1Moment.toDate() : null;
    const date2Valid = date2Moment.isValid() ? date2Moment.toDate() : null;
    if (!date1Valid && !date2Valid) {
      return 0;
    }
    if (!date1Valid) return -1;
    if (!date2Valid) return 1;
    return date1Valid.getTime() - date2Valid.getTime();
  }

  ngOnDestroy(): void {
    this.plantsSubscription?.unsubscribe();
  }

}
