import {
  ComponentFixture,
  fakeAsync,
  TestBed,
  tick,
} from '@angular/core/testing';
import { CreaneOverrideReportComponent } from './crane-override-report.component';
import { of, Subject } from 'rxjs';
import { ManagerService } from '../../services/manager.service';
import { CommonModule } from '@angular/common';
import { SharedModule } from '../../shared/shared.module';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonUtilitiesService } from '../../shared/services/common-utilities.service';
import { FormBuilder } from '@angular/forms';
import moment from 'moment';
import { DATE_FORMATS, General } from '../../shared/enums/common.enums';
import { Router } from '@angular/router';

describe('CreaneOverrideReportComponent', () => {
  let component: CreaneOverrideReportComponent;
  let fixture: ComponentFixture<CreaneOverrideReportComponent>;
  let managerServiceMock: any;
  let commonUtilitiesServiceMock: any;
  let plantSubject$: Subject<any>;
  let mockRouter: any;
  let urlMock: string;

  beforeEach(async () => {
    managerServiceMock = {
      getCraneOverrides: jest.fn().mockReturnValue(of({ d: { results: [] } })),
      getEquipment: jest.fn().mockReturnValue(of({ d: { results: [] } })),
    };

    urlMock = '/';
    mockRouter = {
      get url() {
        return urlMock;
      },
    };

    plantSubject$ = new Subject();

    commonUtilitiesServiceMock = {
      plantSubject$: plantSubject$.asObservable(),
    };

    await TestBed.configureTestingModule({
      declarations: [CreaneOverrideReportComponent],
      providers: [
        { provide: ManagerService, useValue: managerServiceMock },
        { provide: Router, useValue: mockRouter },
        {
          provide: CommonUtilitiesService,
          useValue: commonUtilitiesServiceMock,
        },
        FormBuilder,
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(CreaneOverrideReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    component.defaultAllOption = {
      __metadata: {
        type: 'Equipment',
        id: 'ALL',
        uri: '',
      },
      EQUNR: 'ALL',
      DESC: 'All',
      EQKTX: 'All',
      SWERK: '',
      TPLNR: '',
      selected: false,
    };
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize form and load data when plantSubject emits', () => {
    const mockPlantInfo = { plantInfo: { Plant1: 'PLANT01' } };

    jest.spyOn(component, 'initializeForm');
    jest.spyOn(component, 'setColumnDefs');
    jest.spyOn(component, 'getAllEquipmentData');
    jest.spyOn(component, 'getCraneOverridesList');

    plantSubject$.next(mockPlantInfo);

    expect(component.plantId).toBe('PLANT01');
    expect(component.initializeForm).toHaveBeenCalled();
    expect(component.setColumnDefs).toHaveBeenCalled();
    expect(component.getAllEquipmentData).toHaveBeenCalled();
    expect(component.getCraneOverridesList).toHaveBeenCalled();
  });

  it('should initialize the form with default equipment', () => {
    component.initializeForm();
    expect(component.craneoverrideForm).toBeDefined();
    expect(component.craneoverrideForm.get('equipment')?.value).toEqual(
      component.defaultAllOption
    );
  });

  it('should update equipment filter when equipment value changes', () => {
    component.initializeForm();
    const equipmentControl = component.craneoverrideForm.get('equipment');
    equipmentControl?.setValue({ EQUNR: 'EQUIP01' });

    expect(component.currentFilter.equipment).toBe('EQUIP01');
  });

  it('should apply filters and fetch updated data', () => {
    jest.spyOn(component, 'getCraneOverridesList');

    const mockFilter = {
      equipment: 'EQ1',
      startDate: '2024-01-01',
      endDate: '2024-01-07',
    };

    component.onFilterApplied(mockFilter);

    expect(component.currentFilter).toEqual(mockFilter);
    expect(component.getCraneOverridesList).toHaveBeenCalled();
  });

  it('should correctly set columnDefs and test valueGetter for NotifNo', () => {
    component.setColumnDefs();
    const mockParams = {
      data: {
        NotifNo: '00012345',
      },
    };
    const columnDef = component.columnDefs.find(
      (col: any) => col.field === 'NotifNo'
    );
    const value = columnDef.valueGetter(mockParams);
    expect(value).toBe('12345');
  });

  it('should format NotifDateTime correctly in valueGetter', () => {
    component.setColumnDefs();
    const mockParams = {
      data: {
        NotifDateTime: '2025-01-01T10:30:00',
      },
    };
    const columnDef = component.columnDefs.find(
      (col: any) => col.field === 'NotifDateTime'
    );
    const value = columnDef.valueGetter(mockParams);
    expect(value).toBe(
      moment(mockParams.data.NotifDateTime).format(
        DATE_FORMATS.MOMENT_DATE_HOUR_MIN_MIL
      )
    );
  });

  it('should return NotifDateTime as is if undefined in valueGetter', () => {
    component.setColumnDefs();
    const mockParams = {
      data: {
        NotifDateTime: undefined,
      },
    };
    const columnDef = component.columnDefs.find(
      (col: any) => col.field === 'NotifDateTime'
    );
    const value = columnDef.valueGetter(mockParams);
    expect(value).toBeUndefined();
  });

  describe('getAllEquipmentData', () => {
    it('should call getEquipment and update equipmentList', () => {
      const mockEquipment = [
        { EQUNR: 'EQ1', DESC: 'Equipment 1' },
        { EQUNR: 'EQ2', DESC: 'Equipment 2' },
      ];
      managerServiceMock.getEquipment.mockReturnValue(of(mockEquipment));
      component.plantId = 'Plant123';
      component.getAllEquipmentData();
      //expect(managerServiceMock.getEquipment).toHaveBeenCalledWith('Plant123');
      expect(component.equipmentList).toEqual([
        component.defaultAllOption,
        ...mockEquipment,
      ]);
    });

    it('should set equipmentList to only the default option if no equipment is returned', () => {
      managerServiceMock.getEquipment.mockReturnValue(of([]));
      component.getAllEquipmentData();
      expect(component.equipmentList).toEqual([component.defaultAllOption]);
    });
  });

  //ngonit()
  it('should return formatted string for the "Plant Name" column', () => {
    const mockParams = {
      data: {
        Plant: 'P001',
        Name1: 'Main Plant',
      },
    };
    const expectedValue = 'P001 Main Plant';
  
    component.setColumnDefs();
    const plantNameColumn = component.columnDefs.find(
      (col: any) => col.field === 'Plant'
    );
    const result = plantNameColumn?.valueGetter!(mockParams);
    expect(result).toBe(expectedValue);
  });

  it('should return formatted string for the "Plant Name" column', () => {
    const mockParams = {
      data: {
        Plant: 'P001',
        Name1: 'Main Plant',
      },
    };
    const expectedValue = '<b>P001</b> - Main Plant';
  
    component.setColumnDefs();
    const plantNameColumn = component.columnDefs.find(
      (col: any) => col.field === 'Plant'
    );
    const result = plantNameColumn?.cellRenderer!(mockParams);
    expect(result).toBe(expectedValue);
  });

  it('should set viewPortHeight and gridHeaderName for Manager Crane Report route', () => {
    urlMock = '/managerdashboard/reports/allCraneOverrideListReport';
    component.ngOnInit();
    expect(component.fromRoute).toBe('/managerdashboard/reports/allCraneOverrideListReport');
    expect(component.isFromManagerCranReport).toBe(true);
    expect(component.viewPortHeight).toBe(General.ReportsFiltersGridHeight);
    expect(component.gridHeaderName).toBe('All Crane Override Report');
  });

  it('should remove leading zeros from NotifNo in valueGetter', () => {
    component.setColumnDefs();
    const notifCol = component.columnDefs.find((col: any) => col.field === 'NotifNo');

    const result1 = notifCol.valueGetter({
      data: { NotifNo: '00012345' },
    });
    expect(result1).toBe('12345');

    const result2 = notifCol.valueGetter({
      data: { NotifNo: '98765' },
    });
    expect(result2).toBe('98765');

    const result3 = notifCol.valueGetter({
      data: { NotifNo: '' },
    });
    expect(result3).toBe('');

    const result4 = notifCol.valueGetter({
      data: {},
    });
    expect(result4).toBe('');
  });

  it('should format NotifDateTime correctly in valueGetter', () => {
    component.setColumnDefs();
    const notifDateCol = component.columnDefs.find((col: any) => col.field === 'NotifDateTime');
    const testDate = '2024-05-01T15:30:00';

    const result = notifDateCol.valueGetter({
      data: { NotifDateTime: testDate },
    });
    expect(result).toBe(moment(testDate).format(DATE_FORMATS.MOMENT_DATE_HOUR_MIN_MIL));
  });

  it('should return NotifDateTime as-is if null in valueGetter', () => {
    component.setColumnDefs();
    const notifDateCol = component.columnDefs.find((col: any) => col.field === 'NotifDateTime');

    const result = notifDateCol.valueGetter({
      data: { NotifDateTime: null },
    });
    expect(result).toBe(null);
  });

  it('should initialize form with null when isFromManagerCranReport is true', () => {
    component.isFromManagerCranReport = true;
    component.initializeForm();
    expect(component.craneoverrideForm.get('equipment')?.value).toBeNull();
  });

  it('should initialize form with defaultAllOption when isFromManagerCranReport is false', () => {
    component.isFromManagerCranReport = false;
    component.initializeForm();
    expect(component.craneoverrideForm.get('equipment')?.value).toEqual(component.defaultAllOption);
  });

  it('should update currentFilter.equipment on value change', () => {
    component.isFromManagerCranReport = false;
    component.initializeForm();
    const equipmentControl = component.craneoverrideForm.get('equipment');
    equipmentControl?.setValue({ EQUNR: 'CRN123' });
    expect(component.currentFilter.equipment).toBe('CRN123');
    equipmentControl?.setValue(null);
    expect(component.currentFilter.equipment).toBe('ALL');
  });

});
