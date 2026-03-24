import { Component, ViewEncapsulation } from '@angular/core';
import { ManagerService } from '../../services/manager.service';
import { Subscription } from 'rxjs';
import { CommonUtilitiesService } from '../../shared/services/common-utilities.service';
import { EquipmentStatusOptions } from '../../shared/models/equipmentStatus.interface';
import { EquipmentSubStatusData } from '../../shared/models/equipmentSubStatu.interface';
import moment from 'moment';
import { DATE_FORMATS, General } from '../../shared/enums/common.enums';
import { Router } from '@angular/router';
import { ButtonStyleEnum } from '../../shared/components/ns-button/ns-button.interface';
import { MatMenuRendererComponent } from '../../shared/utils/MatMenuRendererComponent';

@Component({
  selector: 'app-equipment-status',
  templateUrl: './equipment-status.component.html',
  styleUrl: './equipment-status.component.scss',
  encapsulation: ViewEncapsulation.None,
})
export class EquipmentStatusComponent {
  plantsSubscription!: Subscription;
  plantId = '';
  statusOptions: Array<EquipmentStatusOptions> = [];
  statusSubOptions: Array<EquipmentSubStatusData> = [];
  columnDefs: any;
  gridData: any = [];
  viewPortHeight = General.defaultGridHeight;
  buttonStyle = ButtonStyleEnum;

  columnsToExportRaw = ['REASON'];
  currentUrl = '';
  isEquipmentStatusReport = false;


  constructor(private readonly services: ManagerService,
    private readonly commonUtilitiesService: CommonUtilitiesService,
    private readonly router: Router,
  ) {
  }

  ngOnInit(): void {
    this.currentUrl = this.router.url;
    this.isEquipmentStatusReport = this.currentUrl.includes('equipmentstatusReport');
    this.viewPortHeight = this.currentUrl.includes('measurementsReport')
    ? General.ReportsFiltersGridHeight
    : General.FiltersGridHeight;
    this.setColumnDefs();
    this.plantsSubscription = this.commonUtilitiesService.plantSubject$.subscribe((result) => {
      if (result && result.plantInfo) {
        this.plantId = result.plantInfo?.Plant1;
        this.getEquipmentStatusList(this.plantId);
      }
    });
  }

  getEquipmentStatusList(plantId: string) {
    this.services.equipmentStatusList(plantId).subscribe(response => {
      this.gridData = response.d.results;
    })
  }

  setColumnDefs() {
    this.columnDefs = [
      {
        headerName: 'Plant Name',
        field: 'Plant',
        hide: true,
        rowGroup: this.isEquipmentStatusReport,
        suppressMenu: true,
        suppressColumnsToolPanel: true,
        valueGetter: (params: any) => {
          const werks = params.data?.WERKS || ''; 
          const name1 = params.data?.NAME1 || ''; 
          return werks && name1 ? `${werks} - ${name1}` : ''; 
        },
        exportValueGetter: (params: any) => {
          const werks = params.data?.WERKS || ''; 
          const name1 = params.data?.NAME1 || ''; 
          return werks && name1 ? `${werks} - ${name1}` : ''; 
        },
        exportToExcel: this.isEquipmentStatusReport,
      },
      {
        headerName: 'Plant Name',
        field: 'Plant',
        minWidth: 300,
        hide: !this.isEquipmentStatusReport,
        suppressMenu: !this.isEquipmentStatusReport,
        suppressColumnsToolPanel: !this.isEquipmentStatusReport,
        cellRenderer: (params: any) => {
          const color = this.getColor(params.data?.STATUS);
          return `<i class="fa-solid fa-circle icon" style="color: ${color}; margin-right: 5px;"></i>${params.data?.WERKS} - ${params.data?.NAME1}`;
        },
        exportToExcel: false,
      },
      {
        headerName: 'Equipment',
        field: 'EQKTX',
        minWidth: 180,
      },
      {
        headerName: 'Status',
        field: 'STATUSTXT',
        minWidth: 100,
        cellStyle: (params: any) => {
          if (this.isEquipmentStatusReport) {
            return null;
          }
          return params.data?.STATUS === 'AVLB'
            ? { color: '#279027' }
            : { color: '#e50606' };
        },
      },
      {
        headerName: 'Work Order',
        field: 'AUFNR',
        hide: this.isEquipmentStatusReport,
        suppressMenu: this.isEquipmentStatusReport,
        suppressColumnsToolPanel: this.isEquipmentStatusReport,
        minWidth: 150,
        cellRenderer: (params: any) => {
          return params.value
            ? `<span 
               class="work-order-link"
               data-action="backdateInvalid"
               data-id="${params.value}">
               ${params.value}
             </span>`
            : '';
        },
        onCellClicked: (event: any) => {
          if (event.value) {
            this.navigateToWorkOrderSummary(event.value);
          }
        },
      },
      {
        headerName: 'Waiting Status',
        field: 'SUBTXT',
        minWidth: 250,
        autoHeight: true,
        cellStyle: (params: any) => {
          if (this.isEquipmentStatusReport) {
            return null;
          }
          return {
            color: params.data?.STATUS === 'AVLB' ? '#279027' : '#e50606',
            whiteSpace: 'normal',
            wordBreak: 'break-word',
            overflowWrap: 'break-word',
          };
        },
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
        cellStyle: (params: any) => {
          if (this.isEquipmentStatusReport) {
            return null;
          }
          return params.data?.STATUS === 'AVLB'
            ? { color: '#279027' }
            : { color: '#e50606' };
        },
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
        cellStyle: (params: any) => {
          if (this.isEquipmentStatusReport) {
            return null;
          }
          return params.data?.STATUS === 'AVLB'
            ? { color: '#279027' }
            : { color: '#e50606' };
        },
      },
      {
        headerName: 'Reason',
        field: 'LONGTXT',
        cellRenderer: MatMenuRendererComponent,
        cellStyle: { 'white-space': 'nowrap' },
        minWidth: 270,
      },
      {
        headerName: '',
        pinned: 'right',
        hide: this.isEquipmentStatusReport,
        suppressMenu: this.isEquipmentStatusReport,
        suppressColumnsToolPanel: this.isEquipmentStatusReport,
        cellRenderer: (params: any) => {
          return `
         <button class="btn btn-warning btn-sm action-btn" data-id="${params.data.id}">Status Update</button>
          <button class="btn btn-warning btn-sm action-btn" data-action="backdateValid" data-id="${params.data.id}">Backdate Status</button>
        `;
        },
        minWidth: 260,
      }
    ];
  }

  getColor(status: string): string {
    return status === 'AVLB' ? '#279027' : '#e50606';
  }

  navigateToWorkOrderSummary(orderId: string) {
    this.router.navigate(['/workorder/summary'], {
      state: { workorderNo: orderId }
    });
  }

  onRowClick(event: any): void {
    if (!this.isEquipmentStatusReport) {
      const action = event.event.target?.getAttribute('data-action');
      if (action === "backdateInvalid") return;
      if (action === 'backdateValid') {
        this.router.navigate(['/equipmentstatus/update'], {
          state: { equipmentStatus: event.data, isBackDateEvent: true }
        });
      }
      else
        this.router.navigate(['/equipmentstatus/update'], {
          state: { equipmentStatus: event.data, isBackDateEvent: false }
        });
    }
  }

  ngOnDestroy() {
    if (this.plantsSubscription) {
      this.plantsSubscription.unsubscribe();
    }
  }
}
