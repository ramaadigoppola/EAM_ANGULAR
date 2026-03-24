import { Component, OnInit } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { ManagerService } from '../../../services/manager.service';
import { CommonUtilitiesService } from '../../services/common-utilities.service';
import { ButtonStyleEnum } from '../ns-button/ns-button.interface';
import { Router } from '@angular/router';
import { General } from '../../enums/common.enums';

@Component({
  selector: 'app-plant-locations',
  templateUrl: './plant-locations.component.html',
  styleUrl: './plant-locations.component.scss'
})
export class PlantLocationsComponent implements OnInit {

  columnDefs: any;
  gridData: any = [];
  viewPortHeight: string = '210px';
  gridApi: any;
  plantInfo: any;
  buttonStyle = ButtonStyleEnum;

  constructor(public dialogRef: MatDialogRef<PlantLocationsComponent>,
    private managerService: ManagerService,
    private commonUtilitiesService: CommonUtilitiesService,
    private router: Router
  ){}

  ngOnInit(): void {
    this.setColumnDefs();
    this.getPlantLocationsList();
  }

  setColumnDefs() {
    this.columnDefs = [
      { 
        headerName: 'Plant',
        field: 'Plant1',
        minWidth: 250,
        valueGetter: (params: any) => params.data.Plant1 + ' ' + params.data.Name1,
        cellRenderer: (params: any) => `<b>${params.data.Plant1}</b>` + ' - ' + params.data.Name1,
      },
      {
        headerName: 'Select',
        field: 'select',
        minWidth: 50,
        cellRenderer: 'radioCellRenderer',
        cellRendererParams: {
          onClick: (event: any, data: any) => {
            this.setSelectedItem(event, data);
          }
        }
      },
    ]
  }

  setSelectedItem(event: any, data: any){
    this.plantInfo = data;
  }

  onGridReady(params: any): void {
    this.gridApi = params.api;
    setTimeout(() => {
      const firstNode = params.api.getDisplayedRowAtIndex(0);
      if (firstNode) {
        firstNode.setSelected(true);
        this.plantInfo = firstNode.data;
      }
    }, 200)
  }

  getPlantLocationsList(){
    this.managerService.getPlantLocationsList().subscribe((response: any) => {
      if(response?.d){
        const result = response.d.results;
        this.gridData = result.sort((a: any, b: any) => {
          if(a.Name1 < b.Name1) { return -1; }
          if(a.Name1 > b.Name1) { return 1; }
          return 0;
        })
      }
    })
  }

  onOkayClick(): void {
    if(this.plantInfo){
      this.commonUtilitiesService.plantSubject.next({plantInfo: this.plantInfo});
      this.router.navigate(['/dashboard']);
      this.dialogRef.close();
    }
  }
  
}
