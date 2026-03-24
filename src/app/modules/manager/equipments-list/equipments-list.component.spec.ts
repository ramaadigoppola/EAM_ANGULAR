import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EquipmentsListComponent } from './equipments-list.component';
import { ManagerService } from '../../../services/manager.service';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { of } from 'rxjs';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from '@angular/core';

describe('EquipmentsListComponent', () => {
  let component: EquipmentsListComponent;
  let fixture: ComponentFixture<EquipmentsListComponent>;
  let managerServiceMock: any;
  let dialogRefMock: any;

  beforeEach(async () => {
    managerServiceMock = {
      getEquipmentsList: jest.fn().mockReturnValue(of({ d: { results: [] } })),
    };

    dialogRefMock = {
      close: jest.fn()
    };

    await TestBed.configureTestingModule({
      declarations: [EquipmentsListComponent],
      providers: [
        { provide: ManagerService, useValue: managerServiceMock },
        { provide: MatDialogRef, useValue: dialogRefMock },
        { provide: MAT_DIALOG_DATA, useValue: { Plant: 'PL1', Name1: 'Plant Name' } }
      ],
      schemas: [NO_ERRORS_SCHEMA, CUSTOM_ELEMENTS_SCHEMA] 
    }).compileComponents();

    fixture = TestBed.createComponent(EquipmentsListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should set column definitions and fetch equipment list', () => {
      const setColumnDefsSpy = jest.spyOn(component, 'setColumnDefs');
      const getEquipmentsListSpy = jest.spyOn(component, 'getEquipmentsList');
      component.ngOnInit();
      expect(setColumnDefsSpy).toHaveBeenCalled();
      expect(getEquipmentsListSpy).toHaveBeenCalledWith('PL1');
    });
  });

  describe('setColumnDefs', () => {
    it('should initialize column definitions', () => {
      component.setColumnDefs();
      expect(component.columnDefs).toBeDefined();
      expect(component.columnDefs.length).toBeGreaterThan(0);
      expect(component.columnDefs[0]).toEqual(
        expect.objectContaining({
          field: 'EQKTX',
          rowGroup: true,
          hide: true
        })
      );
    });
  });

  describe('getEquipmentsList', () => {
    it('should populate gridData on successful response', () => {
      const mockResponse = {
        d: {
          results: [
            {
              IWOEqpDetailSet: { results: [{ Priority: '999' }] },
              EQKTX: 'Equipment 1'
            }
          ]
        }
      };
      managerServiceMock.getEquipmentsList.mockReturnValue(of(mockResponse));
      component.getEquipmentsList('PL1');
      expect(managerServiceMock.getEquipmentsList).toHaveBeenCalledWith('PL1');
      expect(component.gridData.length).toBe(1);
      expect(component.gridData[0].Priority).toBe(0); // Priority of 999 is converted to 0
    });

    it('should not modify gridData if response is invalid', () => {
      managerServiceMock.getEquipmentsList.mockReturnValue(of(null));
      component.getEquipmentsList('PL1');
      expect(component.gridData).toEqual([]);
    });
  });

  describe('onClose', () => {
    it('should call dialogRef.close()', () => {
      component.onClose();
      expect(dialogRefMock.close).toHaveBeenCalled();
    });
  });

  describe('isDateValid', () => {
    it('should return true for a valid date string', () => {
      const result = component.isDateValid('2025-01-17');
      expect(result).toBe(true);
    });

    it('should return false for an invalid date string', () => {
      const result = component.isDateValid('invalid-date');
      expect(result).toBe(false);
    });
  });

  describe('valueGetter logic', () => {
    it('should format ERDAT date if valid', () => {
      const params = { data: { ERDAT: '2025-01-17' } };
      const columnDef = component.columnDefs.find((col: any) => col.field === 'ERDAT');
      const result = columnDef.valueGetter(params);
      expect(result).toBe('01/17/2025');
    });

    it('should return empty string if ERDAT is invalid', () => {
      const params = { data: { ERDAT: null } };
      const columnDef = component.columnDefs.find((col: any) => col.field === 'ERDAT');
      const result = columnDef.valueGetter(params);
      expect(result).toBe(null);
    });

    it('should format CMP_DATE date if valid', () => {
      const params = { data: { CMP_DATE: '2025-01-17' } };
      const columnDef = component.columnDefs.find((col: any) => col.field === 'CMP_DATE');
      const result = columnDef.valueGetter(params);
      expect(result).toBe('01/17/2025'); 
    });

    it('should return empty string if CMP_DATE is invalid', () => {
      const params = { data: { CMP_DATE: 'invalid-date' } };
      const columnDef = component.columnDefs.find((col: any) => col.field === 'CMP_DATE');
      const result = columnDef.valueGetter(params);
      expect(result).toBe('');
    });
  });

});
