import { Component, OnInit } from '@angular/core';
import { ManagerService } from '../../services/manager.service';
import { ActivatedRoute } from '@angular/router';
import moment from 'moment';
import { DATE_FORMATS, General } from '../../shared/enums/common.enums';
import { Subscription } from 'rxjs';
import { CommonUtilitiesService } from '../../shared/services/common-utilities.service';

@Component({
  selector: 'app-terminal-inspection-dashboard',
  templateUrl: './terminal-inspection-dashboard.component.html',
  styleUrl: './terminal-inspection-dashboard.component.scss'
})
export class TerminalInspectionDashboardComponent implements OnInit{

  gridData: any = [];
  selectedRows: any[] = [];
  columnDefs: any;
  griddData: any;
  plantName!: string;
  plantDetails: any = {};
  viewPortHeight: string = General.FiltersGridHeight;
  plantsSubscription!: Subscription;

  constructor(private managerService: ManagerService,
    private route: ActivatedRoute,
    public readonly commonUtils: CommonUtilitiesService){}

  ngOnInit(): void {
    this.setColumnDefs();
    //Using route params from fiori 
    //(component name should be modified, its using for inspection dashboard link on side navbar)
    this.route.params.subscribe(params => {
      this.plantName = params['id'];
      this.getPlantEquipmentDetails();
    });

    if(!this.plantName){
      this.plantsSubscription = this.commonUtils.plantSubject$.subscribe((result: any) => {
        if (result && result.plantInfo) {
          this.plantName = result.plantInfo.Plant1;
          this.getPlantEquipmentDetails();
        }
      });
    }

  }

  getPlantEquipmentDetails(){
    if(this.plantName){
      this.getPlantDetails();
      this.getEquipmentsList();
    }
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
        valueGetter: (params: any) => {
          return params.data?.ERDAT ? moment(params.data.ERDAT).format(DATE_FORMATS.MOMENT_DATE) : '';
        },
        comparator: CommonUtilitiesService.sortingDateComparator
      },
      {
        headerName: "Operations",
        field: "OP_DESC",
      },
      {
        headerName: "Priority",
        field: "Priority",
        cellClass: 'ag-center-aligned-cell',
        headerClass: 'ag-center-aligned-header',
      },
      {
        headerName: "Status",
        field: "Status",
      },
      {
        headerName: "Date Completed",
        field: "CMP_DATE",
        valueGetter: (params: any) => { 
          return this.isDateValid(params.data?.CMP_DATE) ? moment(params.data?.CMP_DATE).format(DATE_FORMATS.MOMENT_DATE) : '';
        },
        comparator: CommonUtilitiesService.sortingDateComparator,
      }
    ]
  }

  getPlantDetails(){
    this.managerService.getTerminalDetails(this.plantName).subscribe((response: any) => {
      if(response.d && response.d.results.length){
        this.plantDetails = response.d.results[0];
        if(this.plantDetails){
          this.plantDetails.Round1 = parseInt(this.plantDetails.Round1)
          this.plantDetails.Round2 = parseInt(this.plantDetails.Round2)
          this.plantDetails.TotWo1 = parseInt(this.plantDetails.TotWo1)
          this.plantDetails.TotWo2 = parseInt(this.plantDetails.TotWo2)
          this.plantDetails.LYRound1 = parseInt(this.plantDetails.LYRound1)
          this.plantDetails.LYRound2 = parseInt(this.plantDetails.LYRound2)
          this.plantDetails.LYTotWo1 = parseInt(this.plantDetails.LYTotWo1)
          this.plantDetails.LYTotWo2 = parseInt(this.plantDetails.LYTotWo2)
        }
      }
    })
  }

  getEquipmentsList(){
    this.managerService.getEquipmentsList(this.plantName).subscribe((response: any) => {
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
