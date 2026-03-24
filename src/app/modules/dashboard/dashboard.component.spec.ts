import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { DashboardComponent } from './dashboard.component';
import { ManagerService } from '../../services/manager.service';
import { CommonUtilitiesService } from '../../shared/services/common-utilities.service';
import { of } from 'rxjs';
import { ButtonStyleEnum } from '../../shared/components/ns-button/ns-button.interface';
import { DatePipe } from '@angular/common';
import { dashboardActios, TabsEnum } from '../../shared/enums/common.enums';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from '@angular/core';
import { inspection_dashboard_cards } from '../../configs/dashboard-cards';
import { Constants } from '../../configs/common-constants';

describe('DashboardComponent', () => {
  let component: DashboardComponent;
  let fixture: ComponentFixture<DashboardComponent>;
  let managerService: jest.Mocked<ManagerService>;
  let commonUtilitiesService: jest.Mocked<CommonUtilitiesService>;
  let router: jest.Mocked<Router>;

  beforeEach(() => {
    // Create mock services
    managerService = {
      getTerminalNotificationCount: jest.fn(),
      getTerminalWorkOrderCount: jest.fn(),
      getTerminalCompleteWorkOrderCount: jest.fn(),
      getTerminalInspectionWorkOrderCount: jest.fn(),
      getTerminalOperationWorkOrderCount: jest.fn(),
      getTerminalCraneOverrideCount: jest.fn(),
      getWorkOrderList: jest.fn(),
      getInspectionWorkOrderCount: jest.fn().mockReturnValue(of({ d: { results: [] } })),
    } as unknown as jest.Mocked<ManagerService>;

    commonUtilitiesService = {
      plantSubject$: of({ plantInfo: { Plant1: '123' } }),
      dashboardTabSubject: of({ tabInfo: { tabIndex: 1} }),
    } as unknown as jest.Mocked<CommonUtilitiesService>;

    router = {
      navigate: jest.fn(),
    } as unknown as jest.Mocked<Router>;

    TestBed.configureTestingModule({
      declarations: [DashboardComponent],
      providers: [
        { provide: ManagerService, useValue: managerService },
        { provide: CommonUtilitiesService, useValue: commonUtilitiesService },
        { provide: Router, useValue: router },
        DatePipe,
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(DashboardComponent);
    component = fixture.componentInstance;

    // Set up the component to trigger ngOnInit
    component.ngOnInit();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should set plantId and call getAllApplicationResults on init', () => {
    // Mock the service methods to return observables
    managerService.getTerminalNotificationCount.mockReturnValue(of({}));
    managerService.getTerminalWorkOrderCount.mockReturnValue(of({}));
    managerService.getTerminalCompleteWorkOrderCount.mockReturnValue(of({}));
    managerService.getTerminalInspectionWorkOrderCount.mockReturnValue(of({}));
    managerService.getTerminalOperationWorkOrderCount.mockReturnValue(of({}));
    managerService.getTerminalCraneOverrideCount.mockReturnValue(of({}));

    component.plantId = '123'; // Set plantId
    component.tabIndex = TabsEnum.EMD;

    component.getAllApplicationResults();

    // Assert that all service methods were called
    expect(managerService.getTerminalNotificationCount).toHaveBeenCalledWith('123', '', '', true);
    expect(managerService.getTerminalWorkOrderCount).toHaveBeenCalledWith('123', true);
    expect(managerService.getTerminalCompleteWorkOrderCount).toHaveBeenCalled();
    expect(managerService.getTerminalInspectionWorkOrderCount).toHaveBeenCalled();
    expect(managerService.getTerminalOperationWorkOrderCount).toHaveBeenCalled();
    expect(managerService.getTerminalCraneOverrideCount).toHaveBeenCalled();
  });

  it('should set login user as I and check for InsWorkOrderListCount()', () => {
    component.loginUser = 'I';
    jest.spyOn(component, 'InsWorkOrderListCount');
    component.getAllApplicationResults();
    expect(component.InsWorkOrderListCount).toHaveBeenCalled();
  });

  it('should update notification count correctly', () => {
    const mockResponse = { d: { results: [{ Priority: '1' }, { Priority: '2' }] } };
    managerService.getTerminalNotificationCount.mockReturnValue(of(mockResponse));

    component.NotificationListCount();

    expect(component.oLength).toBe(2);
    expect(component.oVeryHigh).toBe(1);
    expect(component.oHigh).toBe(1);
    expect(component.dashboardCards.find(card => card.key === dashboardActios.Notification_List)?.count).toBe(2);
  });

  it('should update work order count correctly', () => {
    const mockResponse = { d: { results: [{ PriorityKey: '1' }, { PriorityKey: '2' }] } };
    managerService.getTerminalWorkOrderCount.mockReturnValue(of(mockResponse));

    component.WorkOrderListCount();

    expect(component.oLength).toBe(2);
    expect(component.oVeryHigh).toBe(1);
    expect(component.oHigh).toBe(1);
    expect(component.dashboardCards.find(card => card.key === dashboardActios.Work_Order_List)?.count).toBe(2);
  });

  it('should update complete work order count correctly', () => {
    const mockResponse = { d: { results: [{ PriorityKey: '1' }, { PriorityKey: '2' }] } };
    managerService.getTerminalCompleteWorkOrderCount.mockReturnValue(of(mockResponse));

    component.CompleteWOCount();

    expect(component.oLength).toBe(2);
    expect(component.oVeryHigh).toBe(1);
    expect(component.oHigh).toBe(1);
    const CWOL_Card = component.dashboardCards.find(card => card.key === dashboardActios.Completed_Work_Order_List);
    expect(CWOL_Card?.count).toBe(2);
    expect(CWOL_Card?.countLabel).toBeTruthy(); // Ensure countLabel is set
  });

  it('should update inspection work order count correctly', () => {
    const mockResponse = { d: { results: [{ Priority: '5' }, { Priority: '1' }] } };
    managerService.getTerminalInspectionWorkOrderCount.mockReturnValue(of(mockResponse));

    component.InspectionWOCount();

    expect(component.oLength).toBe(2);
    expect(component.oVeryHigh).toBe(1);
    expect(component.oHigh).toBe(1);
    const ILR_Card = component.dashboardCards.find(card => card.key === dashboardActios.Inspection_List_Report);
    expect(ILR_Card?.count).toBe(2);
    expect(ILR_Card?.countLabel).toBeTruthy(); // Ensure countLabel is set
  });

  it('should update operations count correctly', () => {
    const mockResponse = { d: { results: [{ Priority: '1' }, { Priority: '2' }] } };
    managerService.getTerminalOperationWorkOrderCount.mockReturnValue(of(mockResponse));
    component.OperationsCount();

    const OLR_Card = component.dashboardCards.find(card => card.key === dashboardActios.Operations_List_Report);
    const PR_Card = component.dashboardCards.find(card => card.key === dashboardActios.Parts_Report);
    expect(OLR_Card?.count).toBe(2);
    expect(PR_Card?.count).toBe(0);
    expect(OLR_Card?.countLabel).toBeTruthy(); // Ensure countLabel is set
  });

  it('should update crane override count correctly', () => {
    const mockResponse = { d: { results: [{ Priority: '1' }, { Priority: '2' }] } };
    managerService.getTerminalCraneOverrideCount.mockReturnValue(of(mockResponse));

    component.CraneoverrideCount();

    expect(component.oLength).toBe(2);
    expect(component.oVeryHigh).toBe(1);
    expect(component.oHigh).toBe(1);
    const COR_Card = component.dashboardCards.find(card => card.key === dashboardActios.Crane_Override_Report);
    expect(COR_Card?.count).toBe(2);
    expect(COR_Card?.countLabel).toBeTruthy(); // Ensure countLabel is set
  });

  it('should update oLength, oHigh, oVeryHigh, and WOL_Card correctly', () => {
    const mockResponse = {
      d: { results: [ { PriorityKey: '1' }, { PriorityKey: '2' }, { PriorityKey: '1' }]}
    };

    managerService.getInspectionWorkOrderCount.mockReturnValue(of(mockResponse));
    component.plantId = '123'; 
    component.InsWorkOrderListCount();

    expect(managerService.getInspectionWorkOrderCount).toHaveBeenCalledWith(component.plantId, true);
    expect(component.oLength).toBe(3);
    expect(component.oVeryHigh).toBe(2);
    expect(component.oHigh).toBe(1);
    const WOL_Card = component.inspectioncards.find(card => card.key === dashboardActios.Inspectior_WO_List);
    expect(WOL_Card?.count).toBe(3);
    expect(WOL_Card?.footerInfo).toBe(`2 ${Constants.VERY_HIGH} / 1 ${Constants.HIGH}`);
  });

  //On action button click
  it('should navigate to the correct path with state on action button click', () => {
    const mockData = { path: 'test-path', key: 'Test Name' };
    component.onActionButtonClick(mockData);
    expect(router.navigate).toHaveBeenCalledWith(['/test-path'], {
      state: { woType: 'Test Name' },
    });
  });


  //on card click method
  it('should navigate to the correct path when item has a path and no actions', () => {
    const mockItem = { path: 'card-path', actions: undefined };
    component.onCardClick(mockItem);
    expect(router.navigate).toHaveBeenCalledWith(['/card-path']);
  });

  it('should not navigate when item has actions', () => {
    const mockItem = { path: 'card-path', actions: true };
    component.onCardClick(mockItem);
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('should not navigate when item has no path', () => {
    const mockItem = { path: undefined, actions: undefined };
    component.onCardClick(mockItem);
    expect(router.navigate).not.toHaveBeenCalled();
  });

  //Tab info method
  xit('should call dashboardTabSubject.next with the correct tab index', () => {
    const mockTab = { index: 1 };
    component.tabClick(mockTab);
    expect(commonUtilitiesService.dashboardTabSubject.next).toHaveBeenCalledWith({
      tabIndex: 1,
    });
  });

  it('should return the correct card item when key exists', () => {
    component.inspectioncards = inspection_dashboard_cards;
    const result = component.getInspectionSelectedCardItem('ICWO');
    expect(result).toBe(inspection_dashboard_cards[0]);
  });

  it('should return undefined when key does not exist', () => {
    component.inspectioncards = inspection_dashboard_cards;
    const result = component.getInspectionSelectedCardItem('Non_Existent_Key');
    expect(result).toBeUndefined();
  });

  afterEach(() => {
    component.ngOnDestroy();
  });
  
});
