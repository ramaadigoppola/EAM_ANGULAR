import { Component } from '@angular/core';
import { ManagerService } from '../../../services/manager.service';
import moment from 'moment';
import { DATE_FORMATS, General } from '../../../shared/enums/common.enums';
import { CommonUtilitiesService } from '../../../shared/services/common-utilities.service';
import { DatePipe } from '@angular/common';
import { Subscription } from 'rxjs';
import { LongTextToggleComponent } from '../../../shared/components/row-group/long-text-toggle.component';
import _ from 'lodash';
import { ColumnDef } from '../../../shared/models/FECommon.interface';
import { Router } from '@angular/router';

@Component({
  selector: 'app-equip-status-hrbyhr',
  templateUrl: './equip-status-hrbyhr.component.html',
  styleUrl: './equip-status-hrbyhr.component.scss',
  providers: [DatePipe],
})
export class EquipmentStatusHRByHRComponent {
  gridData: any = [];
  oArray: any = [];
  columnDefs: any;
  viewPortHeight = General.FiltersGridHeight;
  complete = false; // Maintain 'complete' flag as a boolean
  filteredGridData = [];
  filterOpenComplete = true;
  todaysDate: string;
  date7DaysAgo: string;
  plantId = '';
  loginUser = '';
  filterstartDateClone: any;
  filterStartDate: any = moment().subtract(7, 'days').startOf('day').toDate();
  filterEndDate: any = moment().set({ hour: 23, minute: 59, second: 0, millisecond: 0 }).toDate();
  oFromDate: string = '';
  oToDate: string = '';

  plantsSubscription!: Subscription;
  fromRoute: any;

  startMaxDate!: Date | string;
  endMaxDate!: Date | string;

  constructor(private managerService: ManagerService,
    private readonly router: Router,
    private readonly commonUtilitiesService: CommonUtilitiesService) {

    this.todaysDate = moment().format(DATE_FORMATS.DATE_SERVER);
    this.date7DaysAgo = moment().subtract(7, 'days').format(DATE_FORMATS.DATE_SERVER);
    
    this.startMaxDate = new Date();
    this.endMaxDate = new Date();
    
  }

  ngOnInit(): void {

    //Component using from 2 dashboards
    this.fromRoute = this.router.url;
    if (this.fromRoute === '/managerdashboard/reports/managerequipmentStatusHourbyhour') {
      this.viewPortHeight = General.ReportsFiltersGridHeight;
    }

    this.plantsSubscription =
      this.commonUtilitiesService.plantSubject$.subscribe((result) => {
        if (result && result.plantInfo) {
          this.plantId = result.plantInfo?.Plant1;
          this.loginUser = result.plantInfo?.IMflag; //EFEINT2- 1354++
        }
      });
    //this.setColumnDefs();
    this.filteredGridData = this.gridData; // Initially show all data
    this.getEquipmentTracker(this.date7DaysAgo, this.todaysDate);
  }

  setColumnDefs() {
    this.columnDefs = [
      {
        headerName: 'Plant',
        field: 'Plant',
        hide: this.plantId !== '*',
        exportToExcel: true,
        minWidth: 250,
        pinned:'left',
        valueGetter: (params: any) => {
          return `${params.data?.WERKS} - ${params.data?.NAME1}`;
        },
      },
      {
        headerName: 'Equipment',
        field: 'EQKTX',
        minWidth: 200,
        pinned:'left'
      },
    ];
    this.filterstartDateClone = _.cloneDeep(
      moment(this.filterStartDate).startOf('day').toDate()
    );
    this.filterstartDateClone = moment(
      new Date(
        this.filterstartDateClone.setDate(
          this.filterstartDateClone.getDate() - 1
        )
      )
    ).format(DATE_FORMATS.MOMENT_DATE);
    while (this.filterStartDate.getTime() < this.filterEndDate.getTime()) {
      let oHours = new Date(this.filterStartDate).getHours().toString();
      if (oHours.length === 1) {
        oHours = '0' + oHours;
      }
      let oMinutes = new Date(this.filterStartDate).getMinutes().toString();
      if (oMinutes.length === 1) {
        oMinutes = oMinutes + '0';
      }

      if (this.filterstartDateClone !== moment(this.filterStartDate).format(DATE_FORMATS.MOMENT_DATE)) {
        this.columnDefs.push({
          headerName:
            this.filterstartDateClone ===
            moment(this.filterStartDate).format(DATE_FORMATS.MOMENT_DATE)
              ? ''
              : moment(this.filterStartDate).format(DATE_FORMATS.MOMENT_DATE),
          children: [
            {
              headerName: oHours + oMinutes,
              field: this.filterStartDate.toString(),
              minWidth:100,
              valueFormatter: (params: any) => {
                return params.value?.length > 0
                  ? params.value.split(';')[0]
                  : '';
              },
              tooltipValueGetter: (params: any) => {
                return params.value?.length > 0
                  ? params.value.split(';')[1]
                  : '';
              },
              cellStyle: (params: any) => {
                const rowData = params.value;
                if(rowData === ''){
                  return { backgroundColor: 'green' };
                } 
                else if(rowData){
                  const oVal = rowData[0]?.toUpperCase();
									if (oVal === "B" || oVal === "C" || oVal === "D" || oVal === "P") {
										return { color: 'black', backgroundColor: 'red' };
									}
									else if (oVal === "L") {
										return { color: 'black', backgroundColor: '#ffff0069' };
									} else {
                    return { backgroundColor: '#fffff' };
                  }
                } 
                else {
                  return { backgroundColor: '#fffff' };
                }
              },
            },
          ],
        });
        this.filterstartDateClone = moment(this.filterStartDate).format(
          DATE_FORMATS.MOMENT_DATE
        );
      } else {
        this.columnDefs[this.columnDefs.length - 1].children.push({
          headerName: oHours + oMinutes,
          field: this.filterStartDate.toString(),
          minWidth: 100,
          valueFormatter: (params: any) => {
            return params.value?.length > 0 ? params.value.split(';')[0] : '';
          },
          tooltipValueGetter: (params: any) => {
            return params.value?.length > 0 ? params.value.split(';')[1] : '';
          },
          cellStyle: (params: any) => {
            const rowData = params.value;
            if (rowData === '') {
              return { backgroundColor: 'green' };
            } 
            else if (rowData) {
              const oVal = rowData[0]?.toUpperCase();
              if (oVal === 'B' || oVal === 'C' || oVal === 'D' || oVal === 'P') {
                return { color: 'black', backgroundColor: 'red' };
              } else if (oVal === 'L') {
                return { color: 'black', backgroundColor: '#ffff0069' };
              } else {
                return { backgroundColor: '#fffff' };
              }
            } 
            else {
              return { backgroundColor: '#fffff' };
            }
          },
        });
      }
      this.filterStartDate = new Date(
        this.filterStartDate.getTime() + 15 * 60 * 1000
      );
    }
  }

  //  Fixed order of arguments to match the service call
  getEquipmentTracker(fromDate: string, toDate: string) {
    this.oFromDate = fromDate;
    this.oToDate = toDate;
    this.managerService
      .getEquipmentStatusTracker(this.plantId, fromDate, toDate)
      .subscribe((response: any) => {
          this.processEquipmentTracker(response?.d?.results);
          this.setColumnDefs();
      });
  }

  processEquipmentTracker(trackerData: any){
    if (trackerData) {
      //Dynamic Data generation
      for (let ele of trackerData) {
        if (ele.EqpstsItmSet.results.length > 0) {
          for (let element of ele.EqpstsItmSet.results) {
            let oEndYear = parseInt(this.oToDate.substring(0, 4), 10),
              oEndMonth = parseInt(this.oToDate.substring(4, 6), 10) - 1,
              oEndDay = parseInt(this.oToDate.substring(6, 8), 10),
              ostartYear = parseInt(this.oFromDate.substring(0, 4), 10),
              oStartMonth =
                parseInt(this.oFromDate.substring(4, 6), 10) - 1,
              oStartDay = parseInt(this.oFromDate.substring(6, 8), 10),
              oStartDate = new Date(
                new Date(ostartYear, oStartMonth, oStartDay).setHours(
                  0,
                  0,
                  0,
                  0
                )
              ),
              oEndDate = new Date(
                new Date(oEndYear, oEndMonth, oEndDay).setHours(
                  23,
                  59,
                  59,
                  0
                )
              );

            if (element.ENDDTTIME === null) {
              element.ENDDTTIME = new Date(
                new Date().getFullYear(),
                new Date().getMonth(),
                new Date().getDate(),
                new Date().getHours(),
                new Date().getMinutes(),
                0,
                0
              );
            } else if (typeof element.ENDDTTIME === 'string') {
              element.ENDDTTIME = parseInt(
                element.ENDDTTIME.replace('/Date(', '').replace(')/', ''),
                10
              );
            }

            if (
              element.BEGDTTIME !== null &&
              typeof element.BEGDTTIME === 'string'
            ) {
              element.BEGDTTIME = new Date(
                parseInt(
                  element.BEGDTTIME.replace('/Date(', '').replace(')/', ''),
                  10
                )
              );
            }

            if (element.BEGDTTIME.getTime() <= oEndDate.getTime()) {
              element.ENDDTTIME = new Date(
                Math.round(element.ENDDTTIME / 9e5) * 9e5
              );
              if (
                element.BEGDTTIME.getTime() <
                new Date(
                  new Date(ostartYear, oStartMonth, oStartDay)
                ).getTime()
              ) {
                element.BEGDTTIME = oStartDate;
              }
              let oDate = new Date(
                  Math.round(element.BEGDTTIME / 9e5) * 9e5
                ),
                obj: any = {};
              while (oDate.getTime() < element.ENDDTTIME.getTime()) {
                var oIndex = this.oArray.findIndex((ele1: any) => {
                  return element.EQUNR === ele1.EQUNR;
                });
                if (oIndex !== -1) {
                  this.oArray[oIndex][oDate.toString()] =
                    this.onEquipmentHr(
                      element.STATUS,
                      element.SUBSTATUS,
                      element.STATUSTXT,
                      element.SUBTXT
                    );
                } else {
                  obj.EQUNR = element.EQUNR;
                  obj.WERKS = element.WERKS;
                  obj.NAME1 = element.NAME1;
                  obj.EQKTX = element.EQKTX;
                  //obj.Date = oDate;
                  obj[oDate.toString()] = this.onEquipmentHr(
                    element.STATUS,
                    element.SUBSTATUS,
                    element.STATUSTXT,
                    element.SUBTXT
                  );
                }
                oDate = new Date(oDate.getTime() + 15 * 60 * 1000);
              }
              this.oArray.push(obj);
            }
          }
        }
      }
      if (this.oArray.length > 0) {
        this.oArray = this.oArray.filter(function (ele2: any) {
          return JSON.stringify(ele2) !== '{}';
        });
      }
      this.gridData = this.oArray;
    }

  }

  onEquipmentHr(
    oStatus: string,
    oSubStatus: string,
    oStatusTxt: string,
    oSubStatusTxt: string
  ) {
    let status: string = '',
      subStatus: string = '';
    if (oStatus === 'AVLB') {
      return '';
    } else {
      switch (oStatus) {
        case 'BDMT':
          status = 'B';
          break;
        case 'PMMT':
          status = 'P';
          break;
        case 'CRMT':
          status = 'C';
          break;
        case 'DMMT':
          status = 'D';
          break;
        case 'LMTD':
          status = 'L';
          break;
        case 'WOEM':
          status = 'G';
          break;
      }
      if (oSubStatus.indexOf('WOEM') !== -1) {
        if (subStatus.length === 0) {
          subStatus += 'G';
        } else {
          subStatus += ',' + 'G';
        }
      }

      if (oSubStatus.indexOf('MTRL') !== -1) {
        if (subStatus.length === 0) {
          subStatus += 'M';
        } else {
          subStatus += ',' + 'M';
        }
      }

      if (oSubStatus.indexOf('NSRE') !== -1) {
        if (subStatus.length === 0) {
          subStatus += 'N';
        } else {
          subStatus += ',' + 'N';
        }
      }
      if (oSubStatus.indexOf('OPER') !== -1) {
        if (subStatus.length === 0) {
          subStatus += 'O';
        } else {
          subStatus += ',' + 'O';
        }
      }
      if (oSubStatus.indexOf('VEND') !== -1) {
        if (subStatus.length === 0) {
          subStatus += 'T';
        } else {
          subStatus += ',' + 'T';
        }
      }

      if (oSubStatus.indexOf('WEAT') !== -1) {
        if (subStatus.length === 0) {
          subStatus += 'W';
        } else {
          subStatus += ',' + 'W';
        }
      }

      if (oSubStatus.indexOf('LMTD') !== -1) {
        if (subStatus.length === 0) {
          subStatus += 'L';
        } else {
          subStatus += ',' + 'L';
        }
      }
    }
    return (
      status +
      (subStatus.length > 0 ? '-' : '') +
      subStatus +
      ';' +
      oStatusTxt +
      (oSubStatusTxt.length > 0 ? '-' : '') +
      oSubStatusTxt
    );
  }

  // Fixed to pass the 'complete' flag when calling the filter
  onFilterApplied(filter: any) {
    const { startDate, endDate } = filter;
    this.filterStartDate = moment(startDate, 'YYYYMMDD').startOf('day').toDate();
    this.filterEndDate = moment(endDate, 'YYYYMMDD').endOf('day').toDate();
    this.getEquipmentTracker(startDate, endDate);
    //this.setColumnDefs();
  }

}
