///Crated By: KTN8W (Bandaru)
///Story: EFEINT2-1393 - Dashboard Implementation (02/09/2024)
///Dashboard layout design contains 2 tabs  - 1). Equipment Maintenance Dashboard
///2). Facilities Dashboard

/***
 * 28/08/2024   LEBAT  https://nscorp.atlassian.net/browse/EFEINT2-1396 **
 */
import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ManagerService } from '../../services/manager.service';
import { Constants } from '../../configs/common-constants';
import { DatePipe } from '@angular/common'; //EFEINT2-1396 ++
import { CommonUtilitiesService } from '../../shared/services/common-utilities.service';
import { ButtonStyleEnum } from '../../shared/components/ns-button/ns-button.interface';
import { format } from 'date-fns';
import { dashboard_Cards, facilities_dashboard_Cards, inspection_dashboard_cards, preventive_dashboard_cards } from '../../configs/dashboard-cards';
import { dashboardActios, DATE_FORMATS, TabsEnum, UserRole } from '../../shared/enums/common.enums';
import { Subscription } from 'rxjs';
 
@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
  providers: [DatePipe], 
})
export class DashboardComponent implements OnInit, OnDestroy {
  plantInfo: any;
  oLength: any; 
  oHigh: any; 
  oVeryHigh: any; 
  todaysDate: any; 
  Date90Days: any; 
  Date180Days: any; 
  Date7Days: any; 
  plantId = '';
  loginUser = ''; 
  buttonStyle = ButtonStyleEnum;
  UserRole = UserRole;

  todaysDateLabel: any;
  Date90DaysLabel: any;
  Date180DaysLabel: any;
  Date7DaysLabel: any;

  //EFEINT2-1396++ added key property for reference.
  dashboardCards = dashboard_Cards;
  facilitiesDashboardCards = facilities_dashboard_Cards;
  //EFEINT2 - 1354++ added key property for inspection Dashboard
  inspectioncards = inspection_dashboard_cards;
  //EFEINT2 - 1184++ added key properties for PM Dashboard
  pmDashboardCards = preventive_dashboard_cards;

  plantsSubscription!: Subscription;
  tabsSubscription!: Subscription;

  tabIndex: number = 0;
  hideSpinner: boolean = true;

  constructor(private readonly router: Router,
    private readonly managerService: ManagerService, //EFEINT2-1396++
    private readonly datePipe: DatePipe, //EFEINT2-1396++
    private readonly commonUtilitiesService: CommonUtilitiesService,) {

    //EFEINT2-1396++ Dates in format of yyyyMMdd
    this.todaysDate = format(new Date(), 'yyyyMMdd');
    this.Date90Days = format(new Date(new Date().setDate(new Date().getDate() - 90)),
      'yyyyMMdd'
    );
    this.Date180Days = format(new Date(new Date().setDate(new Date().getDate() - 180)),
      'yyyyMMdd'
    );
    this.Date7Days = format(new Date(new Date().setDate(new Date().getDate() - 7)),
      'yyyyMMdd'
    );

    this.todaysDateLabel = format(new Date(), DATE_FORMATS.DATE);
    this.Date90DaysLabel = format(
      new Date(new Date().setDate(new Date().getDate() - 90)),
      DATE_FORMATS.DATE
    );
    this.Date180DaysLabel = format(
      new Date(new Date().setDate(new Date().getDate() - 180)),
      DATE_FORMATS.DATE
    );
    this.Date7DaysLabel = format(
      new Date(new Date().setDate(new Date().getDate() - 7)),
      DATE_FORMATS.DATE
    );
  }

  ngOnInit(): void {
    this.plantsSubscription =
      this.commonUtilitiesService.plantSubject$.subscribe((result) => {
        if (result && result.plantInfo) {
          this.plantId = result.plantInfo?.Plant1;
          this.loginUser = result.plantInfo?.IMflag; //EFEINT2- 1354++
          this.getAllApplicationResults();
        }
      });
    this.tabsSubscription = 
      this.commonUtilitiesService.dashboardTabSubject.subscribe((tabInfo) => {
      if (tabInfo !== '') {
        this.tabIndex = tabInfo.tabIndex;
        this.getAllApplicationResults();
      }
    });
  }

  getAllApplicationResults() {
    if (this.loginUser === UserRole.InspectorShort) {
      this.InsWorkOrderListCount();
    } 
    else if (this.plantId){
      if (this.tabIndex === TabsEnum.FD) {
        this.FacilitiesCount();
      } 
      else if (this.tabIndex === TabsEnum.EMD){
        this.NotificationListCount();
        this.WorkOrderListCount();
        this.CompleteWOCount();
        this.InspectionWOCount();
        this.OperationsCount();
        this.CraneoverrideCount();
      }
    }
  }

  //Method to get tab info
  //Updating behavior subject when change in tab
  tabClick(tab: any) {
    this.tabIndex = tab.index;
    if(this.tabIndex == TabsEnum.FD){
      this.getSelectedCardItem(dashboardActios.Facility_Order_List);
    }
    this.commonUtilitiesService.dashboardTabSubject.next({ tabIndex: this.tabIndex });
  }

  getSelectedCardItem(key: string) {
    const cardsList = this.tabIndex === TabsEnum.FD ? this.facilitiesDashboardCards : ( this.tabIndex === TabsEnum.PMD ? this.pmDashboardCards : this.dashboardCards);
    return cardsList.find((item) => item.key === key);
  }

  getInspectionSelectedCardItem(key: string) {
    const cardsList = this.inspectioncards;
    return cardsList.find((item) => item.key === key);
  }

  FacilitiesCount() {
    this.managerService
      .getWorkOrderList(this.plantId, '028','','','', this.hideSpinner)
      .subscribe((response: any) => {
        this.oLength = 0;
        this.oHigh = 0;
        this.oVeryHigh = 0;
        if (response.d?.results?.length > 0) {
          this.oLength = response.d.results.length;
          response.d.results.forEach((ele: any) => {
            if (ele.PriorityKey === '1') {
              this.oVeryHigh++;
            }
            if (ele.PriorityKey === '2') {
              this.oHigh++;
            }
          });
        }

        const FWOL_Card = this.getSelectedCardItem(
          dashboardActios.Facility_Order_List
        );

        if (FWOL_Card) {
          FWOL_Card.count = this.oLength;
          FWOL_Card.footerInfo = `${this.oVeryHigh} ${Constants.VERY_HIGH} / ${this.oHigh} ${Constants.HIGH}`;
        }
      });
  }

  /**
   * Function called to display the Notification list count with priority
   *  //EFEINT2-1396++ method name: NotificationListCount
   **  @param: plant
   */
  NotificationListCount() {
    this.managerService
      .getTerminalNotificationCount(this.plantId, '', '', this.hideSpinner)
      .subscribe((response: any) => {
        this.oLength = 0;
        this.oHigh = 0;
        this.oVeryHigh = 0;
        if (response.d?.results?.length > 0) {
          this.oLength = response.d.results.length;
          response.d.results.forEach((ele: any) => {
            if (ele.Priority === '1') {
              this.oVeryHigh++;
            }
            if (ele.Priority === '2') {
              this.oHigh++;
            }
          });
        }

        const NL_Card = this.getSelectedCardItem(
          dashboardActios.Notification_List
        );
        if (NL_Card) {
          NL_Card.count = this.oLength;
          NL_Card.footerInfo = `${this.oVeryHigh} ${Constants.VERY_HIGH} / ${this.oHigh} ${Constants.HIGH}`;
        }
      });
  }

  /**
   * Function called to display the work Order list count with priority
   *  //EFEINT2-1396++ method name: WorkOrderListCount
   **  @param: plant
   */
  WorkOrderListCount() {
    this.managerService
      .getTerminalWorkOrderCount(this.plantId, this.hideSpinner)
      .subscribe((response: any) => {
        this.oLength = 0;
        this.oHigh = 0;
        this.oVeryHigh = 0;
        if (response.d?.results?.length > 0) {
          this.oLength = response.d.results.length;
          response.d.results.forEach((ele: any) => {
            if (ele.PriorityKey === '1') {
              this.oVeryHigh++;
            }
            if (ele.PriorityKey === '2') {
              this.oHigh++;
            }
          });
        }

        const WOL_Card = this.getSelectedCardItem(
          dashboardActios.Work_Order_List
        );

        if (WOL_Card) {
          WOL_Card.count = this.oLength;
          WOL_Card.footerInfo = `${this.oVeryHigh} ${Constants.VERY_HIGH} / ${this.oHigh} ${Constants.HIGH}`;
        }
      });
  }

  /**
   * Function called to display the work Order list count with priority
   *  //EFEINT2-1396++ method name: CompleteWOCount
   **  @param: plant, fromdate, endDate
   */
  CompleteWOCount() {
    this.managerService
      .getTerminalCompleteWorkOrderCount(
        this.plantId,
        this.Date7Days,
        this.todaysDate,
        this.hideSpinner
      )
      .subscribe((response: any) => {
        this.oLength = 0;
        this.oHigh = 0;
        this.oVeryHigh = 0;
        if (response?.d) {
          if (response.d.results.length > 0) {
            this.oLength = response.d.results.length;
            response.d.results.forEach((ele: any) => {
              if (ele.PriorityKey === '1') {
                this.oVeryHigh++;
              }
              if (ele.PriorityKey === '2') {
                this.oHigh++;
              }
            });
          }

          const CWOL_Card = this.getSelectedCardItem(
            dashboardActios.Completed_Work_Order_List
          );

          if (CWOL_Card) {
            CWOL_Card.count = this.oLength;
            CWOL_Card.footerInfo = `${this.oVeryHigh} ${Constants.VERY_HIGH} / ${this.oHigh} ${Constants.HIGH}`;
            CWOL_Card.countLabel = `(${this.Date7DaysLabel} - ${this.todaysDateLabel})`;
          }
        }
      });
  }

  /**
   * Function called to display the Inspection work Order list count with priority
   *  //EFEINT2-1396++ method name: InspectionWOCount
   **  @param: plant, fromdate, endDate
   */
  InspectionWOCount() {
    this.managerService
      .getTerminalInspectionWorkOrderCount(
        this.plantId,
        this.Date7Days,
        this.todaysDate,
        this.hideSpinner
      )
      .subscribe((response: any) => {
        this.oLength = 0;
        this.oHigh = 0;
        this.oVeryHigh = 0;
        if (response.d?.results?.length > 0) {
          this.oLength = response.d.results.length;
          response.d.results.forEach((ele: any) => {
            if (ele.Priority === '5') {
              this.oVeryHigh++;
            }
            if (ele.Priority === '1') {
              this.oHigh++;
            }
          });
        }

        const ILR_Card = this.getSelectedCardItem(
          dashboardActios.Inspection_List_Report
        );

        if (ILR_Card) {
          ILR_Card.count = this.oLength;
          ILR_Card.footerInfo = `${this.oVeryHigh} ${Constants.HIGH} / ${this.oHigh} ${Constants.LOW}`;
          ILR_Card.countLabel = `(${this.Date7DaysLabel} - ${this.todaysDateLabel})`;
        }
      });
  }

  /**
   * Function called to display the Operations/parts list count with priority
   *  //EFEINT2-1396++ method name: OperationsCount
   **  @param: plant, fromdate, endDate
   */
  OperationsCount() {
    this.managerService
      .getTerminalOperationWorkOrderCount(
        this.plantId,
        this.Date7Days,
        this.todaysDate,
        this.hideSpinner
      )
      .subscribe((response: any) => {
        this.oLength = 0;
        this.oHigh = 0;
        this.oVeryHigh = 0;
        if (response.d?.results?.length > 0) {
          this.oLength = response.d.results.length;
          response.d.results.forEach((ele: any) => {
            if (ele.Priority === '1') {
              this.oVeryHigh++;
            }
            if (ele.Priority === '2') {
              this.oHigh++;
            }
          });
        }

        const OLR_Card = this.getSelectedCardItem(
          dashboardActios.Operations_List_Report
        );
        const PR_Card = this.getSelectedCardItem(dashboardActios.Parts_Report);

        if (OLR_Card) {
          OLR_Card.count = this.oLength;
          OLR_Card.countLabel = `(${this.Date7DaysLabel} - ${this.todaysDateLabel})`;
        }

        if (PR_Card) {
          if (response.d?.results?.length > 0) {
            response.d.results = response.d.results.filter((item: any) => {
              return item.PartDetails !== '' && item.PartDetails !== null && item.PartDetails !== undefined;
            });
            this.oLength = response.d.results.length;
            response.d.results.forEach((ele: any) => {
              if (ele.Priority === '1') {
                this.oVeryHigh++;
              }
              if (ele.Priority === '2') {
                this.oHigh++;
              }
            });
          }
          PR_Card.count = this.oLength;
          PR_Card.countLabel = `(${this.Date7DaysLabel} - ${this.todaysDateLabel})`;
        }
      });
  }

  /**
   * Function called to display the Crane Override list count with priority
   *  //EFEINT2-1396++ method name: CraneoverrideCount
   **  @param: plant, fromdate, endDate
   */
  CraneoverrideCount() {
    this.managerService
      .getTerminalCraneOverrideCount(
        this.plantId,
        this.Date7Days,
        this.todaysDate,
        this.hideSpinner
      )
      .subscribe((response: any) => {
        this.oLength = 0;
        this.oHigh = 0;
        this.oVeryHigh = 0;
        if (response.d?.results?.length > 0) {
          this.oLength = response.d.results.length;
          response.d.results.forEach((ele: any) => {
            if (ele.Priority === '1') {
              this.oVeryHigh++;
            }
            if (ele.Priority === '2') {
              this.oHigh++;
            }
          });
        }

        const COR_Card = this.getSelectedCardItem(
          dashboardActios.Crane_Override_Report
        );

        if (COR_Card) {
          COR_Card.count = this.oLength;
          COR_Card.countLabel = `(${this.Date7DaysLabel} - ${this.todaysDateLabel})`;
        }
      });
  }
  /**
   * Function called to display the Inspection work order list count with priority
   *  //EFEINT2-1354++ method name: CraneoverrideCount
   **  @param: plant, activity
   */
  InsWorkOrderListCount() {
    this.managerService
      .getInspectionWorkOrderCount(this.plantId, this.hideSpinner)
      .subscribe((response: any) => {
        this.oLength = 0;
        this.oHigh = 0;
        this.oVeryHigh = 0;
        if (response.d?.results?.length > 0) {
          this.oLength = response.d.results.length;
          response.d.results.forEach((ele: any) => {
            if (ele.PriorityKey === '1') {
              this.oVeryHigh++;
            }
            if (ele.PriorityKey === '2') {
              this.oHigh++;
            }
          });
        }

        const WOL_Card = this.getInspectionSelectedCardItem(
          dashboardActios.Inspectior_WO_List
        );

        if (WOL_Card) {
          WOL_Card.count = this.oLength;
          WOL_Card.footerInfo = `${this.oVeryHigh} ${Constants.VERY_HIGH} / ${this.oHigh} ${Constants.HIGH}`;
        }
      });
  }
  //Event for routing when actions button clicks on cards
  //Getting router path from click event
  //Navigating to required route path
  onActionButtonClick(data: any) {
    const routerPath = `/${data.path}`;
    this.router.navigate([routerPath], { state: { woType: data.key } });
  }

  onCardClick(item: any) {
    if (!item.actions && item.path) {
      const routerPath = `/${item.path}`;
      this.router.navigate([routerPath]);
    }
  }

  ngOnDestroy() {
    this.plantsSubscription.unsubscribe();
    this.tabsSubscription.unsubscribe();
  }

}
