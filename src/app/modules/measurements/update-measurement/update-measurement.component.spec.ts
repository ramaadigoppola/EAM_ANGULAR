import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UpdateMeasurementComponent } from './update-measurement.component';
import { of, Subject } from 'rxjs';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ManagerService } from '../../../services/manager.service';
import { CommonUtilitiesService } from '../../../shared/services/common-utilities.service';
import { SweetAlertService } from '../../../shared/services/sweet-alert.service';
import { ToasterService } from '../../../shared/services/toaster.service';
import { Equipment } from '../../../shared/models/equipment.interface';
import * as dateFns from 'date-fns';

jest.mock('date-fns', () => ({
  ...jest.requireActual('date-fns'),
  differenceInHours: jest.fn(),
}));

describe('UpdateMeasurementComponent', () => {
  let component: UpdateMeasurementComponent;
  let fixture: ComponentFixture<UpdateMeasurementComponent>;

  let mockRouter: any;
  let managerServiceMock: any;
  let commonUtilitiesServiceMock: any;
  let sweetAlertServiceMock: any;
  let toasterServiceMock: any;
  let mockFormBuilder: FormBuilder;

  beforeEach(async () => {
    // Mock services
    mockRouter = {
      getCurrentNavigation: jest.fn(() => ({
        extras: {
          state: {
            measurementsData: {
              LastCaptDateTime: '/Date(1700000000000)/',
              LastReading: '100',
            },
            measurementList: [],
          },
        },
      })),
      navigate: jest.fn(),
    };

    managerServiceMock = {
      getEquipment: jest.fn().mockReturnValue(of({ results: [] })),
      updateMeasurement: jest.fn().mockReturnValue(of({ results: [] })),
      getEquipmentList: jest.fn().mockReturnValue(of({ results: [] })),
    };

    commonUtilitiesServiceMock = {
      plantSubject$: of({ plantInfo: { Plant1: 'Plant_001' } }),
      convertDateToCalenderFormate: jest.fn(),
    };

    sweetAlertServiceMock = {
      openConfirmationDialog: jest.fn(),
    };

    mockFormBuilder = new FormBuilder();

    toasterServiceMock = {
      showSuccess: jest.fn(),
      showError: jest.fn(),
    };

    await TestBed.configureTestingModule({
      declarations: [UpdateMeasurementComponent],
      imports: [ReactiveFormsModule],
      providers: [
        { provide: Router, useValue: mockRouter },
        { provide: ManagerService, useValue: managerServiceMock },
        {
          provide: CommonUtilitiesService,
          useValue: commonUtilitiesServiceMock,
        },
        { provide: SweetAlertService, useValue: sweetAlertServiceMock },
        { provide: ToasterService, useValue: toasterServiceMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(UpdateMeasurementComponent);
    component = fixture.componentInstance;

    // Set mock initial data
    mockRouter.getCurrentNavigation.mockReturnValue({
      extras: {
        state: { measurementsData: { LastReading: 10 }, measurementList: [] },
      },
    });
    commonUtilitiesServiceMock.convertDateToCalenderFormate.mockReturnValue(
      '2024-01-01'
    );

    // Initialize form and measurementList
    component.measurementForm = new FormBuilder().group({
      equipNumber: [''],
      MeasPoint: [''],
      LastReading: [''],
      CurrReading: [''],
      LastCaptDateTime: [''],
      LastCaptByName: [''],
    });

    component.measurementList = [
      {
        EquipNumber: '123',
        MeasPoint: 'MP01',
        LastReading: '45.0',
        LastCaptDateTime: '2024-01-01T12:00:00',
        LastCaptByName: 'John Doe',
      },
    ];

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize form with correct values', async () => {
    // Mock the state data
    component.measurement = {
      LastCaptDateTime: '/Date(1672531200000)/',
      LastReading: '50',
      EquipNumber: 'EQ1',
      LastCaptByName: 'John Doe',
    },
    
    jest.spyOn(mockRouter, 'getCurrentNavigation').mockReturnValue({ extras: { state: component.measurement } } as any);
  
    // Initialize the component
    component.ngOnInit();
  
    // Wait for async operations to finish
    await fixture.whenStable();
  
    expect(component.measurementForm.value).toEqual({
      equipNumber: null,
      MeasPoint: 'ENGINE_HOURS',
      LastReading: '50',
      CurrReading: '',
      LastCaptDateTime: '2024-01-01', 
      LastCaptByName: 'John Doe',
    });
  });

  it('should update equipment list on plant subscription', () => {
    const mockPlantInfo = { Plant1: 'Plant123' };
    const mockEquipmentList: Equipment[] = [
      {
        EQUNR: 'EQ1',
        EQKTX: 'Test Equipment',
        __metadata: {
          id: '',
          uri: '',
          type: '',
        },
        DESC: '',
        SWERK: '',
        TPLNR: '',
        selected: false,
      },
    ];

    // Mock the getEquipment function and subscription
    managerServiceMock.getEquipment.mockReturnValue(of(mockEquipmentList));
    commonUtilitiesServiceMock.convertDateToCalenderFormate.mockReturnValue(
      '2023-01-01'
    );
    component.plantsSubscription = of({ plantInfo: mockPlantInfo }).subscribe(
      () => {
        component.getEquipmentList(mockPlantInfo.Plant1);
      }
    );

    expect(component.equipmentList).toEqual(mockEquipmentList);
  });

  it('should call submit and show success toast', () => {
    component.equipment = { EQUNR: 'EQ1', EQKTX: 'Test Equipment', DESC: '', 
      SWERK: '', TPLNR: '', selected: false, __metadata: {
        id: '',
        uri: '',
        type: ''
      }};
      component.measurement = {
        ...component.equipment,
        LastReading: '50',
        CurrReading: '60',
      };
    component.measurementForm = new FormBuilder().group({
      equipNumber: [component.equipment],
      CurrReading: ['60'],
    });

    managerServiceMock.updateMeasurement.mockReturnValue(of({}));

    component.submit();

    expect(managerServiceMock.updateMeasurement).toHaveBeenCalledWith(
      component.measurement
    );
    expect(toasterServiceMock.showSuccess).toHaveBeenCalledWith(
      'Engine Hours have been updated for Test Equipment'
    );
  });

  it('should confirm update and call submit', () => {
    component.equipment = { EQUNR: 'EQ1', EQKTX: 'Test Equipment', DESC: '', 
        SWERK: '', TPLNR: '', selected: false, __metadata: {
          id: '',
          uri: '',
          type: ''
        }};
    component.measurement = {
      ...component.equipment,
      LastReading: '50',
      CurrReading: '60',
    };

    // Mock the confirmation dialog behavior
    sweetAlertServiceMock.openConfirmationDialog.mockReturnValue(of('OK'));
    jest.spyOn(component, 'submit');

    component.confirmUpdate();

    expect(sweetAlertServiceMock.openConfirmationDialog).toHaveBeenCalledWith(
      'Confirmation',
      `Update Engine Hours for ${component.equipment.EQKTX}?`
    );
    expect(component.submit).toHaveBeenCalled();
  });

  it('should navigate back to measurement list', () => {
    component.backToMeasurementList();
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/measurements']);
  });

  it('should update the form with data from the selected measurement', () => {
    const selectedEquipment = { EQUNR: '123' };

    commonUtilitiesServiceMock.convertDateToCalenderFormate.mockReturnValue('01-01-2024');

    component.onEquipmentChange(selectedEquipment);

    expect(component.measurement).toEqual(component.measurementList[0]);
    expect(component.measurementForm.value).toEqual({
      equipNumber: selectedEquipment,
      MeasPoint: 'MP01',
      LastReading: '45.0',
      CurrReading: '',
      LastCaptDateTime: '01-01-2024',
      LastCaptByName: 'John Doe',
    });
    expect(commonUtilitiesServiceMock.convertDateToCalenderFormate).toHaveBeenCalledWith('2024-01-01T12:00:00');
  });

});
