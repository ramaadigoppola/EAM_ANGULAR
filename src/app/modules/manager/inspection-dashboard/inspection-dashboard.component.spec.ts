import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InspectionDashboardComponent } from './inspection-dashboard.component';
import { of } from 'rxjs';
import { ManagerService } from '../../../services/manager.service';
import { MatDialog } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { SharedModule } from '../../../shared/shared.module';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { EquipmentsListComponent } from '../equipments-list/equipments-list.component';

describe('InspectionDashboardComponent', () => {
  let component: InspectionDashboardComponent;
  let fixture: ComponentFixture<InspectionDashboardComponent>;
  let managerServiceMock: any;
  let matDialogMock: any;


  beforeEach(async () => {

    managerServiceMock = {
      getTerminalsList: jest.fn().mockReturnValue(of({ d: { results: [] } })),
    };

    // Mock MatDialog
    matDialogMock = {
      open: jest.fn().mockReturnValue({
        afterClosed: jest.fn().mockReturnValue(of(true)),
      }),
    };

    await TestBed.configureTestingModule({
      declarations: [InspectionDashboardComponent],
      providers: [
        { provide: ManagerService, useValue: managerServiceMock },
        { provide: MatDialog, useValue: matDialogMock }
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(InspectionDashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should call setColumnDefs and getTerminalsList', () => {
      const setColumnDefsSpy = jest.spyOn(component, 'setColumnDefs');
      const getTerminalsListSpy = jest.spyOn(component, 'getTerminalsList');

      component.ngOnInit();

      expect(setColumnDefsSpy).toHaveBeenCalled();
      expect(getTerminalsListSpy).toHaveBeenCalled();
    });
  });

  describe('setColumnDefs', () => {
    it('should initialize column definitions correctly', () => {
      component.setColumnDefs();

      expect(component.columnDefs).toBeDefined();
      expect(component.columnDefs.length).toBeGreaterThan(0);

      const plantColumn = component.columnDefs.find((col: any) => col.field === 'Plant');
      expect(plantColumn).toBeDefined();
      expect(plantColumn.headerName).toBe('Plant');
      expect(plantColumn.minWidth).toBe(200);
      expect(plantColumn.valueGetter).toBeDefined();
      expect(plantColumn.cellRenderer).toBeDefined();
    });
  });

  describe('getTerminalsList', () => {
    it('should populate gridData with the response from ManagerService', () => {
      const mockResponse = {
        d: {
          results: [
            { Plant: 'Plant1', Name1: 'Name1' },
            { Plant: 'Plant2', Name1: 'Name2' },
          ],
        },
      };
      managerServiceMock.getTerminalsList.mockReturnValue(of(mockResponse));

      component.getTerminalsList();

      expect(managerServiceMock.getTerminalsList).toHaveBeenCalled();
      expect(component.gridData).toEqual(mockResponse.d.results);
    });

    it('should set gridData to an empty array if the response is invalid', () => {
      managerServiceMock.getTerminalsList.mockReturnValue(of(null));

      component.getTerminalsList();

      expect(managerServiceMock.getTerminalsList).toHaveBeenCalled();
      expect(component.gridData).toEqual([]);
    });
  });

  describe('onRowClicked', () => {
    it('should open the EquipmentsListComponent dialog with the correct data', () => {
      const mockEvent = {
        data: { Plant: 'Plant1', Name1: 'Name1' },
      };
      const mockDialogRef = {
        afterClosed: jest.fn().mockReturnValue(of('dialog result')),
      };
      matDialogMock.open.mockReturnValue(mockDialogRef as any);

      component.onRowClicked(mockEvent);

      expect(matDialogMock.open).toHaveBeenCalledWith(EquipmentsListComponent, {
        disableClose: true,
        maxHeight: '100vh',
        width: '90%',
        data: mockEvent.data,
      });

      expect(mockDialogRef.afterClosed).toHaveBeenCalled();
      mockDialogRef.afterClosed().subscribe((result: any) => {
        expect(console.log).toHaveBeenCalledWith(`Dialog result: ${result}`);
      });
    });
  });

  describe('Column Definitions Logic', () => {
    it('should concatenate Plant and Name1 in the Plant column valueGetter', () => {
      component.setColumnDefs();

      const plantColumn = component.columnDefs.find((col: any) => col.field === 'Plant');
      const params = { data: { Plant: 'Plant1', Name1: 'Name1' } };

      const result = plantColumn.valueGetter(params);
      expect(result).toBe('Plant1 Name1');
    });

    it('should render Plant and Name1 in bold in the Plant column cellRenderer', () => {
      component.setColumnDefs();

      const plantColumn = component.columnDefs.find((col: any) => col.field === 'Plant');
      const params = { data: { Plant: 'Plant1', Name1: 'Name1' } };

      const result = plantColumn.cellRenderer(params);
      expect(result).toBe('<b>Plant1</b> - Name1');
    });
  });

  //ColumnDefs
  it('should return a parsed integer when TotWo1 is a valid numeric string', () => {
    const columnDef = component.columnDefs.find((col: any) => col.field === 'TotWo1');
    const params = { data: { TotWo1: '10' } };
    const result = columnDef.valueGetter(params);
    expect(result).toBe(10);
  });

  it('should return a parsed integer when Round1 is a valid numeric string', () => {
    const columnDef = component.columnDefs.find((col: any) => col.field === 'Round1');
    const params = { data: { Round1: '20' } };
    const result = columnDef.valueGetter(params);
    expect(result).toBe(20);
  });

  it('should return NaN when Round1 is not a valid numeric string', () => {
    const columnDef = component.columnDefs.find((col: any) => col.field === 'Round1');
    const params = { data: { Round1: 'invalid' } };
    const result = columnDef.valueGetter(params);
    expect(result).toBeNaN();
  });

  it('should return a parsed integer when TotWo2 is a valid numeric string', () => {
    const columnDef = component.columnDefs.find((col: any) => col.field === 'TotWo2');
    const params = { data: { TotWo2: '15' } };
    const result = columnDef.valueGetter(params);
    expect(result).toBe(15);
  });

  it('should return a parsed integer when Round2 is a valid numeric string', () => {
    const columnDef = component.columnDefs.find((col: any) => col.field === 'Round2');
    const params = { data: { Round2: '25' } };
    const result = columnDef.valueGetter(params);
    expect(result).toBe(25);
  });

  it('should return a parsed integer when LYRound1 is a valid numeric string', () => {
    const columnDef = component.columnDefs.find((col: any) => col.field === 'LYRound1');
    const params = { data: { LYRound1: '30' } };
    const result = columnDef.valueGetter(params);
    expect(result).toBe(30);
  });

  it('should return a parsed integer when LYRound2 is a valid numeric string', () => {
    const columnDef = component.columnDefs.find((col: any) => col.field === 'LYRound2');
    const params = { data: { LYRound2: '40' } };
    const result = columnDef.valueGetter(params);
    expect(result).toBe(40);
  });

  it('should return NaN when LYRound2 is not a valid numeric string', () => {
    const columnDef = component.columnDefs.find((col: any) => col.field === 'LYRound2');
    const params = { data: { LYRound2: 'not-a-number' } };
    const result = columnDef.valueGetter(params);
    expect(result).toBeNaN();
  });


});
