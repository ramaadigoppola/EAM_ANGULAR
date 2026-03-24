///Crated By: YXJ1R (Pallabi)
///Story: EFEINT2-1394 - Terminal Notification List (03/09/2024)
//Implementation of Notification List Component 

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NotificationListComponent } from './notification-list.component';
import { ManagerService } from '../../../../services/manager.service';
import { Router } from '@angular/router';
import { CommonUtilitiesService } from '../../../../shared/services/common-utilities.service';
import { of } from 'rxjs';
import { CommonModule } from '@angular/common';
import { SharedModule } from '../../../../shared/shared.module';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import moment from 'moment';
import { DATE_FORMATS } from '../../../../shared/enums/common.enums';

describe('NotificationListComponent', () => {
  let component: NotificationListComponent;
  let fixture: ComponentFixture<NotificationListComponent>;
  let mockManagerService: any;
  let mockRouter: any;
  let mockCommonUtilitiesService: any;

  beforeEach(async () => {

    mockManagerService = {
      getTerminalNotificationCount: jest.fn().mockReturnValue(of({ d: { results: [] } }))
    };

    mockRouter = {
      navigate: jest.fn()
    };

    mockCommonUtilitiesService = {
      plantSubject$: of({ plantInfo: { Plant1: 'Plant A' } }),
    };

    await TestBed.configureTestingModule({
      declarations: [NotificationListComponent],
      providers: [
        { provide: ManagerService, useValue: mockManagerService },
        { provide: Router, useValue: mockRouter },
        { provide: CommonUtilitiesService, useValue: mockCommonUtilitiesService }
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(NotificationListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set viewport height and date ranges when from reports route', () => {
    mockRouter.url = '/managerdashboard/reports/managerNotificationReport';
    component.ngOnInit();
    
    expect(component.viewPortHeight).toBeDefined();
    expect(component.todaysDate).toBe(moment().format(DATE_FORMATS.DATE_SERVER));
    expect(component.date7DaysAgo).toBe(moment().subtract(7, 'days').format(DATE_FORMATS.DATE_SERVER));
  });
  

  it('should initialize and subscribe to plantSubject$', () => {
    component.ngOnInit();

    expect(component.plantName).toBe('Plant A');
    expect(component.columnDefs.length).toBeGreaterThan(0);
  });

  it('should set column definitions correctly', () => {
    component.setColumnDefs();

    const firstColumn = component.columnDefs[0];
    expect(firstColumn.headerName).toBe('Plant Name');
    expect(firstColumn.field).toBe('Plant');
  });

  it('should fetch the notification list and set gridData', () => {
    const mockResponse = {
      d: {
        results: [
          {
            EquipNum: 'E001',
            EquipDesc: 'Equipment 1',
            CreatedDateTime: '2025-01-08T12:03:43.221Z',
          },
        ],
      },
    };

    mockManagerService.getTerminalNotificationCount.mockReturnValue(of(mockResponse));

    component.getNotificationList();

    expect(mockManagerService.getTerminalNotificationCount).toHaveBeenCalledWith('Plant A', '', '');
    expect(component.gridData).toEqual(mockResponse.d.results);
  });

  it('should not navigate if plantName is "*"', () => {
    component.plantName = '*';
    const event = { data: { NotifNum: '99999' } };
    component.onRowClick(event);
  
    expect(mockRouter.navigate).not.toHaveBeenCalled();
  });
  

  it('should navigate to the correct route on row click', () => {
    const event = {
      data: {
        NotifNum: '12345',
      },
    };
    component.onRowClick(event);
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/notification/summary'], {
      state: { notifyNo: '12345' },
    });

  });

  it('should update date range and fetch notifications on filter applied', () => {
    const spy = jest.spyOn(component, 'getNotificationList');
    const filter = {
      startDate: '2025-01-01',
      endDate: '2025-01-08'
    };
  
    component.onFilterApplied(filter);
  
    expect(component.date7DaysAgo).toBe('2025-01-01');
    expect(component.todaysDate).toBe('2025-01-08');
    expect(spy).toHaveBeenCalled();
  });
  

  it('should format CreatedDateTime correctly in column definitions', () => {
    component.setColumnDefs();

    const createdOnColumn = component.columnDefs.find((col: any) => col.field === 'CreatedDateTime');
    
    if (createdOnColumn && createdOnColumn.valueGetter) {
      const formattedDate = createdOnColumn.valueGetter({
        data: { CreatedDateTime: '2025-01-08T12:03:43.221Z' },
      });

      expect(formattedDate).toBe(moment('2025-01-08T12:03:43.221Z').format(DATE_FORMATS.MOMENT_DATE));
    } else {
      fail('CreatedDateTime column is not defined or does not have a valueGetter.');
    }
  });

  describe('NotificationListComponent - ColumnDefs', () => {
    let component: NotificationListComponent;

    beforeEach(() => {
      component = new NotificationListComponent(
        {} as ManagerService,
        {} as Router,
        {} as CommonUtilitiesService
      );
    });

    it('should return SuperiorEquip if present for Equipment column valueGetter', () => {
      component.setColumnDefs();
      const equipmentColumn = component.columnDefs.find((col: any) => col.field === 'EquipNum');
      const result = equipmentColumn?.valueGetter?.({ data: { SuperiorEquip: 'Equip123', EquipDesc: 'Equipment A' } });
      expect(result).toBe('Equip123');
    });

    it('should return EquipDesc if SuperiorEquip is not present for Equipment column valueGetter', () => {
      component.setColumnDefs();
      const equipmentColumn = component.columnDefs.find((col: any) => col.field === 'EquipNum');
      const result = equipmentColumn?.valueGetter?.({ data: { EquipDesc: 'Equipment A' } });
      expect(result).toBe('Equipment A');
    });

    it('should return EquipDesc if SuperiorEquip is present for Sub-Equipment column valueGetter', () => {
      component.setColumnDefs();
      const subEquipmentColumn = component.columnDefs.find((col: any) => col.field === 'EquipDesc');
      const result = subEquipmentColumn?.valueGetter?.({ data: { SuperiorEquip: 'Equip123', EquipDesc: 'Sub-Equipment A' } });
      expect(result).toBe('Sub-Equipment A');
    });

    it('should return "--" if SuperiorEquip is not present for Sub-Equipment column valueGetter', () => {
      component.setColumnDefs();
      const subEquipmentColumn = component.columnDefs.find((col: any) => col.field === 'EquipDesc');
      const result = subEquipmentColumn?.valueGetter?.({ data: {} });
      expect(result).toBe('--');
    });

    it('should format CreatedDateTime correctly in Created On column valueGetter', () => {
      component.setColumnDefs();
      const createdOnColumn = component.columnDefs.find((col: any) => col.field === 'CreatedDateTime');
      const result = createdOnColumn?.valueGetter?.({ data: { CreatedDateTime: '2025-01-08T12:03:43.221Z' } });
      expect(result).toBe(moment('2025-01-08T12:03:43.221Z').format(DATE_FORMATS.MOMENT_DATE));
    });

    it('should return an empty string if CreatedDateTime is not present for Created On column valueGetter', () => {
      component.setColumnDefs();
      const createdOnColumn = component.columnDefs.find((col: any) => col.field === 'CreatedDateTime');
      const result = createdOnColumn?.valueGetter?.({ data: {} });
      expect(result).toBe('');
    });
  });

  //ColumnDefs
  it('should return the correct HTML for "High" priority', () => {
    const priorityColumn: any = component.columnDefs.find((col: any) => col.headerName === 'Priority');
    const params = { value: '1-High' };
    const result = priorityColumn.cellRenderer(params);
    expect(result).toBe('<div class="priority high-priority">High</div>');
  });

  it('should return the correct HTML for "Medium" priority', () => {
    const priorityColumn: any = component.columnDefs.find((col: any) => col.headerName === 'Priority');
    const params = { value: '2-Medium' };
    const result = priorityColumn.cellRenderer(params);
    expect(result).toBe('<div class="priority medium-priority">Medium</div>');
  });

  it('should return the correct HTML for "Very High" priority', () => {
    const priorityColumn: any = component.columnDefs.find((col: any) => col.headerName === 'Priority');
    const params = { value: '3-Very High' };
    const result = priorityColumn.cellRenderer(params);
    expect(result).toBe('<div class="priority very-high-priority">Very High</div>');
  });

  it('should return the correct HTML for "Low" priority', () => {
    const priorityColumn: any = component.columnDefs.find((col: any) => col.headerName === 'Priority');
    const params = { value: '4-Low' };
    const result = priorityColumn.cellRenderer(params);
    expect(result).toBe('<div class="priority low-priority">Low</div>');
  });

  it('should return an empty string if value is undefined', () => {
    const priorityColumn: any = component.columnDefs.find((col: any) => col.headerName === 'Priority');
    const params = { value: undefined };
    const result = priorityColumn.cellRenderer(params);
    expect(result).toBe('');
  });

  it('should return a div without a class when the priority is unknown', () => {
    const priorityColumn: any = component.columnDefs.find((col: any) => col.headerName === 'Priority');
    const params = { value: '5-Unknown' };
    const result = priorityColumn.cellRenderer(params);
    expect(result).toBe('<div class="priority ">Unknown</div>');
  });

});


