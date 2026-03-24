import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NavbarComponent } from './navbar.component';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from '@angular/core';
import { of, Subject } from 'rxjs';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { CommonUtilitiesService } from '../../services/common-utilities.service';
import { NavigationEnd, provideRouter, Router, Routes } from '@angular/router';
import { NavbarConstants } from '../../../configs/navbar.constans';
import { TabsEnum, UserRole } from '../../enums/common.enums';

describe('NavbarComponent', () => {
  let component: NavbarComponent;
  let fixture: ComponentFixture<NavbarComponent>;
  let commonUtilitiesServiceMock: any;
  let mockRouter: any;
  let mockDialog: any;

  const routes: Routes = [];
  let routerEvents$: Subject<any>;

  beforeEach(async () => {

    routerEvents$ = new Subject();

    mockRouter = {
      events: routerEvents$,
      url: '/dashboard',
      getCurrentNavigation: jest.fn().mockReturnValue({ extras: { state: { workorderNo: '1234' } } }),
    };

    mockDialog = {
      open: jest.fn(),
    };

    // Mocking CommonUtilitiesService
    commonUtilitiesServiceMock = {
      plantSubject$: new Subject(),
      dashboardTabSubject$: new Subject()
    };

    await TestBed.configureTestingModule({
      declarations: [NavbarComponent],
      imports: [
        MatDialogModule
      ],
      providers: [
        NavbarComponent,
        { provide: Router, useValue: mockRouter },
        { provide: CommonUtilitiesService, useValue: commonUtilitiesServiceMock },
        { provide: MatDialog, useValue: mockDialog },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(NavbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });


  describe('ngOnInit', () => {
    it('should subscribe to Router events and set workorderNo', () => {
      mockRouter.events.next(new NavigationEnd(1, '/workorder/summary', '/workorder/summary'));
      expect(component.workorderNo).toBe('1234');
    });

    it('should clear workorderNo for other routes', () => {
      mockRouter.events.next(new NavigationEnd(1, '/dashboard', '/dashboard'));
      expect(component.workorderNo).toBeUndefined();
    });

    it('should update NavbarConstants.dashboardChildLinks[2].name to "Edit Work Order" when URL is /workorder/create and state.type is UPDATE', () => {
      mockRouter.getCurrentNavigation.mockReturnValue({
        extras: { state: { type: 'UPDATE' } },
      });
      component.ngOnInit();
      routerEvents$.next(new NavigationEnd(1, '/workorder/create', '/workorder/create'));
      expect(NavbarConstants.dashboardChildLinks[2].name).toBe('Edit Work Order');
    });

    it('should update NavbarConstants.dashboardChildLinks[2].name to "Edit Work Order" when URL is /workorder/createinspection and state.type is UPDATE', () => {
      mockRouter.getCurrentNavigation.mockReturnValue({
        extras: { state: { type: 'UPDATE' } },
      });
      component.ngOnInit();
      routerEvents$.next(new NavigationEnd(1, '/workorder/createinspection', '/workorder/createinspection'));
      expect(NavbarConstants.dashboardChildLinks[2].name).toBe('Edit Work Order');
    });

  });

  describe('subscriptions', () => {
    it('should update plantInfo and loginUser from plantSubject$', () => {
      const mockPlantInfo = { plantInfo: { IMflag: 'I' } };
      commonUtilitiesServiceMock.plantSubject$.next(mockPlantInfo);
      expect(component.plantInfo).toEqual(mockPlantInfo.plantInfo);
      expect(component.loginUser).toBe('I');
    });

    it('should update tabIndex from dashboardTabSubject$', () => {
      const mockTabInfo = { tabIndex: 1 };
      const spy = jest.spyOn(component, 'loadNavbarLinks');

      commonUtilitiesServiceMock.dashboardTabSubject$.next(mockTabInfo);
      expect(component.tabIndex ).toEqual(mockTabInfo.tabIndex);
      expect(spy).toHaveBeenCalled();
    });

  });

  describe('loadNavbarLinks', () => {
    //1. Manager Dashboard Role
    it('should set managerDashboardLinks if isManagerDashboard is true', () => {
      component.isManagerDashboard = true;
      component.loadNavbarLinks();
      expect(component.navbarList).toEqual(NavbarConstants.managerDashboardLinks);
    });

    //2. Inspector Role
    it('should set inspectorMenuLinks if user is Inspector', () => {
      component.isManagerDashboard = false;
      component.loginUser = UserRole.InspectorShort;
      component.loadNavbarLinks();
      expect(component.navbarList).toEqual(NavbarConstants.inspectorMenuLinks);
    });

    //3. Mechanic Role with PMD Tab
    it('should set PMDashboardMenuLinks for Mechanic with PMD tab', () => {
      component.loginUser = UserRole.MechanicShort;
      component.tabIndex = TabsEnum.PMD;
      component.loadNavbarLinks();
      expect(component.navbarList).toEqual(NavbarConstants.PMDashboardMenuLinks);
    });

    //4. Mechanic Role with EMD Tab
    it('should filter terminal menus for Mechanic with EMD tab', () => {
      component.loginUser = UserRole.MechanicShort;
      component.tabIndex = TabsEnum.EMD;
      const expected = NavbarConstants.terminalsMenuLinks
        .map((item) => ({
          ...item,
          childLinks: item.childLinks
            ? item.childLinks.filter((child) => child.name !== 'Inspection List Report')
            : undefined,
        }))
        .filter((item) => item.name !== 'Crane Override Report');
  
      component.loadNavbarLinks();
  
      expect(component.navbarList).toEqual(expected);
    });

    //5. Admin/Manager Role with FD Tab
    it('should filter dashboard links for FD tab', () => {
      component.loginUser = 'SomeAdminRole';
      component.tabIndex = TabsEnum.FD;
      const menus = NavbarConstants.terminalsMenuLinks[0];
      const filteredChildLinks = menus.childLinks?.filter((item) =>
        item.name === NavbarConstants.dashboardChildLinks[2].name ||
        item.name === NavbarConstants.dashboardChildLinks[3].name
      );
      component.loadNavbarLinks();
      expect(component.navbarList).toEqual([{ ...menus, childLinks: filteredChildLinks }]);
    });

    //6. Admin/Manager Role with PMD Tab
    it('should set PMDashboardMenuLinks for Admin/Manager with PMD tab', () => {
      component.loginUser = 'SomeAdminRole';
      component.tabIndex = TabsEnum.PMD;
      component.loadNavbarLinks();
      expect(component.navbarList).toEqual(NavbarConstants.PMDashboardMenuLinks);
    });
   
  });

  describe('isActive', () => {
    it('should return true if route matches current URL', () => {
      expect(component.isActive('/dashboard')).toBe(true);
    });

    it('should return false if route does not match current URL', () => {
      expect(component.isActive('/workorder')).toBe(false);
    });
  });

  describe('openPlantPopup', () => {
    it('should open the plant locations dialog', () => {
      component.openPlantPopup();
      expect(mockDialog.open).toHaveBeenCalled();
    });
  });

  describe('ngOnDestroy', () => {
    it('should unsubscribe from all subscriptions', () => {
      const plantsUnsubscribeSpy = jest.spyOn(component.plantsSubscription, 'unsubscribe');
      const tabsUnsubscribeSpy = jest.spyOn(component.tabsSubscription, 'unsubscribe');

      component.ngOnDestroy();

      expect(plantsUnsubscribeSpy).toHaveBeenCalled();
      expect(tabsUnsubscribeSpy).toHaveBeenCalled();
    });
  });

  describe('isAnyChildActive', () => {
    it('should return true if one of the child links matches the current URL', () => {
      const childLinks = [
        { link: 'home' },
        { link: '/dashboard' }, 
        { link: '/settings' }
      ];
      expect(component.isAnyChildActive(childLinks)).toBe(true);
    });

    it('should return false if none of the child links match the current URL', () => {
      const childLinks = [
        { link: '/home' },
        { link: '/settings' }
      ];
      expect(component.isAnyChildActive(childLinks)).toBe(false);
    });

  })

});
