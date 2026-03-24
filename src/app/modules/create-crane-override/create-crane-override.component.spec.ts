import {
  TestBed,
  ComponentFixture,
  fakeAsync,
  tick,
} from '@angular/core/testing';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { CreateCraneOverrideComponent } from './create-crane-override.component';
import { ManagerService } from '../../services/manager.service';
import { ToasterService } from '../../shared/services/toaster.service';
import { SweetAlertService } from '../../shared/services/sweet-alert.service';
import { CommonUtilitiesService } from '../../shared/services/common-utilities.service';
import { BehaviorSubject, of } from 'rxjs';
import { ChangeDetectorRef } from '@angular/core';
import { ORcategorySet } from '../../shared/models/orCategory.interface';
import { ACTIONS, DATE_FORMATS } from '../../shared/enums/common.enums';
import moment from 'moment';

describe('CreateCraneOverrideComponent', () => {
  let component: CreateCraneOverrideComponent;
  let fixture: ComponentFixture<CreateCraneOverrideComponent>;

  let utilsMock: any;
  let managerServiceMock: any;
  let toasterServiceMock: any;
  let sweetAlertServiceMock: any;

  beforeEach(async () => {
    // Mock Services
    managerServiceMock = {
      getEquipment: jest.fn().mockReturnValue(of([])),
      getORcategoryList: jest.fn().mockReturnValue(of({ results: [] })),
      createCraneOverride: jest.fn().mockReturnValue(of({})),
      getlastThreeOverrides: jest.fn().mockReturnValue(of({ d: { results: [] } })),
      getORSubcategoryList: jest.fn().mockReturnValue(of({ d: { results: [] } })),
    };

    toasterServiceMock = {
      showSuccess: jest.fn(),
      showError: jest.fn(),
    };

    sweetAlertServiceMock = {
      openConfirmationDialog: jest.fn().mockReturnValue(of('OK')),
    };

    const mockPlantInfo = { plantInfo: { Plant1: 'Plant1Data' } };

    utilsMock = {
      convertDate: jest.fn(() => '/Date(123456789)/'),
      plantSubject$: new BehaviorSubject(mockPlantInfo),
    };

    await TestBed.configureTestingModule({
      declarations: [CreateCraneOverrideComponent],
      imports: [ReactiveFormsModule, HttpClientTestingModule],
      providers: [
        FormBuilder,
        ChangeDetectorRef,
        { provide: ManagerService, useValue: managerServiceMock },
        { provide: ToasterService, useValue: toasterServiceMock },
        { provide: SweetAlertService, useValue: sweetAlertServiceMock },
        { provide: CommonUtilitiesService, useValue: utilsMock },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateCraneOverrideComponent);
    component = fixture.componentInstance;
    component.initializeForm();
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize form and fetch initial data on ngOnInit', () => {
    const initializeFormSpy = jest.spyOn(component, 'initializeForm');
    const setColumnDefsSpy = jest.spyOn(component, 'setColumnDefs');
    const getEquiORcategoryDataSpy = jest.spyOn(
      component,
      'getEquiORcategoryData'
    );

    component.ngOnInit();

    expect(initializeFormSpy).toHaveBeenCalled();
    expect(setColumnDefsSpy).toHaveBeenCalled();
    expect(getEquiORcategoryDataSpy).toHaveBeenCalled();
  });

  it('should fetch equipment and category data', fakeAsync(() => {
    const mockEquipment = [{ EQUNR: 'EQ1', DESC: 'Crane 1' }];
    const mockCategories = { results: [{ Code: 'C1', Name: 'Category 1' }] };

    utilsMock.plantSubject$.next({ plantInfo: { Plant1: 'PLANT01' } });
    managerServiceMock.getEquipment.mockReturnValue(of(mockEquipment));
    managerServiceMock.getORcategoryList.mockReturnValue(of(mockCategories));

    component.getEquiORcategoryData();
    tick();

    expect(managerServiceMock.getEquipment).toHaveBeenCalledWith('PLANT01');
    expect(managerServiceMock.getORcategoryList).toHaveBeenCalled();
    expect(component.equipmentList).toEqual(mockEquipment);
    expect(component.orCategoryList).toEqual(mockCategories.results);
  }));

  it('should show/hide create new override based on equipment change', () => {
    const equipmentControl = component.craneoverrideForm.get('equipment');
    equipmentControl?.setValue('EQ1');
    fixture.detectChanges();

    expect(component.showCreateNewOverride).toBe(true);

    equipmentControl?.setValue('');
    fixture.detectChanges();

    expect(component.showCreateNewOverride).toBe(false);
  });

  it('should submit new crane override and fetch last three overrides', fakeAsync(() => {
    
    const mockFormValue = {
      equipment: { EQUNR: 'EQ1', SWERK: 'Plant01' },
      category: { Codegruppe: 'CG1', Kurztext: 'Category 1' },
      subCategory: [{ Code: 'SC1', Codegruppe: 'SCG1', Kurztext: 'SubCategory 1' }],
      boxNum: 'Box1',
      shortDescription: 'Description',
      craneORDateCreation: new Date(),
      subCategoryReason: 'Test'
    };
  
    const mockPayload = {}; // Mock the actual payload object
    const mockResponse = { results: [] };
  
    // Set form values directly
    component.craneoverrideForm.setValue({
      equipment: mockFormValue.equipment,
      category: mockFormValue.category,
      subCategory: mockFormValue.subCategory,
      subCategoryReason: mockFormValue.subCategoryReason,
      boxNum: mockFormValue.boxNum,
      shortDescription: mockFormValue.shortDescription,
      craneORDateCreation: mockFormValue.craneORDateCreation,
    });
  
    // Mock external service responses
    utilsMock.convertDate.mockReturnValue('2023-01-01T00:00:00');
    managerServiceMock.createCraneOverride.mockReturnValue(of({}));
    managerServiceMock.getlastThreeOverrides.mockReturnValue(of(mockResponse));
  
    // Call submit method
    component.submitCreatedNewOR();
    tick();
  
    // Verify expected calls and interactions
    expect(managerServiceMock.createCraneOverride).toHaveBeenCalled();
    expect(managerServiceMock.getlastThreeOverrides).toHaveBeenCalledWith('Plant01', 'EQ1');
    expect(toasterServiceMock.showSuccess).toHaveBeenCalledWith('Successfully Created');
  
  }));

  it('should reset form state and disable all fields', () => {
    component.resetFormState();
    const controls = [
      'category',
      'subCategory',
      'subCategoryReason',
      'boxNum',
      'shortDescription',
      'craneORDateCreation',
    ];
    controls.forEach((controlName) => {
      const control = component.craneoverrideForm.get(controlName);
      expect(control?.disabled).toBe(true);
      expect(control?.value).toBe(null);
    });
  });

  it('should update UI flags and enable specific form controls', () => {
    component.createNewOR();
  
    expect(component.showCreateNewOverride).toBe(false);
    expect(component.showSubmitCancel).toBe(true);
  
    const enabledControls = ['category', 'shortDescription', 'craneORDateCreation'];
    enabledControls.forEach(controlName => {
      const control = component.craneoverrideForm.get(controlName);
      expect(control?.enabled).toBe(true);
    });
  });

  it('should reset form state when no equipment is provided', () => {
    const resetFormStateSpy = jest.spyOn(component, 'resetFormState');
    component.onEquipmentChange(null);
    expect(resetFormStateSpy).toHaveBeenCalled();
  });
  
  it('should call getlastThreeOverrides when equipment is provided', () => {
    const getlastThreeOverridesSpy = jest.spyOn(component, 'getlastThreeOverrides');
    const mockEquipment = { SWERK: 'Plant01', EQUNR: 'Equipment01' };
    component.onEquipmentChange(mockEquipment);
    expect(getlastThreeOverridesSpy).toHaveBeenCalledWith('Plant01', 'Equipment01');
  });

  it('should fetch and update gridData correctly', () => {
    const mockResponse = { d: { results: [{ id: 1 }, { id: 2 }] } };
    const detectChangesSpy = jest.spyOn(component.cdr, 'detectChanges');
    jest.spyOn(component.managerService, 'getlastThreeOverrides').mockReturnValue(of(mockResponse));
    component.getlastThreeOverrides('Plant01', 'Equipment01');
    expect(component.gridData).toEqual(mockResponse.d.results);
    expect(detectChangesSpy).toHaveBeenCalled();
  });

  it('should fetch and update subCategoryList based on category', () => {
    const mockResponse = { results: [{ __metadata: {id: '', uri: '', type: ''}, Code: '', Codegruppe: '', Inaktiv: '', Katalogart: '', Kurztext: '', Sprache: '', Status: ''}] };
    const detectChangesSpy = jest.spyOn(component.cdr, 'detectChanges');
    jest.spyOn(component.managerService, 'getORSubcategoryList').mockReturnValue(of(mockResponse));
    const mockCategory = { Code: 'CAT01' } as ORcategorySet;
    component.onCategoryChange(mockCategory);
    expect(component.subCategoryList).toEqual(mockResponse.results);
    expect(detectChangesSpy).toHaveBeenCalled();
  });
  
  it('should do nothing if category Code is undefined', () => {
    const managerServiceSpy = jest.spyOn(component.managerService, 'getORSubcategoryList');
    component.onCategoryChange({} as ORcategorySet);
    expect(managerServiceSpy).not.toHaveBeenCalled();
  });

  it('should open confirmation dialog and reset state on confirmation', () => {
    const resetFormStateSpy = jest.spyOn(component, 'resetFormState');
    jest.spyOn(component.sweetAlertService, 'openConfirmationDialog').mockReturnValue(of(ACTIONS.OK));
    component.craneoverrideCancel();
    expect(component.sweetAlertService.openConfirmationDialog).toHaveBeenCalledWith('Warning', expect.any(String));
    expect(resetFormStateSpy).toHaveBeenCalled();
    expect(component.showCreateNewOverride).toBe(true);
    expect(component.showSubmitCancel).toBe(false);
  });
  
  it('should not reset state if confirmation is cancelled', () => {
    const resetFormStateSpy = jest.spyOn(component, 'resetFormState');
    jest.spyOn(component.sweetAlertService, 'openConfirmationDialog').mockReturnValue(of(ACTIONS.CANCEL));
    component.craneoverrideCancel();
    expect(resetFormStateSpy).not.toHaveBeenCalled();
  });


  it('should remove leading zeros from NotifNo using valueGetter', () => {
    const params = {
      data: { NotifNo: '00012345' },
    };
    const column = component.columnDefs.find((col: any) => col.field === 'NotifNo');
    if (column?.valueGetter) {
      const result = column.valueGetter(params);
      expect(result).toBe('12345');
    }
  });

  it('should return an empty string if NotifNo is null or undefined', () => {
    const params = {
      data: { NotifNo: null },
    };
    const column = component.columnDefs.find((col: any) => col.field === 'NotifNo');
    if (column?.valueGetter) {
      const result = column.valueGetter(params);
      expect(result).toBe('');
    } 
  });

  it('should format NotifDateTime correctly using valueGetter', () => {
    const params = {
      data: { NotifDateTime: '2025-01-22T14:45:30' },
    };
    const column = component.columnDefs.find(
      (col: any) => col.field === 'NotifDateTime'
    );
    if (column?.valueGetter) {
      const result = column.valueGetter(params);
      expect(result).toBe(
        moment('2025-01-22T14:45:30').format(DATE_FORMATS.MOMENT_DATE_HOUR_MIN_MIL)
      );
    } 
  });

  it('should return NotifDateTime as is if it is null or undefined', () => {
    const params = {
      data: { NotifDateTime: null },
    };
    const column = component.columnDefs.find(
      (col: any) => col.field === 'NotifDateTime'
    );
    if (column?.valueGetter) {
      const result = column.valueGetter(params);
      expect(result).toBe(null);
    } 
  });

});
