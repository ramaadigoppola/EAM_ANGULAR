import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { PmCalendarComponent } from './pm-calendar.component';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { ManagerService } from '../../../services/manager.service';
import { PreventiveMaintenanceService } from '../../../services/preventive-maintenance.service';
import { ToasterService } from '../../../shared/services/toaster.service';
import { CommonUtilitiesService } from '../../../shared/services/common-utilities.service';
import { of, throwError } from 'rxjs';
import { ACTIONS } from '../../../shared/enums/common.enums';
import { Equipment } from '../../../shared/models/equipment.interface';
import { DatePipe } from '@angular/common';
import { MatDividerModule } from '@angular/material/divider';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { NsAutoCompleteDropdownComponent } from '../../../shared/components/ns-auto-complete-dropdown/ns-auto-complete-dropdown.component';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { NsButtonComponent } from '../../../shared/components/ns-button/ns-button.component';
import { NsFormControlComponent } from '../../../shared/components/ns-form-control/ns-form-control.component';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { BrowserAnimationsModule, NoopAnimationsModule } from '@angular/platform-browser/animations';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from '@angular/core';
import { MatNativeDateModule } from '@angular/material/core';
import { PmNotification } from '../../../shared/models/pmNotification.interface';

describe('PmCalendarComponent', () => {
  let component: PmCalendarComponent;
  let fixture: ComponentFixture<PmCalendarComponent>;
  let managerServiceMock: any;
  let pmServiceMock: any;
  let toasterServiceMock: any;
  let commonUtilitiesServiceMock: any;
  let dialogRefMock: any;
  let formBuilderMock: FormBuilder;

  // Add more test scenarios for the equipment list
  const mockEquipmentList: Equipment[] = [
    {
      EQUNR: '1000',
      EQKTX: 'Equipment 1',
      SWERK: 'PLANT1',
      __metadata: { uri: 'test', id: '', type: '' },
      DESC: 'Equipment 1 Description',
      TPLNR: 'TPL1',
      selected: false,
    },
    {
      EQUNR: '2000',
      EQKTX: 'Equipment 2',
      SWERK: 'PLANT2',
      __metadata: { uri: 'test2', id: '', type: '' },
      DESC: 'Equipment 2 Description',
      TPLNR: 'TPL2',
      selected: false,
    },
  ];

  // Define both update and create dialog data
  const mockUpdateDialogData = {
    title: 'Update Dialog',
    action: ACTIONS.UPDATE,
    rowData: {
      Notif_Number: 'PM12345',
      Equnr: '1000',
      Interval: 'Int-30',
      StartDate: '2025-03-01',
      Shift: '1',
      Plant: 'PLANT1',
    },
  };

  const mockCreateDialogData = {
    title: 'Create Dialog',
    action: ACTIONS.CREATE,
    rowData: null,
  };

  // Add another update scenario with different interval format
  const mockUpdateWithoutHyphenDialogData = {
    title: 'Update Dialog',
    action: ACTIONS.UPDATE,
    rowData: {
      Notif_Number: 'PM67890',
      Equnr: '2000',
      Interval: '60', // No hyphen to test the other branch
      StartDate: '2025-04-01',
      Shift: '2',
      Plant: 'PLANT2',
    },
  };

  beforeEach(async () => {
    managerServiceMock = {
      getEquipment: jest.fn().mockReturnValue(of(mockEquipmentList)),
    };

    pmServiceMock = {
      createPmNotification: jest.fn().mockReturnValue(of({ success: true })),
    };

    toasterServiceMock = {
      showSuccess: jest.fn(),
      showError: jest.fn(),
    };

    commonUtilitiesServiceMock = {
      plantSubject$: of({ plantInfo: { Plant1: '123', Name1: 'Test Plant' } }),
    };

    dialogRefMock = { close: jest.fn() };

    formBuilderMock = new FormBuilder();

    await TestBed.configureTestingModule({
      declarations: [PmCalendarComponent, NsAutoCompleteDropdownComponent, NsButtonComponent, NsFormControlComponent],
      schemas: [NO_ERRORS_SCHEMA, CUSTOM_ELEMENTS_SCHEMA],
      imports: [
        ReactiveFormsModule,
        MatDividerModule,
        MatDialogModule,
        MatIconModule,
        MatFormFieldModule,
        MatInputModule,
        MatAutocompleteModule,
        BrowserAnimationsModule,
        NoopAnimationsModule,
        MatDatepickerModule,
        MatNativeDateModule
      ],
      providers: [
        { provide: FormBuilder, useValue: formBuilderMock },
        { provide: MatDialogRef, useValue: dialogRefMock },
        { provide: MAT_DIALOG_DATA, useValue: {} }, // We'll set this in individual tests
        { provide: ManagerService, useValue: managerServiceMock },
        { provide: PreventiveMaintenanceService, useValue: pmServiceMock },
        { provide: ToasterService, useValue: toasterServiceMock },
        { provide: CommonUtilitiesService, useValue: commonUtilitiesServiceMock },
        DatePipe,
      ],
    }).compileComponents();
  });

  // Test for CREATE mode
  it('should handle CREATE mode properly', () => {
    TestBed.overrideProvider(MAT_DIALOG_DATA, { useValue: mockCreateDialogData });
    fixture = TestBed.createComponent(PmCalendarComponent);
    component = fixture.componentInstance;
    component.data = mockCreateDialogData;
    component.equipmentList = mockEquipmentList;
    component.intervalList = [
      { value: '30', label: '30 Days' },
      { value: '60', label: '60 Days' },
      { value: '90', label: '90 Days' },
    ];
    component.shiftList = [
      { id: '1', name: 'Morning' },
      { id: '2', name: 'Evening' },
    ];

    component.pmNotification = new PmNotification();
    
    component.initializeForm();
    fixture.detectChanges();

    // Fill in the form manually for CREATE mode
    component.maintenanceForm.setValue({
      equipment: mockEquipmentList[0],
      interval: { value: '30', label: '30 Days' },
      plannedStartDate: '2025-05-01',
      shift: { id: '1', name: 'Morning' }
    });

    component.createCalendarReport();
    
    expect(component.pmNotification.Equnr).toBe('1000');
    expect(component.pmNotification.Plant).toBe('PLANT1');
    expect(component.pmNotification.Interval).toBe('30');
    expect(component.pmNotification.NotifType).toBe('N1');
    expect(component.pmNotification.Category).toBe('022');
  });

  // Test case for NULL values in the update scenario
  it('should handle NULL values in UPDATE mode', () => {
    const mockUpdateWithMissingValues = {
      title: 'Update Dialog',
      action: ACTIONS.UPDATE,
      rowData: {
        Notif_Number: null,
        Equnr: '3000', 
        Interval: null,
        StartDate: null,
        Shift: '',
        Plant: null,
      },
    };
    
    TestBed.overrideProvider(MAT_DIALOG_DATA, { useValue: mockUpdateWithMissingValues });
    fixture = TestBed.createComponent(PmCalendarComponent);
    component = fixture.componentInstance;
    component.data = mockUpdateWithMissingValues;
    component.equipmentList = mockEquipmentList;
    component.intervalList = [
      { value: '30', label: '30 Days' },
      { value: '60', label: '60 Days' },
      { value: '90', label: '90 Days' },
    ];
    component.shiftList = [
      { id: '1', name: 'Morning' },
      { id: '2', name: 'Evening' },
    ];
    
    component.pmNotification = new PmNotification();
    
    component.initializeForm();
    component.patchFormValues();
    fixture.detectChanges();

    // Form should have null values for missing data
    expect(component.maintenanceForm.get('equipment')?.value).toBeNull();
    expect(component.maintenanceForm.get('interval')?.value).toBeNull();
    expect(component.maintenanceForm.get('shift')?.value).toBeNull();

    // Now set some values to test the raw values in createPayload
    component.maintenanceForm.patchValue({
      equipment: mockEquipmentList[0],  
      interval: { value: '60', label: '60 Days' },  
      plannedStartDate: '2025-05-01',  
      shift: { id: '1', name: 'Morning' }  
    });
    component.createCalendarReport();
    
    expect(component.pmNotification.Interval).toBe('60');
    expect(component.pmNotification.CreatedBy).toBe(''); 
  });

  it('should handle error when createCalendarReport fails', fakeAsync(() => {
    const errorResponse = { message: 'Creation failed' };
  
    // Spy on the service method used inside createCalendarReport
    jest.spyOn(pmServiceMock, 'createPmNotification')
      .mockReturnValue(throwError(() => errorResponse));
  
    // Provide valid form input to trigger service call
    component.maintenanceForm.patchValue({
      equipment: { EQUNR: 'E123', SWERK: 'P123' },
      interval: { value: 'WEEKLY' },
      plannedStartDate: '2024-04-07',
      shift: { id: '1' }
    });
  
    component.createCalendarReport();
    tick(); // Flush observable
  
    // Add expectations if you show a toaster error or handle differently
  }));
  it('should default action to CREATE when no action is provided in data', () => {
    const dummyDataWithoutAction = {}; // No `action` field
    component = new PmCalendarComponent(
      dialogRefMock as any,
      dummyDataWithoutAction, // 👈 this is key
      managerServiceMock as any,
      pmServiceMock as any,
      toasterServiceMock as any,
      commonUtilitiesServiceMock as any,
      formBuilderMock
    );
  
    expect(component.action).toBe(ACTIONS.CREATE);
  });
  
  
  it('should use rowData.StartDate if formValue.plannedStartDate is falsy', () => {
    component.action = ACTIONS.CREATE;
    component.maintenanceForm = formBuilderMock.group({
      equipment: formBuilderMock.control({ EQUNR: 'E123', SWERK: 'P001' }),
      interval: formBuilderMock.control('M'),
      plannedStartDate: formBuilderMock.control(null), // simulate missing start date
      shift: formBuilderMock.control({ id: '1' }),
      Notif_Number: formBuilderMock.control(''),
    });
  
    component.data = {
      rowData: {
        StartDate: '2024-04-01',
        Equnr: 'E123',
        Plant: 'P001',
        Notif_Number: '123456'
      }
    };
  
    component.plantInfo = { Name1: 'PlantName' };
  
    component.createPayload();
  
    expect(component.pmNotification.StartDate).toBe('20240401');
  });
  
  
  it('should default action to CREATE when no action is provided in data', () => {
    const dummyDataWithoutAction = {}; // No `action` field
    component = new PmCalendarComponent(
      dialogRefMock as any,
      dummyDataWithoutAction, // 👈 this is key
      managerServiceMock as any,
      pmServiceMock as any,
      toasterServiceMock as any,
      commonUtilitiesServiceMock as any,
      formBuilderMock
    );
  
    expect(component.action).toBe(ACTIONS.CREATE);
  });
  
  
});