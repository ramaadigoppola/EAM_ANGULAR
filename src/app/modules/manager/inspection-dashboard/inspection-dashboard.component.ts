import { Component, OnInit } from '@angular/core';
import { ManagerService } from '../../../services/manager.service';
import moment from 'moment';
import { DATE_FORMATS, General } from '../../../shared/enums/common.enums';
import { MatDialog } from '@angular/material/dialog';
import { EquipmentsListComponent } from '../equipments-list/equipments-list.component';

@Component({
  selector: 'app-inspection-dashboard',
  templateUrl: './inspection-dashboard.component.html',
  styleUrl: './inspection-dashboard.component.scss',
})
export class InspectionDashboardComponent implements OnInit {
  
  gridData: any = [];
  selectedRows: any[] = [];
  columnDefs: any;
  plantDesc!: string;

  constructor(private managerService: ManagerService,
    public dialog: MatDialog) {}

  ngOnInit(): void {
    this.setColumnDefs();
    this.getTerminalsList();
  }

  setColumnDefs() {
    this.columnDefs = [
      {
        headerName: 'Plant',
        field: 'Plant',
        minWidth: 200,
        valueGetter: (params: any) => params.data.Plant + ' ' + params.data.Name1,
        cellRenderer: (params: any) => `<b>${params.data.Plant}</b>` + ' - ' + params.data.Name1,
      },
      {
        headerName: 'Round 1 WO Count',
        field: 'TotWo1',
        cellClass: 'ag-center-aligned-cell',
        headerClass: 'ag-center-aligned-header',
        minWidth: 200,
        valueGetter: (params: any) => {
          return parseInt(params.data.TotWo1);
        },
      },
      {
        headerName: 'Round 1',
        field: 'Round1',
        headerClass: 'ag-center-aligned-header',
        cellClass: 'ag-center-aligned-cell',
        valueGetter: (params: any) => {
          return parseInt(params.data.Round1);
        },
      },
      {
        headerName: 'Round 2 WO Count',
        field: 'TotWo2',
        cellClass: 'ag-center-aligned-cell',
        headerClass: 'ag-center-aligned-header',
        minWidth: 200,
        valueGetter: (params: any) => {
          return parseInt(params.data.TotWo2);
        },
      },
      {
        headerName: 'Round 2',
        field: 'Round2',
        cellClass: 'ag-center-aligned-cell',
        headerClass: 'ag-center-aligned-header',
        valueGetter: (params: any) => {
          return parseInt(params.data.Round2);
        },
      },
      // {
      //   headerName: 'LY Round 1 WO',
      //   field: 'LYTotWo1',
      //   filter: 'agNumberColumnFilter',
      //   cellClass: 'ag-center-aligned-cell',
      //   valueGetter: (params: any) => {
      //     return parseInt(params.data.LYTotWo1);
      //   },
      // },
      {
        headerName: 'LY Round 1',
        field: 'LYRound1',
        cellClass: 'ag-center-aligned-cell',
        headerClass: 'ag-center-aligned-header',
        valueGetter: (params: any) => {
          return parseInt(params.data.LYRound1);
        },
      },
      // {
      //   headerName: 'LY Round 2 WO',
      //   field: 'LYTotWo2',
      //   filter: 'agNumberColumnFilter',
      //   cellClass: 'ag-center-aligned-cell',
      //   valueGetter: (params: any) => {
      //     return parseInt(params.data.LYTotWo2);
      //   },
      // },
      {
        headerName: 'LY Round 2',
        field: 'LYRound2',
        cellClass: 'ag-center-aligned-cell',
        headerClass: 'ag-center-aligned-header',
        valueGetter: (params: any) => {
          return parseInt(params.data.LYRound2);
        },
      },
    ];
  }

  getTerminalsList() {
    this.managerService.getTerminalsList().subscribe((response: any) => {
      if (response?.d) {
        this.gridData = response.d.results;
      }
    });
  }

  onRowClicked(event: any) {
    const dialogRef = this.dialog.open(EquipmentsListComponent, {
      disableClose: true,
      maxHeight: '100vh',
      width: '90%',
      data: event?.data,
    });

    dialogRef.afterClosed().subscribe((result) => {
      console.log(`Dialog result: ${result}`);
    });
  }
}
