import { Component, Inject, OnInit } from '@angular/core';
import { ManagerService } from '../../../services/manager.service';
import moment from 'moment';
import { DATE_FORMATS, General } from '../../../shared/enums/common.enums';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'app-equipments-list',
  templateUrl: './equipments-list.component.html',
  styleUrl: './equipments-list.component.scss'
})
export class EquipmentsListComponent implements OnInit {

  columnDefs: any;
  gridData: any = [];
  viewPortHeight: string = '260px';
  plantName: string = '';

  constructor(private managerService: ManagerService,
    public dialogRef: MatDialogRef<EquipmentsListComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any){
      this.plantName = `${data.Plant} - ${data.Name1}`;
  }

  ngOnInit(): void {
    this.setColumnDefs();
    this.getEquipmentsList(this.data?.Plant);
  }

  onClose(): void {
    this.dialogRef.close();
  }

  setColumnDefs() {
    this.columnDefs = [
      { 
        field: "EQKTX",
        rowGroup: true,
        hide: true,
      },
      { 
        field: "EQKTX",
        headerName: "Equipment",
        minWidth: 220,
      },
      {
        headerName: "Inspection WO",
        field: "AUFNR",
      },
      {
        headerName: "WO Created Date",
        field: "ERDAT",
        minWidth: 165,
        valueGetter: (params: any) => {
          return params.data?.ERDAT ? moment(params.data.ERDAT).format(DATE_FORMATS.MOMENT_DATE) : params.data?.ERDAT;
        },
      },
      {
        headerName: "Operations",
        field: "OP_DESC",
      },
      {
        headerName: "Priority",
        field: "Priority",
        minWidth: 120,
        cellClass: 'ag-center-aligned-cell',
        headerClass: 'ag-center-aligned-header',
      },
      {
        headerName: "Status",
        field: "Status",
        minWidth: 120,
      },
      {
        headerName: "Date Completed",
        field: "CMP_DATE",
        minWidth: 170,
        valueGetter: (params: any) => { 
          return this.isDateValid(params.data?.CMP_DATE) ? moment(params.data?.CMP_DATE).format(DATE_FORMATS.MOMENT_DATE) : '';
        }
      }
    ]
  }

  getEquipmentsList(plantName: string){
    this.managerService.getEquipmentsList(plantName).subscribe((response: any) => {
      if(response?.d){
        const result = response.d.results;
        let finalResult: any[] = [];
        result.forEach((element: any) => {
          if(element.IWOEqpDetailSet?.results?.length){
            let childs = element.IWOEqpDetailSet?.results;
            childs.forEach((child: any) => {
              const { IWOEqpDetailSet, ...rest } = element;
              child.header = { ...rest };
            });
            finalResult = [...finalResult, ...childs];
          }
        });
        finalResult.forEach(item => {
          if(item.Priority === '999') item.Priority = 0;
        })
        this.gridData = finalResult;
      }
    })
  }


  isDateValid(dateStr: any) {
    const date = new Date(dateStr);
    return date instanceof Date && !isNaN(date.getTime());
  }



}
