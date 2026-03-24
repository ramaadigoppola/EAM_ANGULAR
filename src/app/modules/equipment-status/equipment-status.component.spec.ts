import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EquipmentStatusComponent } from './equipment-status.component';
import { ManagerService } from '../../services/manager.service';
import { CommonUtilitiesService } from '../../shared/services/common-utilities.service';
import { Router } from '@angular/router';
import { of, Subject } from 'rxjs';
import { DATE_FORMATS, General } from '../../shared/enums/common.enums';
import moment from 'moment';
import { MatMenuRendererComponent } from '../../shared/utils/MatMenuRendererComponent';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from '@angular/core';

describe('EquipmentStatusComponent', () => {
  let component: EquipmentStatusComponent;
  let fixture: ComponentFixture<EquipmentStatusComponent>;
  let mockManagerService: any;
  let mockCommonUtilitiesService: any;
  let mockRouter: any;

  beforeEach(async () => {
    mockManagerService = {
      equipmentStatusList: jest.fn().mockReturnValue(of({ d: { results: [] } })),
    };

    mockCommonUtilitiesService = {
      plantSubject$: new Subject(),
    };

    mockRouter = {
      navigate: jest.fn(),
      url: 'managerdashboard/equipmentstatusReport', // for testing URL condition
    };

    await TestBed.configureTestingModule({
      declarations: [EquipmentStatusComponent],
      providers: [
        { provide: ManagerService, useValue: mockManagerService },
        { provide: CommonUtilitiesService, useValue: mockCommonUtilitiesService },
        { provide: Router, useValue: mockRouter },
      ],
      schemas: [NO_ERRORS_SCHEMA, CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(EquipmentStatusComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should set currentUrl and isEquipmentStatusReport', () => {
      component.ngOnInit();
      expect(component.currentUrl).toBe('managerdashboard/equipmentstatusReport');
      expect(component.isEquipmentStatusReport).toBe(true);
    });

    it('should subscribe to plantSubject$ and call getEquipmentStatusList', () => {
      component.ngOnInit();
      const plantInfo = { Plant1: 'Plant123' };
      mockCommonUtilitiesService.plantSubject$.next({ plantInfo });

      expect(component.plantId).toBe('Plant123');
      expect(mockManagerService.equipmentStatusList).toHaveBeenCalledWith('Plant123');
    });
  });

  describe('getEquipmentStatusList', () => {
    it('should populate gridData with results from service', () => {
      const mockResponse = { d: { results: [{ id: 1, name: 'Equipment1' }] } };
      mockManagerService.equipmentStatusList.mockReturnValue(of(mockResponse));
      component.getEquipmentStatusList('Plant123');
      expect(component.gridData).toEqual(mockResponse.d.results);
    });
  });

  describe('setColumnDefs', () => {
    it('should define columnDefs correctly based on isEquipmentStatusReport', () => {
      component.isEquipmentStatusReport = true;
      component.setColumnDefs();
      expect(component.columnDefs.length).toBeGreaterThan(0);
      const plantColumn = component.columnDefs.find((col: any) => col.field === 'Plant' && col.rowGroup);
      expect(plantColumn).toBeTruthy();
    });
  });

  describe('getColor', () => {
    it('should return green for AVLB and red otherwise', () => {
      expect(component.getColor('AVLB')).toBe('#279027');
      expect(component.getColor('NOT_AVLB')).toBe('#e50606');
    });
  });

  describe('navigateToWorkOrderSummary', () => {
    it('should navigate to /workorder/summary with state', () => {
      component.navigateToWorkOrderSummary('WO123');
      expect(mockRouter.navigate).toHaveBeenCalledWith(['/workorder/summary'], {
        state: { workorderNo: 'WO123' },
      });
    });
  });

  describe('onRowClick', () => {
    beforeEach(() => {
      component.isEquipmentStatusReport = false;
    });

    it('should navigate to backdate update when data-action is backdateValid', () => {
      const event = {
        event: {
          target: {
            getAttribute: jest.fn().mockReturnValue('backdateValid'),
          },
        },
        data: { id: 1 },
      };

      component.onRowClick(event);
      expect(mockRouter.navigate).toHaveBeenCalledWith(['/equipmentstatus/update'], {
        state: { equipmentStatus: event.data, isBackDateEvent: true },
      });
    });

    it('should skip navigation for action=backdateInvalid', () => {
      const event = {
        event: {
          target: {
            getAttribute: jest.fn().mockReturnValue('backdateInvalid'),
          },
        },
        data: { id: 2 },
      };

      component.onRowClick(event);
      expect(mockRouter.navigate).not.toHaveBeenCalled();
    });

    it('should navigate to update for other actions', () => {
      const event = {
        event: {
          target: {
            getAttribute: jest.fn().mockReturnValue(null),
          },
        },
        data: { id: 3 },
      };

      component.onRowClick(event);
      expect(mockRouter.navigate).toHaveBeenCalledWith(['/equipmentstatus/update'], {
        state: { equipmentStatus: event.data, isBackDateEvent: false },
      });
    });
  });

  describe('ColumnDefs - Plant Name (valueGetter & exportValueGetter)', () => {
    let columnDef: { valueGetter: (arg0: { data: { WERKS: string; NAME1: string; } | {}; }) => any; exportValueGetter: (arg0: { data: { WERKS: string; NAME1: string; }; }) => any; };
  
    beforeEach(() => {
      component.setColumnDefs();
      columnDef = component.columnDefs.find((col: { field: string; }) => col.field === 'Plant');
    });
  
    it('should correctly format value with valueGetter', () => {
      const params = { data: { WERKS: '123', NAME1: 'Plant A' } };
      const result = columnDef.valueGetter(params);
      expect(result).toBe('123 - Plant A');
    });
  
    it('should correctly format value with exportValueGetter', () => {
      const params = { data: { WERKS: '123', NAME1: 'Plant A' } };
      const result = columnDef.exportValueGetter(params);
      expect(result).toBe('123 - Plant A');
    });
  
    it('should return empty string if data is missing', () => {
      const params = { data: {} };
      const result = columnDef.valueGetter(params);
      expect(result).toBe('');
    });
  });

  
  describe('onCellClicked for Work Order column', () => {
    let columnDef: { onCellClicked: (arg0: { value: string | null | undefined; }) => void; };
    let navigateSpy: jest.SpyInstance<void, [orderId: string], any>;
  
    beforeEach(() => {
      navigateSpy = jest.spyOn(component, 'navigateToWorkOrderSummary').mockImplementation(() => {});
      component.setColumnDefs();
      columnDef = component.columnDefs.find((col: { field: string; }) => col.field === 'AUFNR');
    });
  
    it('should call navigateToWorkOrderSummary with the correct value when a cell is clicked', () => {
      const event = { value: '12345' }; // Simulate cell click with a work order value
      columnDef.onCellClicked(event);
      expect(navigateSpy).toHaveBeenCalledWith('12345');
    });
  
    it('should not call navigateToWorkOrderSummary if event.value is null', () => {
      const event = { value: null }; // Simulate cell click with null value
      columnDef.onCellClicked(event);
      expect(navigateSpy).not.toHaveBeenCalled();
    });
  
    it('should not call navigateToWorkOrderSummary if event.value is undefined', () => {
      const event = { value: undefined }; // Simulate cell click with undefined value
      columnDef.onCellClicked(event);
      expect(navigateSpy).not.toHaveBeenCalled();
    });
  
    it('should not call navigateToWorkOrderSummary if event.value is an empty string', () => {
      const event = { value: '' }; // Simulate cell click with empty string
      columnDef.onCellClicked(event);
      expect(navigateSpy).not.toHaveBeenCalled();
    });
  });
  
  it('should use getColor() in cellRenderer for Plant column', () => {
    component.isEquipmentStatusReport = false;
    jest.spyOn(component, 'getColor').mockReturnValue('#ff0000');
    component.setColumnDefs();

    const plantCol = component.columnDefs[1];
    const html = plantCol.cellRenderer({ data: { STATUS: 'AVLB', WERKS: '1000', NAME1: 'Main Plant' } });
    expect(html).toContain('fa-circle');
    expect(html).toContain('1000 - Main Plant');
    expect(component.getColor).toHaveBeenCalledWith('AVLB');
  });

  it('should use MatMenuRendererComponent for Reason column', () => {
    component.isEquipmentStatusReport = false;
    component.setColumnDefs();

    const reasonCol = component.columnDefs.find((c: { field: string; }) => c.field === 'LONGTXT');
    expect(reasonCol.cellRenderer).toBe(MatMenuRendererComponent);
  });
  it('should return formatted EXRDTTIME in valueGetter when EXRDTTIME exists', () => {
    const colDef = component.columnDefs.find((col: { field: string; }) => col.field === 'EXRDTTIME');
    const testDate = '2025-05-14T10:30:00Z';
    const formattedDate = moment(testDate).format(DATE_FORMATS.MOMENT_DATE_HOUR_MIN_MIL);

    const result = colDef.valueGetter({ data: { EXRDTTIME: testDate } });
    expect(result).toBe(formattedDate);
  });

  it('should return empty string in valueGetter when EXRDTTIME is missing', () => {
    const colDef = component.columnDefs.find((col: { field: string; }) => col.field === 'EXRDTTIME');
    const result = colDef.valueGetter({ data: {} });
    expect(result).toBe('');
  });

  it('should return null from cellStyle if isEquipmentStatusReport is true', () => {
    component.isEquipmentStatusReport = true;
    component.setColumnDefs();

    const colDef = component.columnDefs.find((col: { field: string; }) => col.field === 'EXRDTTIME');
    const result = colDef.cellStyle({ data: { STATUS: 'AVLB' } });
    expect(result).toBeNull();
  });

  it('should return green style if STATUS is AVLB and report is not equipment report', () => {
    component.isEquipmentStatusReport = false;
    component.setColumnDefs();

    const colDef = component.columnDefs.find((col: { field: string; }) => col.field === 'EXRDTTIME');
    const result = colDef.cellStyle({ data: { STATUS: 'AVLB' } });
    expect(result).toEqual({ color: '#279027' });
  });

  it('should return red style if STATUS is not AVLB and report is not equipment report', () => {
    component.isEquipmentStatusReport = false;
    component.setColumnDefs();

    const colDef = component.columnDefs.find((col: { field: string; }) => col.field === 'EXRDTTIME');
    const result = colDef.cellStyle({ data: { STATUS: 'NSAV' } });
    expect(result).toEqual({ color: '#e50606' });
  });

  it('should assign comparator to CommonUtilitiesService.dateTimeComparator', () => {
    const colDef = component.columnDefs.find((col: { field: string; }) => col.field === 'EXRDTTIME');
    expect(colDef.comparator).toBe(CommonUtilitiesService.dateTimeComparator);
  });

  it('should return formatted BEGDTTIME in valueGetter when BEGDTTIME exists', () => {
    const colDef = component.columnDefs.find((col: { field: string; }) => col.field === 'BEGDTTIME');
    const testDate = '2025-05-14T08:30:00Z';
    const formatted = moment(testDate).format(DATE_FORMATS.MOMENT_DATE_HOUR_MIN_MIL);

    const result = colDef.valueGetter({ data: { BEGDTTIME: testDate } });
    expect(result).toBe(formatted);
  });

  it('should return empty string in valueGetter when BEGDTTIME is missing', () => {
    const colDef = component.columnDefs.find((col: { field: string; }) => col.field === 'BEGDTTIME');
    const result = colDef.valueGetter({ data: {} });
    expect(result).toBe('');
  });

  it('should return null from cellStyle if isEquipmentStatusReport is true', () => {
    component.isEquipmentStatusReport = true;
    component.setColumnDefs();

    const colDef = component.columnDefs.find((col: { field: string; }) => col.field === 'BEGDTTIME');
    const result = colDef.cellStyle({ data: { STATUS: 'AVLB' } });
    expect(result).toBeNull();
  });

  it('should return green style if STATUS is AVLB and not equipment report', () => {
    component.isEquipmentStatusReport = false;
    component.setColumnDefs();

    const colDef = component.columnDefs.find((col: { field: string; }) => col.field === 'BEGDTTIME');
    const result = colDef.cellStyle({ data: { STATUS: 'AVLB' } });
    expect(result).toEqual({ color: '#279027' });
  });

  it('should return red style if STATUS is not AVLB and not equipment report', () => {
    component.isEquipmentStatusReport = false;
    component.setColumnDefs();

    const colDef = component.columnDefs.find((col: { field: string; }) => col.field === 'BEGDTTIME');
    const result = colDef.cellStyle({ data: { STATUS: 'NSAV' } });
    expect(result).toEqual({ color: '#e50606' });
  });

  it('should assign comparator to CommonUtilitiesService.dateTimeComparator', () => {
    const colDef = component.columnDefs.find((col: { field: string; }) => col.field === 'BEGDTTIME');
    expect(colDef.comparator).toBe(CommonUtilitiesService.dateTimeComparator);
  });

  it('should return null for cellStyle if isEquipmentStatusReport is true', () => {
    component.isEquipmentStatusReport = true;
    component.setColumnDefs();

    const colDef = component.columnDefs.find((col: { field: string; }) => col.field === 'SUBTXT');
    const result = colDef.cellStyle({ data: { STATUS: 'AVLB' } });
    expect(result).toBeNull();
  });

  it('should return green style when STATUS is AVLB and isEquipmentStatusReport is false', () => {
    component.isEquipmentStatusReport = false;
    component.setColumnDefs();

    const colDef = component.columnDefs.find((col: { field: string; }) => col.field === 'SUBTXT');
    const result = colDef.cellStyle({ data: { STATUS: 'AVLB' } });

    expect(result).toEqual({
      color: '#279027',
      whiteSpace: 'normal',
      wordBreak: 'break-word',
      overflowWrap: 'break-word',
    });
  });

  it('should return red style when STATUS is not AVLB and isEquipmentStatusReport is false', () => {
    component.isEquipmentStatusReport = false;
    component.setColumnDefs();

    const colDef = component.columnDefs.find((col: { field: string; }) => col.field === 'SUBTXT');
    const result = colDef.cellStyle({ data: { STATUS: 'NSAV' } });

    expect(result).toEqual({
      color: '#e50606',
      whiteSpace: 'normal',
      wordBreak: 'break-word',
      overflowWrap: 'break-word',
    });
  });

  it('should configure columnDefs correctly when isEquipmentStatusReport is true', () => {
    component.isEquipmentStatusReport = true;
    component.setColumnDefs();

    const plantGroupCol = component.columnDefs[0];
    expect(plantGroupCol.field).toBe('Plant');
    expect(plantGroupCol.rowGroup).toBeTruthy();
    expect(plantGroupCol.exportToExcel).toBeTruthy();
    expect(plantGroupCol.hide).toBeTruthy();

    const secondPlantCol = component.columnDefs[1];
    expect(secondPlantCol.hide).toBeFalsy();
    expect(secondPlantCol.cellRenderer).toBeDefined();

    const workOrderCol = component.columnDefs.find((c: { field: string; }) => c.field === 'AUFNR');
    expect(workOrderCol.hide).toBeTruthy();
    expect(workOrderCol.cellRenderer).toBeDefined();
    expect(workOrderCol.onCellClicked).toBeDefined();

    const rightPinnedCol = component.columnDefs.find((c: { pinned: string; }) => c.pinned === 'right');
    expect(rightPinnedCol.hide).toBeTruthy();
    expect(rightPinnedCol.cellRenderer).toBeDefined();
  });

  it('should configure columnDefs correctly when isEquipmentStatusReport is false', () => {
    component.isEquipmentStatusReport = false;
    component.setColumnDefs();

    const plantGroupCol = component.columnDefs[0];
    expect(plantGroupCol.rowGroup).toBeFalsy();
    expect(plantGroupCol.exportToExcel).toBeFalsy();

    const statusCol = component.columnDefs.find((c: { field: string; }) => c.field === 'STATUSTXT');
    const avlbParams = { data: { STATUS: 'AVLB' } };
    const otherParams = { data: { STATUS: 'NOT_AVLB' } };
    expect(statusCol.cellStyle(avlbParams)).toEqual({ color: '#279027' });
    expect(statusCol.cellStyle(otherParams)).toEqual({ color: '#e50606' });

    const fromDateCol = component.columnDefs.find((c: { field: string; }) => c.field === 'BEGDTTIME');
    expect(fromDateCol.valueGetter({ data: { BEGDTTIME: '2024-04-01T12:30:00' } })).toContain('2024');

    const expectedReturnCol = component.columnDefs.find((c: { field: string; }) => c.field === 'EXRDTTIME');
    expect(expectedReturnCol.valueGetter({ data: { EXRDTTIME: '2024-04-02T12:30:00' } })).toContain('2024');
  });

  describe('ngOnDestroy', () => {
    it('should unsubscribe from plantsSubscription if exists', () => {
      const unsubscribeSpy = jest.spyOn(component['plantsSubscription'], 'unsubscribe');
      component.ngOnDestroy();
      expect(unsubscribeSpy).toHaveBeenCalled();
    });
  });
});
