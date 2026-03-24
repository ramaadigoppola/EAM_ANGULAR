import { TestBed, ComponentFixture, tick, fakeAsync } from '@angular/core/testing';
import { ListMeasurementComponent } from './list-measurement.component';
import { CommonUtilitiesService } from '../../../shared/services/common-utilities.service';
import { ManagerService } from '../../../services/manager.service';
import { Router } from '@angular/router';
import { of, Subject } from 'rxjs';
import * as dateFns from 'date-fns';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import moment from 'moment';
import { General } from '../../../shared/enums/common.enums';

// Mock date-fns module
jest.mock('date-fns', () => ({
  ...jest.requireActual('date-fns'),
  isToday: jest.fn(),
}));

describe('ListMeasurementComponent', () => {
  let component: ListMeasurementComponent;
  let fixture: ComponentFixture<ListMeasurementComponent>;
  let commonUtilitiesServiceMock: any;
  let managerServiceMock: any;
  let routerMock: any;

  beforeEach(async () => {
    commonUtilitiesServiceMock = {
      plantSubject$: new Subject(),
      getFormattedDate: jest.fn().mockReturnValue('Jan 1, 2023'),
    };

    managerServiceMock = {
      getMeasurementList: jest.fn().mockReturnValue(of({ results: [] })),
    };

    routerMock = {
      navigate: jest.fn(),
      url: '/managerdashboard/measurements', // Default URL
    };

    await TestBed.configureTestingModule({
      declarations: [ListMeasurementComponent],
      providers: [
        { provide: CommonUtilitiesService, useValue: commonUtilitiesServiceMock },
        { provide: ManagerService, useValue: managerServiceMock },
        { provide: Router, useValue: routerMock },
      ],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(ListMeasurementComponent);
    component = fixture.componentInstance;

    // Set up isToday mock implementation
    (dateFns.isToday as jest.Mock).mockImplementation((date: string | number | Date) => {
      const parsedDate = typeof date === 'string' || typeof date === 'number' ? new Date(date) : date;
      if (!(parsedDate instanceof Date) || isNaN(parsedDate.getTime())) {
        return false; // Handle invalid dates
      }
      const today = new Date();
      return (
        parsedDate.getDate() === today.getDate() &&
        parsedDate.getMonth() === today.getMonth() &&
        parsedDate.getFullYear() === today.getFullYear()
      );
    });
  });

  afterEach(() => {
    commonUtilitiesServiceMock.plantSubject$.complete();
    fixture.destroy();
    jest.clearAllMocks();
    jest.restoreAllMocks(); // Restore original implementations
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should set viewPortHeight and isMeasurementViewReport for measurementsReport URL', fakeAsync(() => {
      routerMock.url = '/managerdashboard/measurementsReport';
      const plantInfoMock = { plantInfo: { Plant1: 'Plant123' } };
      jest.spyOn(component, 'getMasurementsList');

      component.ngOnInit();
      commonUtilitiesServiceMock.plantSubject$.next(plantInfoMock);
      tick();

      expect(component.viewPortHeight).toBe('195px');
      expect(component.isMeasurementViewReport).toBe(true);
      expect(component.plantId).toBe('Plant123');
      expect(component.getMasurementsList).toHaveBeenCalled();
    }));

    it('should set viewPortHeight and isMeasurementViewReport for non-measurementsReport URL', fakeAsync(() => {
      routerMock.url = '/managerdashboard/measurements';
      const plantInfoMock = { plantInfo: { Plant1: 'Plant123' } };
      jest.spyOn(component, 'getMasurementsList');

      component.ngOnInit();
      commonUtilitiesServiceMock.plantSubject$.next(plantInfoMock);
      tick();

      expect(component.viewPortHeight).toBe(General.FiltersGridHeight);
      expect(component.isMeasurementViewReport).toBe(false);
      expect(component.plantId).toBe('Plant123');
      expect(component.getMasurementsList).toHaveBeenCalled();
    }));

    it('should not call getMasurementsList if plantInfo is missing', fakeAsync(() => {
      jest.spyOn(component, 'getMasurementsList');

      component.ngOnInit();
      commonUtilitiesServiceMock.plantSubject$.next({});
      tick();

      expect(component.plantId).toBe('');
      expect(component.getMasurementsList).not.toHaveBeenCalled();
    }));
  });

  describe('getMasurementsList', () => {
    it('should set gridData and call setColumnDefs when data is returned', () => {
      const mockData = {
        results: [
          {
            Plant: 'Plant1',
            Name1: 'Name1',
            EquipDescr: 'Equipment1',
            LastCaptDateTime: '/Date(1234567890123)/',
            LastReading: '100',
          },
        ],
      };
      managerServiceMock.getMeasurementList.mockReturnValue(of(mockData));
      jest.spyOn(component, 'setColumnDefs');

      component.plantId = 'Plant123';
      component.getMasurementsList();

      expect(managerServiceMock.getMeasurementList).toHaveBeenCalledWith('Plant123');
      expect(component.gridData).toEqual(mockData.results);
      expect(component.setColumnDefs).toHaveBeenCalled();
    });

    it('should not set gridData or call setColumnDefs if no results', () => {
      managerServiceMock.getMeasurementList.mockReturnValue(of({ results: [] }));
      jest.spyOn(component, 'setColumnDefs');

      component.getMasurementsList();

      expect(component.gridData).toEqual([]);
      expect(component.setColumnDefs).not.toHaveBeenCalled();
    });
  });

  describe('setColumnDefs', () => {
    beforeEach(() => {
      component.setColumnDefs();
    });

    it('should define columnDefs with correct length', () => {
      expect(component.columnDefs).toBeDefined();
      expect(component.columnDefs.length).toBe(6);
    });

    it('should configure Plant Name (rowGroup) column correctly when isMeasurementViewReport is true', () => {
      component.isMeasurementViewReport = true;
      component.setColumnDefs();

      const plantRowGroupColumn = component.columnDefs[0];
      expect(plantRowGroupColumn.headerName).toBe('Plant Name');
      expect(plantRowGroupColumn.field).toBe('Plant');
      expect(plantRowGroupColumn.rowGroup).toBe(true);
      expect(plantRowGroupColumn.hide).toBe(true);
      expect(plantRowGroupColumn.exportToExcel).toBe(false);

      const valueGetter = plantRowGroupColumn.valueGetter({ data: { Plant: 'Plant1', Name1: 'Name1' } });
      expect(valueGetter).toBe('Plant1 - Name1');
    });

    it('should configure Plant Name (visible) column correctly when isMeasurementViewReport is true', () => {
      component.isMeasurementViewReport = true;
      component.setColumnDefs();

      const plantVisibleColumn = component.columnDefs[1];
      expect(plantVisibleColumn.headerName).toBe('Plant Name');
      expect(plantVisibleColumn.field).toBe('Plant');
      expect(plantVisibleColumn.hide).toBe(false);
      expect(plantVisibleColumn.suppressMenu).toBe(false);
      expect(plantVisibleColumn.exportToExcel).toBe(false);

      jest.spyOn(component, 'getColor').mockReturnValue('#4F772C');
      const cellRenderer = plantVisibleColumn.cellRenderer({
        data: { Plant: 'Plant1', Name1: 'Name1', LastCaptDateTime: '/Date(1234567890123)/' },
      });
      expect(cellRenderer).toContain('<i class="fa-solid fa-circle icon" style="color: #4F772C;');
      expect(cellRenderer).toContain('Plant1 - Name1');
    });

    it('should configure Equipment column correctly', () => {
      component.isMeasurementViewReport = false;
      component.setColumnDefs();

      const equipmentColumn = component.columnDefs[3];
      expect(equipmentColumn.headerName).toBe('Equipment');
      expect(equipmentColumn.field).toBe('EquipDescr');
      expect(equipmentColumn.minWidth).toBe(380);

      jest.spyOn(component, 'getColor').mockReturnValue('#e30202');
      const cellRenderer = equipmentColumn.cellRenderer({
        data: { EquipDescr: 'Equipment1', LastCaptDateTime: '/Date(1234567890123)/' },
      });
      expect(cellRenderer).toContain('<i class="fa-solid fa-circle icon" style="color: #e30202;');
      expect(cellRenderer).toContain('Equipment1');

      const cellRendererWithDesc = equipmentColumn.cellRenderer({
        data: { EquipDesc: 'Equipment2', LastCaptDateTime: '/Date(1234567890123)/' },
      });
      expect(cellRendererWithDesc).toContain('Equipment2');

      component.isMeasurementViewReport = true;
      component.setColumnDefs();
      const cellRendererReport = component.columnDefs[3].cellRenderer({
        data: { EquipDescr: 'Equipment1', LastCaptDateTime: '/Date(1234567890123)/' },
      });
      expect(cellRendererReport).toBe('Equipment1');
    });

    it('should configure Last Captured column correctly', () => {
      const lastCapturedColumn = component.columnDefs[4];
      expect(lastCapturedColumn.headerName).toBe('Last Captured');
      expect(lastCapturedColumn.field).toBe('LastCaptDateTime');
      expect(lastCapturedColumn.minWidth).toBe(300);

      const valueGetter = lastCapturedColumn.valueGetter({
        data: { LastCaptDateTime: '/Date(1234567890123)/' },
      });
      expect(valueGetter).toBe('Jan 1, 2023');
      expect(commonUtilitiesServiceMock.getFormattedDate).toHaveBeenCalledWith('/Date(1234567890123)/');

      const valueGetterNoDate = lastCapturedColumn.valueGetter({ data: {} });
      expect(valueGetterNoDate).toBe('--');
    });

    it('should configure Engine Hours column correctly when isMeasurementViewReport is false', () => {
      component.isMeasurementViewReport = false;
      component.setColumnDefs();

      const engineHoursColumn = component.columnDefs[5];
      expect(engineHoursColumn.headerName).toBe('Engine Hours');
      expect(engineHoursColumn.field).toBe('LastReading');
      expect(engineHoursColumn.hide).toBe(false);
      expect(engineHoursColumn.exportToExcel).toBe(true);

      const valueGetter = engineHoursColumn.valueGetter({ data: { LastReading: '100 hours' } });
      expect(valueGetter).toBe('100 hours');

      const valueGetterNoReading = engineHoursColumn.valueGetter({ data: {} });
      expect(valueGetterNoReading).toBe('--');
    });
  });

  describe('getColor', () => {
    it('should return green (#4F772C) for today’s date', () => {
      const today = new Date().getTime();
      (dateFns.isToday as jest.Mock).mockReturnValue(true); // Override for this test
      const result = component.getColor(`/Date(${today})/`);
      expect(result).toBe('#4F772C');
      expect(dateFns.isToday).toHaveBeenCalled();
    });

    it('should return red (#e30202) for non-today date', () => {
      const pastDate = new Date('2023-01-01').getTime();
      (dateFns.isToday as jest.Mock).mockReturnValue(false); // Override for this test
      const result = component.getColor(`/Date(${pastDate})/`);
      expect(result).toBe('#e30202');
      expect(dateFns.isToday).toHaveBeenCalled();
    });

    it('should return red (#e30202) for invalid date format', () => {
      const result = component.getColor('InvalidDate');
      expect(result).toBe('#e30202');
      expect(dateFns.isToday).not.toHaveBeenCalled();
    });

    it('should return red (#e30202) for invalid timestamp', () => {
      const result = component.getColor('/Date(NaN)/');
      expect(result).toBe('#e30202');
      expect(dateFns.isToday).not.toHaveBeenCalled();
    });
  });

  describe('getFormattedCreatedByDateTime', () => {
    it('should call commonUtilitiesService.getFormattedDate', () => {
      const mockDate = '/Date(1234567890123)/';
      const result = component.getFormattedCreatedByDateTime(mockDate);

      expect(commonUtilitiesServiceMock.getFormattedDate).toHaveBeenCalledWith(mockDate);
      expect(result).toBe('Jan 1, 2023');
    });
  });

  describe('dateTimeComparator', () => {
    it('should return 0 when both dates are invalid', () => {
      const result = component.dateTimeComparator('invalid', 'invalid');
      expect(result).toBe(0);
    });

    it('should return -1 when date1 is invalid and date2 is valid', () => {
      const validDate = '01/01/2023 | 12:00';
      const result = component.dateTimeComparator('invalid', validDate);
      expect(result).toBe(-1);
    });

    it('should return 1 when date1 is valid and date2 is invalid', () => {
      const validDate = '01/01/2023 | 12:00';
      const result = component.dateTimeComparator(validDate, 'invalid');
      expect(result).toBe(1);
    });

    it('should compare valid dates correctly', () => {
      const date1 = '01/01/2023 | 12:00';
      const date2 = '01/02/2023 | 12:00';
      const result = component.dateTimeComparator(date1, date2);
      expect(result).toBeLessThan(0);
    });
  });

  describe('selectHandler', () => {
    it('should navigate to update page when not in measurementsReport', () => {
      component.currentUrl = '/managerdashboard/measurements';
      const eventMock = { data: { EquipDescr: 'Equipment1' } };
      component.gridData = [
        {
          EquipDescr: 'Equipment1',
          Plant: '',
          Name1: '',
          EquipNumber: '',
          CurrReading: '',
          LastCaptBy: '',
          LastCaptByName: '',
          LastCaptDateTime: '',
          LastReading: '',
          MaintIntv: '',
          MeasDocNo: '',
          MeasPoint: '',
          MeasPtNumber: '',
        },
      ];

      component.selectHandler(eventMock);

      expect(routerMock.navigate).toHaveBeenCalledWith(['/measurements/update'], {
        state: {
          measurementsData: eventMock.data,
          measurementList: component.gridData,
        },
      });
    });

    it('should not navigate when in measurementsReport', () => {
      component.currentUrl = '/managerdashboard/measurementsReport';
      const eventMock = { data: { EquipDescr: 'Equipment1' } };
      component.selectHandler(eventMock);

      expect(routerMock.navigate).not.toHaveBeenCalled();
    });
  });

  it('should unsubscribe in ngOnDestroy', () => {
    component.plantsSubscription = { unsubscribe: jest.fn() } as any;
    component.ngOnDestroy();
    expect(component.plantsSubscription.unsubscribe).toHaveBeenCalled();
  });
});