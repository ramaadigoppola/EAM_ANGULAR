import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReportsComponent } from './reports.component';
import { of } from 'rxjs';
import { Router } from '@angular/router';
import { ManagerService } from '../../../services/manager.service';
import { ManagerDashboardReportService } from '../../../services/manager-reports.service';
import { CommonUtilitiesService } from '../../../shared/services/common-utilities.service';
import { DatePipe } from '@angular/common';
import { dashboardActios } from '../../../shared/enums/common.enums';
import { Constants } from '../../../configs/common-constants';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from '@angular/core';

describe('ReportsComponent', () => {
  let component: ReportsComponent;
  let fixture: ComponentFixture<ReportsComponent>;

  let mockRouter: any;
  let mockManagerService: any;
  let mockManagerReportService: any;
  let mockCommonUtilitiesService: any;
  let mockSelectedCard: any;

  beforeEach(async () => {

    mockRouter = {
      events: of({}),
      url: '/reports',
      navigate: jest.fn()
    };

    mockSelectedCard = {
      countLabel: '',
    };

    mockManagerService = {
      getTerminalCompleteWorkOrderCount: jest.fn().mockReturnValue(of({ d: { results: [] } })),
      getTerminalOperationWorkOrderCount: jest.fn().mockReturnValue(of({ d: { results: [] } })),
      getTerminalNotificationCount: jest.fn().mockReturnValue(of({ d: { results: [] } })),
      getTerminalInspectionWorkOrderCount:jest.fn().mockReturnValue(of({ d: { results: [] } })),
    };

    mockManagerReportService = {
      getManagerReportTerminalWorkOrderCount: jest.fn().mockReturnValue(of({ d: { results: [] } })),
      getCraneOverrideCount:jest.fn().mockReturnValue(of({ d: { results: [] } })),
    };

    mockCommonUtilitiesService = {
      plantSubject$: of({
        plantInfo: {
          Plant1: 'TestPlantId'
        }
      })
    };

    await TestBed.configureTestingModule({
      declarations: [ReportsComponent],
      providers: [
        { provide: Router, useValue: mockRouter },
        { provide: ManagerService, useValue: mockManagerService },
        { provide: ManagerDashboardReportService, useValue: mockManagerReportService },
        { provide: CommonUtilitiesService, useValue: mockCommonUtilitiesService },
        DatePipe
      ],
      schemas: [NO_ERRORS_SCHEMA, CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();
    
    fixture = TestBed.createComponent(ReportsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should subscribe to plantSubject$ on init and call getAllApplicationResults', () => {
    const spy = jest.spyOn(component as any, 'getAllApplicationResults');
    component.ngOnInit();
    expect(component.plantId).toBe('TestPlantId');
    expect(spy).toHaveBeenCalled();
  });

  it('should determine child route correctly in checkRoute', () => {
    mockRouter.url = '/some-other-path';
    component.checkRoute();
    expect(component.isChildRoute).toBe(true);

    mockRouter.url = '/reports';
    component.checkRoute();
    expect(component.isChildRoute).toBe(true);
  });

  it('should unsubscribe from plantSubject$ on destroy', () => {
    component.ngOnInit();
    const unsubscribeSpy = jest.spyOn(component.plantsSubscription, 'unsubscribe');
    component.ngOnDestroy();
    expect(unsubscribeSpy).toHaveBeenCalled();
  });

  it('should call router.navigate on onActionButtonClick', () => {
    const data = { path: 'some-path', key: 'some-key' };
    component.onActionButtonClick(data);
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/some-path'], { state: { woType: 'some-key' } });
  });

  it('should call router.navigate on card click if path exists', () => {
    const item = { path: 'target', actions: false };
    component.onCardClick(item);
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/target']);
  });

  describe('getAllApplicationResults', () => {
    it('should call all report-related methods', () => {
      const workOrderSpy = jest.spyOn(component, 'WorkOrderListCount').mockImplementation(() => {});
      const completeWO7Spy = jest.spyOn(component, 'CompleteWOCount7Days').mockImplementation(() => {});
      const completeWO24Spy = jest.spyOn(component, 'CompleteWOCount24Hours').mockImplementation(() => {});
      const opWO7Spy = jest.spyOn(component, 'OperationWorkOrderCount7Days').mockImplementation(() => {});
      const notifSpy = jest.spyOn(component, 'AllNotifcationList').mockImplementation(() => {});
      const partsSpy = jest.spyOn(component, 'partsReportCount').mockImplementation(() => {});
  
      component.getAllApplicationResults();
  
      expect(workOrderSpy).toHaveBeenCalled();
      expect(completeWO7Spy).toHaveBeenCalled();
      expect(completeWO24Spy).toHaveBeenCalled();
      expect(opWO7Spy).toHaveBeenCalled();
      expect(notifSpy).toHaveBeenCalled();
      expect(partsSpy).toHaveBeenCalled();
    });
  });

  describe('getSelectedCardItem', () => {
    it('should return the correct card by key', () => {
      const testKey = component.managerReportCards[0].key;
      const result = component.getSelectedCardItem(testKey);
      expect(result).toBeDefined();
      expect(result?.key).toBe(testKey);
    });
  
    it('should return undefined if card key does not match', () => {
      const result = component.getSelectedCardItem('non_existing_key');
      expect(result).toBeUndefined();
    });
  });

  describe('WorkOrderListCount', () => {
    it('should call managerReportService for each card config and update card data correctly', () => {
      
      jest.clearAllMocks();
      
      const mockResponse = {
        d: {
          results: [
            { PriorityKey: '1' },
            { PriorityKey: '2' },
            { PriorityKey: '3' },
          ],
        },
      };
  
      const spy = jest.spyOn(component['managerReportService'], 'getManagerReportTerminalWorkOrderCount')
        .mockReturnValue(of(mockResponse));
  
      const cardSpy = jest.spyOn(component, 'getSelectedCardItem');
  
      // Set up mock managerReportCards
      component['managerReportCards'] = [
        {
          key: dashboardActios.Opened_Work_Orders, 
          count: 0, 
          footerInfo: '',
          title: ''
        },
        {
          key: dashboardActios.openedworkorders24hrs, 
          count: 0, 
          footerInfo: '',
          title: ''
        },
        {
          key: dashboardActios.Opened_Work_Orders_7Days, 
          count: 0, 
          footerInfo: '',
          title: ''
        }
      ];
  
      component.WorkOrderListCount();
  
      expect(spy).toHaveBeenCalledTimes(3);
      expect(cardSpy).toHaveBeenCalledTimes(3);
  
    });
  });

  it('should update complete work order count correctly', () => {
    const mockResponse = { d: { results: [{ PriorityKey: '1' }, { PriorityKey: '2' }] } };
    mockManagerService.getTerminalCompleteWorkOrderCount.mockReturnValue(of(mockResponse));

    component.CompleteWOCount7Days();

    expect(component.oLength).toBe(2);
    expect(component.oVeryHigh).toBe(1);
    expect(component.oHigh).toBe(1);
    const CWOL_Card = component.managerReportCards.find(card => card.key === dashboardActios.All_Completed_WO);
    expect(CWOL_Card?.count).toBe(2);
    expect(CWOL_Card?.countLabel).toBeTruthy(); // Ensure countLabel is set
  });

  it('should update complete work order count 24 Hrs correctly', () => {
    const mockResponse = { d: { results: [{ PriorityKey: '1' }, { PriorityKey: '2' }] } };
    mockManagerService.getTerminalCompleteWorkOrderCount.mockReturnValue(of(mockResponse));

    component.CompleteWOCount24Hours();

    expect(component.oLength).toBe(2);
    expect(component.oVeryHigh).toBe(1);
    expect(component.oHigh).toBe(1);
    const CWOL_Card = component.managerReportCards.find(card => card.key === dashboardActios.Completed_WO_24HR);
    expect(CWOL_Card?.count).toBe(2);
    expect(CWOL_Card?.footerInfo).toBeTruthy(); 
  });

  it('should update operations count correctly', () => {
    const mockResponse = { d: { results: [{ Priority: '1' }, { Priority: '2' }] } };
    mockManagerService.getTerminalOperationWorkOrderCount.mockReturnValue(of(mockResponse));
    component.OperationWorkOrderCount7Days();

    const OLR_Card = component.managerReportCards.find(card => card.key === dashboardActios.Operations_List_Report);
    expect(OLR_Card?.count).toBe(2);
    expect(OLR_Card?.countLabel).toBeTruthy(); 
  });

  it('should update parts report count correctly', () => {
    const mockResponse = { d: { results: [{ Priority: '1' }, { Priority: '2' }] } };
    mockManagerService.getTerminalOperationWorkOrderCount.mockReturnValue(of(mockResponse));
    component.partsReportCount();

    const PR_Card = component.managerReportCards.find(card => card.key === dashboardActios.Parts_Report);
    expect(PR_Card?.count).toBe(0);
    expect(PR_Card?.countLabel).toBeTruthy(); // Ensure countLabel is set
  });

  it('should update notification count correctly', () => {
    const mockResponse = { d: { results: [{ Priority: '1' }, { Priority: '2' }] } };
    mockManagerService.getTerminalNotificationCount.mockReturnValue(of(mockResponse));

    component.AllNotifcationList();

    expect(component.oLength).toBe(2);
    expect(component.oVeryHigh).toBe(1);
    expect(component.oHigh).toBe(1);
    expect(component.managerReportCards.find(card => card.key === dashboardActios.Notification_List)?.count).toBe(2);
  });


  it('should calculate AllInspectionListCount correctly', () => {
    mockManagerService.getTerminalInspectionWorkOrderCount.mockReturnValue(
      of({
        d: {
          results: [
            { Priority: '5' },
            { Priority: '1' },
            { Priority: '3' },
          ],
        },
      })
    );

    component.AllInspectionListCount();

    expect(component.oLength).toBe(3);
    expect(component.oVeryHigh).toBe(1);
    expect(component.oHigh).toBe(1);
  });

  it('should calculate partsReportCount correctly', () => {
    mockManagerService.getTerminalOperationWorkOrderCount.mockReturnValue(
      of({
        d: {
          results: [
            { Priority: '1', PartDetails: 'A' },
            { Priority: '2', PartDetails: 'B' },
            { Priority: '3', PartDetails: null },
            { Priority: '3', PartDetails: '' },
          ],
        },
      })
    );

    component.partsReportCount();

    expect(component.oLength).toBe(2);
    expect(component.oVeryHigh).toBe(1);
    expect(component.oHigh).toBe(1);
  });

  it('should calculate craneoverideReportCount correctly', () => {
    mockManagerReportService.getCraneOverrideCount.mockReturnValue(
      of({
        d: {
          results: [
            { Priority: '1', PartDetails: 'X' },
            { Priority: '2', PartDetails: 'Y' },
            { Priority: '3', PartDetails: null },
          ],
        },
      })
    );

    component.craneoverideReportCount();

    expect(component.oLength).toBe(2);
    expect(component.oVeryHigh).toBe(1);
    expect(component.oHigh).toBe(1);
  });

});
