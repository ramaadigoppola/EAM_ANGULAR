import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CompletedWoListComponent } from './completed-wo-list.component';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { of, Subject } from 'rxjs';
import { ManagerService } from '../../../services/manager.service';
import { CommonUtilitiesService } from '../../../shared/services/common-utilities.service';
import moment from 'moment';
import { DATE_FORMATS, General } from '../../../shared/enums/common.enums';
import { Router } from '@angular/router';
import { format, subDays } from 'date-fns';

describe('CompletedWoListComponent', () => {
  let component: CompletedWoListComponent;
  let fixture: ComponentFixture<CompletedWoListComponent>;

  let routerMock: any;
  let managerServiceMock: any;
  let commonUtilitiesServiceMock: any;

  beforeEach(async () => {

    managerServiceMock = {
      getTerminalCompleteWorkOrderCount: jest.fn().mockReturnValue(of({ d: { results: [] } })),
    };

    commonUtilitiesServiceMock = {
      plantSubject$: of({ plantInfo: { Plant1: 'Plant1', IMflag: 'M' } }),
    };

    routerMock = {
      navigate: jest.fn(),
      url: '/managerdashboard/reports/allcompletedwo'
    };


    await TestBed.configureTestingModule({
      declarations: [CompletedWoListComponent],
      providers: [
        { provide: ManagerService, useValue: managerServiceMock },
        { provide: Router, useValue: routerMock }, 
        { provide: CommonUtilitiesService, useValue: commonUtilitiesServiceMock },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CompletedWoListComponent);
    component = fixture.componentInstance;

    component.setColumnDefs();
    fixture.detectChanges();

  });

  
  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize correctly for completedwo24hrs route', () => {
    routerMock.url = '/managerdashboard/reports/completedwo24hrs';
    fixture = TestBed.createComponent(CompletedWoListComponent);
    component = fixture.componentInstance;

    jest.spyOn(component as any, 'setColumnDefs');
    jest.spyOn(component as any, 'CompleteWOCount');

    component.ngOnInit();

    expect(component.fromDate).toBe(format(subDays(new Date(), 1), DATE_FORMATS.DATE_NUMBER));
    expect(component.gridHeaderName).toBe('Completed WO List for Yesterday');
    expect(component.viewPortHeight).toBe(General.ReportsGridHeight);
    expect(component.showFilters).toBe(false);
    expect(component.plantId).toBe('Plant1');
    expect(component.loginUser).toBe('M');
    expect(component.setColumnDefs).toHaveBeenCalled();
    expect(component.CompleteWOCount).toHaveBeenCalled();
  });


  describe('getCompleteWO', () => {
    it('should update date filters and call CompleteWOCount', () => {
      const completeWOCountSpy = jest.spyOn(component, 'CompleteWOCount');
      const mockFilter = { startDate: '2023-10-01', endDate: '2023-10-31' };

      component.getCompleteWO(mockFilter);

      expect(component.fromDate).toBe(mockFilter.startDate);
      expect(component.toDate).toBe(mockFilter.endDate);
      expect(completeWOCountSpy).toHaveBeenCalled();
    });
  });

  describe('CompleteWOCount', () => {
    it('should update gridData with the response data', (done) => {
      const mockResponse = {
        d: {
          results: [{ OrderId: 'WO123', Equidescr: 'Equipment 1' }],
        },
      };
      managerServiceMock.getTerminalCompleteWorkOrderCount.mockReturnValue(of(mockResponse));

      component.CompleteWOCount();

      setTimeout(() => {
        expect(component.gridData).toEqual(mockResponse.d.results);
        done();
      });
    });
  });

  describe('isInspectionBackground', () => {
    it('should return background color when loginUser is not "I" and ActivityType is "027"', () => {
      component.loginUser = 'U';
      const params = { data: { ActivityType: '027' } };

      const result = component.isInspectionBackground(params);

      expect(result).toEqual({ backgroundColor: '#9433ff36' });
    });

    it('should return null when loginUser is "I"', () => {
      component.loginUser = 'I';
      const params = { data: { ActivityType: '027' } };

      const result = component.isInspectionBackground(params);

      expect(result).toBeNull();
    });

    it('should return null when ActivityType is not "027"', () => {
      component.loginUser = 'U';
      const params = { data: { ActivityType: '123' } };

      const result = component.isInspectionBackground(params);

      expect(result).toBeNull();
    });
  });

  describe('onRowClick', () => {
    it('should navigate to the correct route with state', () => {
      const mockEvent = { data: { OrderId: 'WO123' } };
      const navigateSpy = jest.spyOn(routerMock, 'navigate');
      component.onRowClick(mockEvent);
      expect(navigateSpy).toHaveBeenCalledWith(['/workorder/summary'], {
        state: { workorderNo: 'WO123', isWOComplete: true },
      });
    });

    it('should not navigate when plantId is "*"', () => {
      component.plantId = '*';
      const navigateSpy = jest.spyOn(component['router'], 'navigate');
      component.onRowClick({ data: { OrderId: 'WO123' } });
      expect(navigateSpy).not.toHaveBeenCalled();
    });

  });

  describe('ngOnDestroy', () => {
    it('should unsubscribe from plantsSubscription', () => {
      const unsubscribeSpy = jest.spyOn(component.plantsSubscription, 'unsubscribe');
      component.ngOnDestroy();
      expect(unsubscribeSpy).toHaveBeenCalled();
    });
  });

  it('should define cellStyle function for each column that uses isInspectionBackground', () => {
    component.setColumnDefs();
    component.columnDefs.forEach((columnDef: any) => {
      if (columnDef.cellStyle) {
        expect(typeof columnDef.cellStyle).toBe('function');
        const spy = jest.spyOn(component, 'isInspectionBackground').mockReturnValue({
          backgroundColor: '#9433ff36',
        });
        const mockParams = { data: { ActivityType: '027' } };
        columnDef.cellStyle!(mockParams); 
        expect(spy).toHaveBeenCalledWith(mockParams); 
        spy.mockRestore();
      }
    });
  });

  it('should return formatted date for the "Created On" column', () => {
    const mockParams = {
      data: {
        CreatedDateTime: '2025-01-21T10:00:00Z',
      },
    };
    const expectedFormattedDate = moment(mockParams.data.CreatedDateTime).format(
      DATE_FORMATS.MOMENT_DATE
    );
    component.setColumnDefs();
    const createdOnColumn = component.columnDefs.find(
      (col: any) => col.field === 'CreatedDateTime'
    );
    const result = createdOnColumn?.valueGetter!(mockParams);
    expect(result).toBe(expectedFormattedDate);
  });

  it('should return an empty string if CreatedDateTime is not provided', () => {
    const mockParams = { data: {} };
    component.setColumnDefs();
    const createdOnColumn = component.columnDefs.find(
      (col: any) => col.field === 'CreatedDateTime'
    );
    const result = createdOnColumn?.valueGetter!(mockParams);
    expect(result).toBe('');
  });

  it('should return formatted date range for the "Basic Start - End Date" column', () => {
    const mockParams = {
      data: {
        BasicStartDate: '2025-01-01T08:00:00Z',
        BasicFinishDate: '2025-01-21T18:00:00Z',
      },
    };
    const expectedStartDate = moment(mockParams.data.BasicStartDate).format(
      DATE_FORMATS.MOMENT_DATE
    );
    const expectedEndDate = moment(mockParams.data.BasicFinishDate).format(
      DATE_FORMATS.MOMENT_DATE
    );
    const expectedFormattedRange = `${expectedStartDate} - ${expectedEndDate}`;
    component.setColumnDefs();
    const basicDateColumn = component.columnDefs.find(
      (col: any) => col.field === 'CombinedPeriod'
    );
    const result = basicDateColumn?.valueGetter!(mockParams);
    expect(result).toBe(expectedFormattedRange);
  });

  it('should return only start date if finish date is not provided', () => {
    const mockParams = {
      data: {
        BasicStartDate: '2025-01-01T08:00:00Z',
      },
    };
    const expectedStartDate = moment(mockParams.data.BasicStartDate).format(
      DATE_FORMATS.MOMENT_DATE
    );
    component.setColumnDefs();
    const basicDateColumn = component.columnDefs.find(
      (col: any) => col.field === 'CombinedPeriod'
    );
    const result = basicDateColumn?.valueGetter!(mockParams);
    expect(result).toBe(expectedStartDate);
  });
  
  it('should return only finish date if start date is not provided', () => {
    const mockParams = {
      data: {
        BasicFinishDate: '2025-01-21T18:00:00Z',
      },
    };
    const expectedEndDate = moment(mockParams.data.BasicFinishDate).format(
      DATE_FORMATS.MOMENT_DATE
    );
    component.setColumnDefs();
    const basicDateColumn = component.columnDefs.find(
      (col: any) => col.field === 'CombinedPeriod'
    );
    const result = basicDateColumn?.valueGetter!(mockParams);
    expect(result).toBe(expectedEndDate);
  });
  
  it('should return an empty string if both start and finish dates are not provided', () => {
    const mockParams = { data: {} };
    component.setColumnDefs();
    const basicDateColumn = component.columnDefs.find(
      (col: any) => col.field === 'CombinedPeriod'
    );
    const result = basicDateColumn?.valueGetter!(mockParams);
    expect(result).toBe('');
  });

  it('should return formatted string for the "Plant Name" column', () => {
    const mockParams = {
      data: {
        Plant: 'P001',
        Name1: 'Main Plant',
      },
    };
    const expectedValue = 'P001 - Main Plant';
  
    component.setColumnDefs();
    const plantNameColumn = component.columnDefs.find(
      (col: any) => col.field === 'Plant'
    );
    const result = plantNameColumn?.valueGetter!(mockParams);
    expect(result).toBe(expectedValue);
  });

  it('should return SuperiorEquip value for the "Equipment" column if present', () => {
    const mockParams = {
      data: {
        SuperiorEquip: 'EQ123',
        Equidescr: 'Fallback Equipment',
      },
    };
    const expectedValue = 'EQ123';
  
    component.setColumnDefs();
    const equipmentColumn = component.columnDefs.find(
      (col: any) => col.field === 'SuperiorEquip'
    );
    const result = equipmentColumn?.valueGetter!(mockParams);
    expect(result).toBe(expectedValue);
  });
  
  it('should return Equidescr value for the "Equipment" column if SuperiorEquip is not present', () => {
    const mockParams = {
      data: {
        Equidescr: 'Fallback Equipment',
      },
    };
    const expectedValue = 'Fallback Equipment';
  
    component.setColumnDefs();
    const equipmentColumn = component.columnDefs.find(
      (col: any) => col.field === 'SuperiorEquip'
    );
    const result = equipmentColumn?.valueGetter!(mockParams);
    expect(result).toBe(expectedValue);
  });

  it('should return formatted date and time for the "Completed On" column', () => {
    const mockParams = {
      data: {
        CompDateTime: '20250407153000', // April 7, 2025, 15:30
      },
    };
    const expectedFormattedDate = moment(mockParams.data.CompDateTime, 'YYYYMMDDHHmmss').format('MM/DD/YYYY HH:mm');
  
    component.setColumnDefs();
    const completedOnColumn = component.columnDefs.find(
      (col: any) => col.field === 'CompDateTime'
    );
    const result = completedOnColumn?.valueGetter!(mockParams);
    expect(result).toBe(expectedFormattedDate);
  });

  it('should return an empty string for the "Completed On" column if CompDateTime is an empty string', () => {
    const mockParams = {
      data: {
        CompDateTime: '',
      },
    };
    const expectedFormattedDate = '';
  
    component.setColumnDefs();
    const completedOnColumn = component.columnDefs.find(
      (col: any) => col.field === 'CompDateTime'
    );
    const result = completedOnColumn?.valueGetter!(mockParams);
    expect(result).toBe(expectedFormattedDate);
  });

});
