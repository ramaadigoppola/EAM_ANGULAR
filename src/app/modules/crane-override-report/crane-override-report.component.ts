import { Component, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { ManagerService } from '../../services/manager.service';
import moment from 'moment';
import { DATE_FORMATS, General } from '../../shared/enums/common.enums';
 
import { CommonUtilitiesService } from '../../shared/services/common-utilities.service';
import { DatePipe } from '@angular/common';
import { DateTimeService } from '../../shared/services/date-time.service';
import { Equipment } from '../../shared/models/equipment.interface';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';

 
@Component({
  selector: 'app-crane-override-report',
  templateUrl: './crane-override-report.component.html',
  styleUrl: './crane-override-report.component.scss',
  providers: [DatePipe], // Add DatePipe to the providers array
})
export class CreaneOverrideReportComponent implements OnInit {
  plantId = '';
  plantsSubscription!: Subscription;
  gridData: any = [];
  columnDefs: any;
  plantName = '*';
  plantInfo: any;
  equipmentList!: Equipment[];
  craneoverrideForm!: FormGroup;
  viewPortHeight = General.FiltersGridHeight;
  fromRoute: any;
  gridHeaderName: string = 'Crane Override Report';
  endMaxDate!: Date | string;
  startMaxDate!: Date | string;
  isFromManagerCranReport: boolean = false;
  todaysDate: string;
  date7DaysAgo: string;
  durationDays: number;
  currentFilter = {
    equipment: 'ALL',
    startDate: '',
    endDate: '',
  };
  public defaultAllOption: Equipment = {
    __metadata: {
      type: 'Equipment',
      id: 'ALL',
      uri: '',
    },
    EQUNR: 'ALL',
    DESC: 'All',
    EQKTX: 'All',
    SWERK: '',
    TPLNR: '',
    selected: false,
  };

  constructor(private managerService: ManagerService,
    private readonly commonUtilitiesService: CommonUtilitiesService,
    private readonly router: Router,
    private fb: FormBuilder,
    private readonly utils: CommonUtilitiesService) {
    this.endMaxDate = new Date();
    this.startMaxDate = new Date();
    this.todaysDate = moment().format(DATE_FORMATS.DATE_SERVER);
    this.date7DaysAgo = moment()
      .subtract(7, 'days')
      .format(DATE_FORMATS.DATE_SERVER);
    this.durationDays = 180;

  }

  ngOnInit(): void {
    this.fromRoute = this.router.url;
    this.isFromManagerCranReport =
    this.fromRoute === '/managerdashboard/reports/allCraneOverrideListReport';

    if (this.isFromManagerCranReport) {
      this.viewPortHeight = General.ReportsFiltersGridHeight;
      this.gridHeaderName = 'All Crane Override Report';
    }

    this.plantsSubscription =
      this.commonUtilitiesService.plantSubject$.subscribe((result) => {
        if (result && result.plantInfo.Plant1) {
          this.plantId = result.plantInfo?.Plant1;
          this.plantInfo = result.plantInfo;

          this.initializeForm();
          this.setColumnDefs();

          if (!this.isFromManagerCranReport) {
            this.getAllEquipmentData();
          }

          this.currentFilter = {
            equipment: this.isFromManagerCranReport ? '' : 'ALL',
            startDate: this.date7DaysAgo,
            endDate: this.todaysDate,
          };

          this.getCraneOverridesList();
        }
      });
  }

  initializeForm(): void {
    this.craneoverrideForm = this.fb.group({
      equipment: [
        this.isFromManagerCranReport ? null : this.defaultAllOption,
        this.isFromManagerCranReport ? [] : [Validators.required],
      ],
    });

    if (!this.isFromManagerCranReport) {
      this.craneoverrideForm
        .get('equipment')
        ?.valueChanges.subscribe((value) => {
          this.currentFilter.equipment = value?.EQUNR || 'ALL';
        });
    }
  }

  getAllEquipmentData() {
    this.managerService.getEquipment(this.plantId).subscribe((result) => {
      if (result) {
        this.equipmentList = [this.defaultAllOption, ...result];
      }
    });
  }

  // onEquipmentChange(equipment: any): void {
  //   // Update equipment in filter
  //   this.currentFilter = {
  //     ...this.currentFilter,
  //     equipment: equipment?.EQUNR || 'ALL'
  //   };
  // }

  setColumnDefs() {
    this.columnDefs = [
      {
        headerName: 'Plant',
        field: 'Plant',
        hide: this.plantId !== '*',
        minWidth: 250,
        valueGetter: (params: any) =>
          params.data.Plant + ' ' + params.data.Name1,
        cellRenderer: (params: any) =>
          `<b>${params.data.Plant}</b>` + ' - ' + params.data.Name1,
      },
      {
        headerName: 'Crane Override Number',
        field: 'NotifNo',
        minWidth: 200,
        valueGetter: (params: any) => {
          return params.data.NotifNo
            ? params.data.NotifNo.replace(/^0+/, '')
            : '';
        },
      },
      {
        headerName: 'Equipment',
        field: 'Equip_Desc',
        minWidth: 250,
      },
      {
        headerName: 'Date/Time',
        field: 'NotifDateTime',
        valueGetter: (params: any) => {
          return params.data?.NotifDateTime
            ? moment(params.data.NotifDateTime).format(
                DATE_FORMATS.MOMENT_DATE_HOUR_MIN_MIL
              )
            : params.data?.NotifDateTime;
        },
        comparator: CommonUtilitiesService.dateTimeComparator,
      },
      {
        headerName: 'Created By',
        field: 'CreatedBy',
        minWidth: 200,
      },
      {
        headerName: 'Category',
        field: 'CatText',
        minWidth: 200,
      },
      {
        headerName: 'Sub Category',
        field: 'SCatText',
        minWidth: 250,
      },
      {
        headerName: 'Box Number',
        field: 'BadBox',
        minWidth: 200,
      },
      {
        headerName: 'Reason for Override',
        field: 'Reason',
        minWidth: 200,
      },
    ];
  }
  // Created By: YXJ1R (Pallabi)
  // Story: EFEINT2-1318
  // getCraneOverridesList method to get the list data
  getCraneOverridesList() {
    this.managerService
      .getCraneOverrides(
        this.currentFilter.equipment,
        this.plantId,
        this.currentFilter.startDate,
        this.currentFilter.endDate
      )
      .subscribe((response: any) => {
        if (response?.d) {
          this.gridData = response.d.results;
        }
      });
  }

  onFilterApplied(filter: any) {
    // Update the current filter with new dates
    this.currentFilter = {
      ...this.currentFilter,
      startDate: filter.startDate,
      endDate: filter.endDate,
      equipment: filter.equipment, // Now coming from filter component
    };
    // Now make the API call with all current filter values
    this.getCraneOverridesList();
  }

}