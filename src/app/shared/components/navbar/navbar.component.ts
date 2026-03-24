 ///Created By: KTN8W (Bandaru)
///Story: EFEINT2-1391 - Side Nav Bar Implementation (02/09/2024)
///Implementation of Left side navbar layout design

import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { CommonUtilitiesService } from '../../services/common-utilities.service';
import { PlantLocationsComponent } from '../plant-locations/plant-locations.component';
import { MatDialog } from '@angular/material/dialog';
import { NavbarConstants } from '../../../configs/navbar.constans';
import { filter, Subscription } from 'rxjs';
import { TabsEnum, UserRole } from '../../enums/common.enums';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.scss'], // Fixed typo 'styleUrl'
})
export class NavbarComponent implements OnInit, OnDestroy {
  plantInfo: any;
  plantName: string = '';
  readonly dialog = inject(MatDialog);
  navbarList: any[] = [];
  isManagerDashboard: boolean = false;
  loginUser: string = '';
  tabIndex = 0;

  plantsSubscription!: Subscription;
  tabsSubscription!: Subscription;
  routerSubscription!: Subscription;
  workorderNo: string | undefined;

  constructor(private router: Router,
    private commonUtilitiesService: CommonUtilitiesService) {
    // Subscribe to plant info updates
    this.plantsSubscription = this.commonUtilitiesService.plantSubject$.subscribe((result) => {
      if (result?.plantInfo) {
        this.plantInfo = result.plantInfo;
        this.loginUser = result.plantInfo?.IMflag;
        this.loadNavbarLinks();

        if(this.plantInfo.Plant1 === '*'){
          this.plantName = this.plantInfo?.Name1;
        } else {
          this.plantName = `${this.plantInfo?.Plant1} - ${this.plantInfo?.Name1}`;
        }

      }
    })

    //Getting triggered when Dashboard Tab updated
    //So taking event from behavior subject here and updating the Tab info 
    this.tabsSubscription = this.commonUtilitiesService.dashboardTabSubject$.subscribe(result => {
      if (result && result.tabIndex) {
        this.tabIndex = result.tabIndex;
      } else {
        this.tabIndex = 0;
      }
      this.loadNavbarLinks();
    })
  }

  ngOnInit() {
    this.router.events.pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd)).subscribe(event => {
      
      NavbarConstants.dashboardChildLinks[2].name = "Create Work Order";
      
      if (event.url === '/workorder/summary') {
        const navigation = this.router.getCurrentNavigation();
        this.workorderNo = navigation?.extras?.state?.['workorderNo'] || undefined;
      } else {
        this.workorderNo = undefined;
      }

      if (event.url === '/workorder/create' || event.url === '/workorder/createinspection') {
        const navigation = this.router.getCurrentNavigation();
        if (navigation?.extras?.state?.['type'] === 'UPDATE') {
          NavbarConstants.dashboardChildLinks[2].name = "Edit Work Order";
        }
      }
      
    });

    // Monitor routing changes
    this.routerSubscription = this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((event) => {
        this.isManagerDashboard = event.url.includes('/managerdashboard');
        this.loadNavbarLinks();
      });
  }

  /**
   * Updates the navbar links based on user role and dashboard context.
   */
  loadNavbarLinks(): void {
    this.navbarList = [];

    if (this.isManagerDashboard) {
      this.navbarList = NavbarConstants.managerDashboardLinks;
      return;
    }

    //Inspector Role
    if (this.loginUser === UserRole.InspectorShort) {
      this.navbarList = NavbarConstants.inspectorMenuLinks;
    } 
    //Mechanic Role
    else if (this.loginUser === UserRole.MechanicShort) {
      if(this.tabIndex === TabsEnum.PMD) {
        this.navbarList = NavbarConstants.PMDashboardMenuLinks;
      } 
      else if(this.tabIndex === TabsEnum.EMD){
        const terminalMenus = NavbarConstants.terminalsMenuLinks;
        this.navbarList = terminalMenus.map((item) => ({...item, 
          childLinks: item.childLinks ? item.childLinks.filter((childItem) => 
            childItem.name !== 'Inspection List Report') : undefined}))
          .filter((item) => item.name !== 'Crane Override Report');
      }
    }
    //Admin, Manager 
    else {
      if (this.tabIndex === TabsEnum.FD) {
        const menus = NavbarConstants.terminalsMenuLinks[0];
        const filteredChildLinks = menus.childLinks?.filter((item) =>
            item.name === NavbarConstants.dashboardChildLinks[2].name ||
            item.name === NavbarConstants.dashboardChildLinks[3].name
        );
        this.navbarList.push({ ...menus, childLinks: filteredChildLinks });
      } 
      else if (this.tabIndex === TabsEnum.PMD) {
        this.navbarList = NavbarConstants.PMDashboardMenuLinks;
      } 
      else {
        this.navbarList = NavbarConstants.terminalsMenuLinks;
      }
    }
  }

  isActive(route: string): boolean {
    return this.router.url === route;
  }

  // Opens the plant selection popup.
  openPlantPopup(): void {
    if (this.router.url === '/dashboard') {
      this.dialog.open(PlantLocationsComponent, {
        disableClose: true,
        maxHeight: '100vh',
        width: '330px',
      });
    }
  }

  isAnyChildActive(childLinks: any[]): boolean {
    const currentUrl = this.router.url;
    return childLinks?.some(child => {
      const normalizedLink = child.link.startsWith('/') ? child.link : '/' + child.link;
      return currentUrl === normalizedLink;
    });
  }

  ngOnDestroy(): void {
    this.plantsSubscription.unsubscribe();
    this.tabsSubscription.unsubscribe();
    this.routerSubscription.unsubscribe();
  }
  
}
