import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';

import { PlantLocationsComponent } from './plant-locations.component';
import { of } from 'rxjs';
import { ManagerService } from '../../../services/manager.service';
import { CommonUtilitiesService } from '../../services/common-utilities.service';
import { MatDialogRef } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('PlantLocationsComponent', () => {
  let component: PlantLocationsComponent;
  let fixture: ComponentFixture<PlantLocationsComponent>;
  let mockManagerService: jest.Mocked<ManagerService>;
  let mockCommonUtilitiesService: jest.Mocked<CommonUtilitiesService>;
  let mockRouter: jest.Mocked<Router>;
  let mockMatDialogRef: jest.Mocked<MatDialogRef<PlantLocationsComponent>>;

  beforeEach(async () => {
    mockManagerService = {
      getPlantLocationsList: jest.fn().mockReturnValue(of({ d: { results: [] } })),
    } as any;

    mockCommonUtilitiesService = {
      plantSubject: { next: jest.fn() },
      dashboardTabSubject: { next: jest.fn() },
    } as any;

    mockRouter = {
      navigate: jest.fn(),
    } as any;

    mockMatDialogRef = {
      close: jest.fn(),
    } as any;

    await TestBed.configureTestingModule({
      declarations: [PlantLocationsComponent],
      providers: [
        { provide: ManagerService, useValue: mockManagerService },
        { provide: CommonUtilitiesService, useValue: mockCommonUtilitiesService,},
        { provide: Router, useValue: mockRouter },
        { provide: MatDialogRef, useValue: mockMatDialogRef },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(PlantLocationsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize column definitions on ngOnInit', () => {
    component.ngOnInit();
    expect(component.columnDefs).toBeDefined();
    expect(component.columnDefs.length).toBeGreaterThan(0);
  });

  it('should set the selected plant when a row is clicked', () => {
    const mockEvent = {};
    const mockData = { Plant1: 'Plant1', Name1: 'Plant Name' };

    component.setSelectedItem(mockEvent, mockData);

    expect(component.plantInfo).toEqual(mockData);
  });

  it('should call getPlantLocationsList and set gridData', () => {
    const mockResponse = {
      d: { results: [{ Plant1: 'Plant1', Name1: 'Plant Name' }] },
    };
    mockManagerService.getPlantLocationsList.mockReturnValue(of(mockResponse));

    component.getPlantLocationsList();

    expect(mockManagerService.getPlantLocationsList).toHaveBeenCalled();
    expect(component.gridData.length).toBe(1);
    expect(component.gridData[0].Plant1).toBe('Plant1');
  });

  it('should sort plant locations by Name1', () => {
    const mockResponse = {
      d: {
        results: [
          { Plant1: 'Plant1', Name1: 'B' },
          { Plant1: 'Plant2', Name1: 'A' },
        ],
      },
    };
    mockManagerService.getPlantLocationsList.mockReturnValue(of(mockResponse));

    component.getPlantLocationsList();

    expect(component.gridData[0].Name1).toBe('A');
    expect(component.gridData[1].Name1).toBe('B');
  });

  it('should emit plantInfo and navigate on okay click', () => {
    const mockPlantInfo = { Plant1: 'Plant1', Name1: 'Plant Name' };
    component.plantInfo = mockPlantInfo;

    component.onOkayClick();

    expect(mockCommonUtilitiesService.plantSubject.next).toHaveBeenCalledWith({
      plantInfo: mockPlantInfo,
    });
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/dashboard']);
    expect(mockMatDialogRef.close).toHaveBeenCalled();
  });

  it('should not emit plantInfo or navigate if plantInfo is not set on okay click', () => {
    component.plantInfo = null;

    component.onOkayClick();

    expect(mockCommonUtilitiesService.plantSubject.next).not.toHaveBeenCalled();
    expect(mockRouter.navigate).not.toHaveBeenCalled();
    expect(mockMatDialogRef.close).not.toHaveBeenCalled();
  });

  it('should set the selected row on grid ready', fakeAsync(() => {
    const mockRowData = { Plant1: 'Plant1', Name1: 'Plant Name' };
    const mockGridApi = {
      getDisplayedRowAtIndex: jest.fn().mockReturnValue({
        setSelected: jest.fn(),
        data: mockRowData,
      }),
    };
  
    // Call onGridReady
    component.onGridReady({ api: mockGridApi });
  
    // Simulate the delay
    tick(200);
  
    expect(mockGridApi.getDisplayedRowAtIndex).toHaveBeenCalledWith(0);
    const mockRow = mockGridApi.getDisplayedRowAtIndex(0);
    expect(mockRow.setSelected).toHaveBeenCalled();
    expect(component.plantInfo).toEqual(mockRowData);
  }));

  it('should initialize gridApi on onGridReady', () => {
    const mockParams = { api: { getDisplayedRowAtIndex: jest.fn() } };
    component.onGridReady(mockParams);

    expect(component.gridApi).toBe(mockParams.api);
  });

  it('should set column definitions on setColumnDefs', () => {
    component.setColumnDefs();
    expect(component.columnDefs).toEqual([
      expect.objectContaining({ headerName: 'Plant', field: 'Plant1' }),
      expect.objectContaining({ headerName: 'Select', field: 'select' }),
    ]);
  });

  describe('Plant Column', () => {
    beforeEach(() => {
      component.setColumnDefs();
    });

    it('should return correct value for valueGetter', () => {
      const params = { data: { Plant1: 'P001', Name1: 'Main Plant' } };
      const result = component.columnDefs[0].valueGetter(params);
      expect(result).toBe('P001 Main Plant');
    });

    it('should return correct HTML for cellRenderer', () => {
      const params = { data: { Plant1: 'P001', Name1: 'Main Plant' } };
      const result = component.columnDefs[0].cellRenderer(params);
      expect(result).toBe('<b>P001</b> - Main Plant');
    });
  });

  describe('Select Column', () => {
    beforeEach(() => {
      component.setColumnDefs();
    });

    it('should call setSelectedItem when radio button is clicked', () => {
      jest.spyOn(component, 'setSelectedItem');
      const eventMock = { type: 'click' };
      const dataMock = { id: 1, name: 'Item 1' };

      component.columnDefs[1].cellRendererParams.onClick(eventMock, dataMock);

      expect(component.setSelectedItem).toHaveBeenCalledWith(eventMock, dataMock);
    });
  });


  it('should sort plant locations in ascending order (return -1 case)', () => {
    const mockResponse = {
      d: {
        results: [
          { Name1: 'Alpha' },
          { Name1: 'Beta' },
        ],
      },
    };
    mockManagerService.getPlantLocationsList.mockReturnValue(of(mockResponse));

    component.getPlantLocationsList();
    expect(component.gridData).toEqual([
      { Name1: 'Alpha' },
      { Name1: 'Beta' },
    ]);
  });

  it('should maintain order when names are equal (return 0 case)', () => {
    const mockResponse = {
      d: {
        results: [
          { Name1: 'Same' },
          { Name1: 'Same' },
        ],
      },
    };
    mockManagerService.getPlantLocationsList.mockReturnValue(of(mockResponse));

    component.getPlantLocationsList();
    expect(component.gridData).toEqual([
      { Name1: 'Same' },
      { Name1: 'Same' },
    ]);
  });


});
