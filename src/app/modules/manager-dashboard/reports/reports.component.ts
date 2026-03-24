/***
 * 28/08/2024   LEBAT  https://nscorp.atlassian.net/browse/EFEINT2-1586 **
 */
import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ManagerService } from '../../../services/manager.service';
import { ManagerDashboardReportService } from '../../../services/manager-reports.service';
import { Constants } from '../../../configs/common-constants';
import { DatePipe } from '@angular/common';
import { CommonUtilitiesService } from '../../../shared/services/common-utilities.service';
import { ButtonStyleEnum } from '../../../shared/components/ns-button/ns-button.interface';
import { format } from 'date-fns';
import { managerReportCards } from '../../../configs/dashboard-cards';
import {
  dashboardActios,
  DATE_FORMATS,
} from '../../../shared/enums/common.enums';
import { Subscription } from 'rxjs';
import { RoutingUrlsConstants } from '../../../configs/routing.urls.constants';

@Component({
  selector: 'app-reports',
  templateUrl: './reports.component.html',
  styleUrl: './reports.component.scss',
  providers: [DatePipe],
})
export class ReportsComponent implements OnInit, OnDestroy {
  plantInfo: any;
  oLength: any;
  oHigh: any;
  oVeryHigh: any;
  todaysDate: any;
  yesterdaysDate: any;
  Date90Days: any;
  Date180Days: any;
  Date7Days: any;
  Date30Days: any;
  plantId = '';
  buttonStyle = ButtonStyleEnum;
  Date24Hrs: any;

  todaysDateLabel: any;
  yesterdaysDateLabel: any;
  Date90DaysLabel: any;
  Date180DaysLabel: any;
  Date7DaysLabel: any;
  Date30DaysLabel: any;

  managerReportCards = managerReportCards;
  plantsSubscription!: Subscription;
  hideSpinner: boolean = true;
  isChildRoute = false;

  constructor(
    private readonly router: Router,
    private readonly managerService: ManagerService,
    private readonly managerReportService: ManagerDashboardReportService,
    private commonUtilitiesService: CommonUtilitiesService
  ) {
    this.todaysDate = format(new Date(), 'yyyyMMdd');
    this.yesterdaysDate = format(
      new Date(new Date().setDate(new Date().getDate() - 1)),
      'yyyyMMdd'
    );
    this.Date7Days = format(
      new Date(new Date().setDate(new Date().getDate() - 7)),
      'yyyyMMdd'
    );
    this.Date30Days = format(
      new Date(new Date().setDate(new Date().getDate() - 30)),
      'yyyyMMdd'
    );
    this.Date90Days = format(
      new Date(new Date().setDate(new Date().getDate() - 90)),
      'yyyyMMdd'
    );
    this.Date180Days = format(
      new Date(new Date().setDate(new Date().getDate() - 180)),
      'yyyyMMdd'
    );
    // this.Date24Hrs = format(new Date(new Date().setHours(new Date().getHours() - 24)), 'yyyyMMdd');

    this.todaysDateLabel = format(new Date(), DATE_FORMATS.DATE);
    this.yesterdaysDateLabel = format(
      new Date(new Date().setDate(new Date().getDate() - 1)),
      DATE_FORMATS.DATE
    );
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
    this.Date30DaysLabel = format(
      new Date(new Date().setDate(new Date().getDate() - 30)),
      DATE_FORMATS.DATE
    );
  }

  ngOnInit(): void {
    this.router.events.subscribe(() => {
      this.checkRoute();
    });
    this.checkRoute(); // Initial check
    this.plantsSubscription =
      this.commonUtilitiesService.plantSubject$.subscribe((result) => {
        if (result && result.plantInfo) {
          this.plantId = result.plantInfo?.Plant1;
          this.getAllApplicationResults();
        }
      });
  }

  checkRoute() {
    const currentUrl = this.router.url;
    this.isChildRoute = currentUrl !== RoutingUrlsConstants.reports;
  }

  getAllApplicationResults() {
    this.WorkOrderListCount();
    this.CompleteWOCount7Days();
    this.CompleteWOCount24Hours();
    this.OperationWorkOrderCount7Days();
    this.AllNotifcationList();
    this.partsReportCount();
    this.equipmentStatusHBH();
    this.craneoverideReportCount();
    this.AllInspectionListCount();
  }

  getSelectedCardItem(key: string) {
    const cardsList = this.managerReportCards;
    return cardsList.find((item) => item.key === key);
  }

  WorkOrderListCount() {
    let repType = '';
    // Define an array with all the cards and their respective date ranges
    const workOrderCardsConfig = [
      {
        cardKey: dashboardActios.Opened_Work_Orders,
        startDate: null, // No start date
        endDate: null, // No end date
      },
      {
        cardKey: dashboardActios.openedworkorders24hrs,
        startDate: this.yesterdaysDate,
        endDate: this.todaysDate,
        repType: '24',
      },
      {
        cardKey: dashboardActios.Opened_Work_Orders_7Days,
        startDate: '19000101',
        endDate: this.Date7Days,
      },
    ];

    // Process each card configuration
    workOrderCardsConfig.forEach((config) => {
      this.managerReportService
        .getManagerReportTerminalWorkOrderCount(
          this.plantId,
          config.startDate,
          config.endDate,
          config.repType,
          this.hideSpinner
        )
        .subscribe((response: any) => {
          let oLength = 0;
          let oHigh = 0;
          let oVeryHigh = 0;

          if (response.d?.results?.length > 0) {
            oLength = response.d.results.length;
            response.d.results.forEach((ele: any) => {
              if (ele.PriorityKey === '1') {
                oVeryHigh++;
              }
              if (ele.PriorityKey === '2') {
                oHigh++;
              }
            });
          }

          // Update the respective card
          const card = this.getSelectedCardItem(config.cardKey);
          if (card) {
            card.count = oLength;
            card.footerInfo = `${oVeryHigh} ${Constants.VERY_HIGH} / ${oHigh} ${Constants.HIGH}`;
          }
        });
    });
  }

  /**
   * Function called to display the work Order list count with priority
   *  //EFEINT2-1396++ method name: CompleteWOCount
   **  @param: plant, fromdate, endDate
   */
  CompleteWOCount7Days() {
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

        const CWOL_Card = this.getSelectedCardItem(
          dashboardActios.All_Completed_WO
        );

        if (CWOL_Card) {
          CWOL_Card.count = this.oLength;
          CWOL_Card.footerInfo = `${this.oVeryHigh} ${Constants.VERY_HIGH} / ${this.oHigh} ${Constants.HIGH}`;
          CWOL_Card.countLabel = `(${this.Date7DaysLabel} - ${this.todaysDateLabel})`;
        }
      });
  }

  CompleteWOCount24Hours() {
    this.managerService
      .getTerminalCompleteWorkOrderCount(
        this.plantId,
        this.yesterdaysDate,
        this.todaysDate,
        this.hideSpinner,
        true
      )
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

        const CWOL_Card = this.getSelectedCardItem(
          dashboardActios.Completed_WO_24HR
        );

        if (CWOL_Card) {
          CWOL_Card.count = this.oLength;
          CWOL_Card.footerInfo = `${this.oVeryHigh} ${Constants.VERY_HIGH} / ${this.oHigh} ${Constants.HIGH}`;
        }
      });
  }

  OperationWorkOrderCount7Days() {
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
            if (ele.PriorityKey === '1') {
              this.oVeryHigh++;
            }
            if (ele.PriorityKey === '2') {
              this.oHigh++;
            }
          });
        }

        const OLR_Card = this.getSelectedCardItem(
          dashboardActios.Operations_List_Report
        );

        if (OLR_Card) {
          OLR_Card.count = this.oLength;
          OLR_Card.countLabel = `(${this.Date7DaysLabel} - ${this.todaysDateLabel})`;
        }
      });
  }

  AllNotifcationList() {
    this.managerService
      .getTerminalNotificationCount(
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

        const NL_Card = this.getSelectedCardItem(
          dashboardActios.Notification_List
        );
        if (NL_Card) {
          NL_Card.count = this.oLength;
          NL_Card.footerInfo = `${this.oVeryHigh} ${Constants.VERY_HIGH} / ${this.oHigh} ${Constants.HIGH}`;
          NL_Card.countLabel = `(${this.Date7DaysLabel} - ${this.todaysDateLabel})`;
        }
      });
  }
  //Inspection List Count
  AllInspectionListCount() {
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

  //Parts Report
  partsReportCount() {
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
          const partsList = response.d.results.filter((item: any) => {
            return (
              item.PartDetails !== '' &&
              item.PartDetails !== null &&
              item.PartDetails !== undefined
            );
          });
          this.oLength = partsList?.length;
          partsList.forEach((ele: any) => {
            if (ele.Priority === '1') {
              this.oVeryHigh++;
            }
            if (ele.Priority === '2') {
              this.oHigh++;
            }
          });
        }

        const PR_Card = this.getSelectedCardItem(dashboardActios.Parts_Report);

        if (PR_Card) {
          PR_Card.count = this.oLength;
          PR_Card.countLabel = `(${this.Date7DaysLabel} - ${this.todaysDateLabel})`;
        }
      });
  }

  // crane override count
  craneoverideReportCount() {
    this.managerReportService
      .getCraneOverrideCount(
        this.plantId,
        this.Date7Days,
        this.todaysDate
      )
      .subscribe((response: any) => {
        this.oLength = 0;
        this.oHigh = 0;
        this.oVeryHigh = 0;

        if (response.d?.results?.length > 0) {
          this.oLength = response.d?.results?.length;

          response.d?.results?.forEach((ele: any) => {
            if (ele.Priority === '1') {
              this.oVeryHigh++;
            }
            if (ele.Priority === '2') {
              this.oHigh++;
            }
          });
        }

        const CR_Card = this.getSelectedCardItem(
          dashboardActios.Crane_Override_Report
        );

        if (CR_Card) {
          CR_Card.count = this.oLength;
          CR_Card.countLabel = `(${this.Date7DaysLabel} - ${this.todaysDateLabel})`;
        }
      });
  }

  equipmentStatusHBH() {
    const ES_HBH_Card = this.getSelectedCardItem(
      dashboardActios.Equipment_Status_HourByHour
    );
    if (ES_HBH_Card) {
      ES_HBH_Card.countLabel = `(${this.Date7DaysLabel} - ${this.todaysDateLabel})`;
    }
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
    if (this.plantsSubscription) {
      this.plantsSubscription.unsubscribe();
    }
  }
}
