import { TerminalInspectionDashboardComponent } from './terminal-inspection-dashboard.component';
import { ManagerService } from '../../services/manager.service';
import { ActivatedRoute } from '@angular/router';
import { BehaviorSubject, of, Subject } from 'rxjs';
import moment from 'moment';
import { DATE_FORMATS } from '../../shared/enums/common.enums';
import { CommonUtilitiesService } from '../../shared/services/common-utilities.service';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from '@angular/core';

describe('TerminalDashboardComponent', () => {
  let component: TerminalInspectionDashboardComponent;
  let fixture: ComponentFixture<TerminalInspectionDashboardComponent>;
  let managerServiceMock: jest.Mocked<ManagerService>;
  let commonUtilsMock: Partial<CommonUtilitiesService>;
  let plantSubject$: Subject<any>;

  let routeParams$: BehaviorSubject<any>;
  let activatedRouteMock: Partial<ActivatedRoute>;

  beforeEach(async () => {

    plantSubject$ = new Subject();

    routeParams$ = new BehaviorSubject({}); 
    activatedRouteMock = { params: routeParams$.asObservable() }; 

    managerServiceMock = {
      getTerminalDetails: jest.fn().mockReturnValue(of({ d: { results: [{ Round1: '10', Round2: '20' }] } })),
      getEquipmentsList: jest.fn().mockReturnValue(of({ d: { results: [] } }))
    } as any;

    commonUtilsMock = {
      plantSubject$: plantSubject$
    };

    await TestBed.configureTestingModule({
      declarations: [TerminalInspectionDashboardComponent],
      providers: [
        { provide: ManagerService, useValue: managerServiceMock },
        { provide: ActivatedRoute, useValue: activatedRouteMock },
        { provide: CommonUtilitiesService, useValue: commonUtilsMock }
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TerminalInspectionDashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('ngOnInit', () => {

    it('should call setColumnDefs on initialization', () => {
      jest.spyOn(component, 'setColumnDefs');
      component.ngOnInit();
      expect(component.setColumnDefs).toHaveBeenCalled();
    });
  
    it('should subscribe to plantSubject$ if plantName is not set', () => {
      jest.spyOn(component, 'getPlantEquipmentDetails');
  
      component.ngOnInit();
      fixture.detectChanges(); 
  
      plantSubject$.next({ plantInfo: { Plant1: 'MockPlant' } });
  
      expect(component.plantName).toBe('MockPlant');
      expect(component.getPlantEquipmentDetails).toHaveBeenCalled();
    });

    it('should subscribe to route params and set plantName from route', () => {
      jest.spyOn(component, 'getPlantEquipmentDetails');
      routeParams$.next({ id: 'TestPlant' });
  
      component.ngOnInit();
      fixture.detectChanges();
  
      expect(component.plantName).toBe('TestPlant');
      expect(component.getPlantEquipmentDetails).toHaveBeenCalled();
    });

  });

  describe('setColumnDefs', () => {
    it('should initialize columnDefs with the correct structure', () => {
      component.setColumnDefs();

      expect(component.columnDefs).toBeDefined();
      expect(component.columnDefs.length).toBeGreaterThan(0);
      expect(component.columnDefs[0]).toHaveProperty('field', 'EQKTX');
    });
  });

  describe('getPlantDetails', () => {
    it('should fetch plant details and parse numeric fields', () => {
      const mockResponse = {
        d: {
          results: [
            {
              Round1: '10',
              Round2: '20',
              TotWo1: '30',
              TotWo2: '40',
              LYRound1: '50',
              LYRound2: '60',
              LYTotWo1: '70',
              LYTotWo2: '80',
            },
          ],
        },
      };

      managerServiceMock.getTerminalDetails.mockReturnValue(of(mockResponse));

      component.plantName = 'testPlant';
      component.getPlantDetails();

      expect(managerServiceMock.getTerminalDetails).toHaveBeenCalledWith('testPlant');
      expect(component.plantDetails.Round1).toBe(10);
      expect(component.plantDetails.Round2).toBe(20);
      expect(component.plantDetails.TotWo1).toBe(30);
    });

    // it('should not set plantDetails if response is empty', () => {
    //   managerServiceMock.getTerminalDetails.mockReturnValue(of({ d: { results: [] } }));
    //   component.getPlantDetails();
    //   expect(component.plantDetails).toEqual({});
    // });
    
  });

  describe('getEquipmentsList', () => {
    it('should process equipment list and populate gridData', () => {
      const mockResponse = {
        d: {
          results: [
            {
              IWOEqpDetailSet: {
                results: [
                  { Priority: '999' },
                  { Priority: '1' },
                ],
              },
            },
          ],
        },
      };

      managerServiceMock.getEquipmentsList.mockReturnValue(of(mockResponse));
      component.plantName = 'testPlant';
      component.getEquipmentsList();
      expect(managerServiceMock.getEquipmentsList).toHaveBeenCalledWith('testPlant');
      expect(component.gridData.length).toBe(2);
      expect(component.gridData[0].Priority).toBe(0); // '999' should be converted to 0
    });

    it('should handle empty equipment list gracefully', () => {
      managerServiceMock.getEquipmentsList.mockReturnValue(of({}));
      component.getEquipmentsList();
      expect(component.gridData).toEqual([]);
    });
  });

  describe('isDateValid', () => {
    it('should return true for valid dates', () => {
      expect(component.isDateValid('2023-01-01')).toBe(true);
    });
    it('should return false for invalid dates', () => {
      expect(component.isDateValid('invalid-date')).toBe(false);
    });
  });

  describe('valueGetter', () => {
    it('should return formatted date for valid ERDAT', () => {
      component.setColumnDefs();
      const columnDef = component.columnDefs.find((col: any) => col.field === 'ERDAT');
      const params = { data: { ERDAT: '2023-01-01' } };
      const result = columnDef.valueGetter(params);
      expect(result).toBe(moment('2023-01-01').format(DATE_FORMATS.MOMENT_DATE));
    });

    it('should return an empty string for invalid CMP_DATE', () => {
      component.setColumnDefs();
      const columnDef = component.columnDefs.find((col: any) => col.field === 'CMP_DATE');
      const params = { data: { CMP_DATE: 'invalid-date' } };
      const result = columnDef.valueGetter(params);
      expect(result).toBe('');
    });

    it('should return a formatted date when CMP_DATE is valid', () => {
      const columnDef = component.columnDefs.find((col: any) => col.field === 'CMP_DATE');
      const params = { data: { CMP_DATE: '2023-01-01' } };
      jest.spyOn(component, 'isDateValid').mockReturnValue(true);
      const result = columnDef.valueGetter(params);
      expect(component.isDateValid).toHaveBeenCalledWith('2023-01-01');
      expect(result).toBe(moment('2023-01-01').format(DATE_FORMATS.MOMENT_DATE));
    });

    it('should return an empty string when ERDAT is null', () => {
      const columnDef = component.columnDefs.find((col: any) => col.field === 'ERDAT');
      const params = { data: { ERDAT: null } };
  
      const result = columnDef.valueGetter(params);
  
      expect(result).toBe(''); // Should return an empty string for null
    });

  });
  
});
