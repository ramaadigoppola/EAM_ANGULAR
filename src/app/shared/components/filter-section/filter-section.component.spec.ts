import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FilterSectionComponent } from './filter-section.component';
import { CommonUtilitiesService } from '../../services/common-utilities.service';
import { ToasterService } from '../../services/toaster.service';
import moment from 'moment';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { DATE_FORMATS } from '../../enums/common.enums';

describe('FilterSectionComponent', () => {
  let component: FilterSectionComponent;
  let fixture: ComponentFixture<FilterSectionComponent>;

  const toasterServiceMock = {
    showError: jest.fn(),
  };

  const commonUtilitiesServiceMock = {
    dateComparator: jest.fn(),
  };
  

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [FilterSectionComponent],
      imports: [ReactiveFormsModule],
      providers: [
        FormBuilder,
        DatePipe,
        { provide: ToasterService, useValue: toasterServiceMock },
        {
          provide: CommonUtilitiesService,
          useValue: commonUtilitiesServiceMock,
        },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(FilterSectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize the form correctly', () => {
    component.startDate = '2024-01-01';
    component.endDate = '2024-01-31';
    component.showEquipmentDropdown = true;

    component.ngOnInit();

    expect(component.filterForm.value).toEqual({
      startDate: '2024-01-01',
      endDate: '2024-01-31',
      equipment: null,
    });
  });

  it('should emit filterApplied with correct data when the form is valid', () => {
    jest.spyOn(component.filterApplied, 'emit');

    component.filterForm = component.fb.group({
      startDate: ['2024-01-01'],
      endDate: ['2024-01-31'],
    });

    component.filterButtonClick();

    expect(component.filterApplied.emit).toHaveBeenCalledWith({
      startDate: moment('2024-01-01').format(DATE_FORMATS.DATE_SERVER),
      endDate: moment('2024-01-31').format(DATE_FORMATS.DATE_SERVER),
    });
  });

  it('should show an error when the form is invalid', () => {
    // Set up the mock toaster service
    const toasterServiceMock = {
      showError: jest.fn(),
    };

    // Replace the real toaster service with the mock
    component['toasterService'] = toasterServiceMock as any;

    // Set up an invalid form
    component.filterForm = component.fb.group({
      startDate: ['', Validators.required],
      endDate: ['', Validators.required],
    });

    // Call the method
    component.filterButtonClick();

    // Assert that showError was called
    expect(toasterServiceMock.showError).toHaveBeenCalledWith(
      'The Date fields should be filled with correct values.'
    );
  });

  it('should emit equipmentChange with selected equipment', () => {
    const mockEquipment = { 
      __metadata: {id: '1', uri: 'test', type: 'test'},
      DESC: 'Mock Description',
      EQUNR: 'E123',
      EQKTX: 'Mock EQKTX',
      SWERK: 'Mock SWERK',
      TPLNR: 'Mock TPLNR',
      selected: false
     };
    jest.spyOn(component.equipmentChange, 'emit');
    component.onEquipmentChange(mockEquipment);
    expect(component.equipmentChange.emit).toHaveBeenCalledWith(mockEquipment);
  });


  it('should set errors on startDate when it is after endDate', () => {
    component.filterForm = component.fb.group({
      startDate: ['2024-02-01'],
      endDate: ['2024-01-31'],
    });

    commonUtilitiesServiceMock.dateComparator.mockReturnValue(-1);
    component.onDateChange('startDate');

    const startDateControl = component.filterForm.get('startDate');
    expect(startDateControl?.errors).toEqual({ matDatepickerMax: true });
  });

  it('should set custom error if date range exceeds durationDays', () => {
    component.durationDays = 30;
    component.filterForm.get('startDate')?.setValue('2024-01-01');
    component.filterForm.get('endDate')?.setValue('2024-02-15');
    commonUtilitiesServiceMock.dateComparator.mockReturnValue(1);
    jest.spyOn(component, 'dateDurationValid').mockReturnValue(false);
    component.onDateChange('endDate');
    expect(component.filterForm.get('startDate')?.errors).toBeNull();
    expect(component.filterForm.get('endDate')?.errors).toEqual({ customerror: true });
    expect(component.customErrorMessage).toBe(
      'Date range b/w Start Date & End Date should not exceed 30 days'
    );


    component.onDateChange('startDate');
    expect(component.filterForm.get('startDate')?.errors).toEqual({ customerror: true });
    expect(component.filterForm.get('endDate')?.errors).toBeNull();
    expect(component.customErrorMessage).toBe(
      'Date range b/w Start Date & End Date should not exceed 30 days'
    );

  });

  it('should return false when the date difference exceeds durationDays', () => {
    component.durationDays = 30;
    component.filterForm = component.fb.group({
      startDate: ['2024-01-01'],
      endDate: ['2024-02-15'],
    });

    const isValid = component.dateDurationValid();
    expect(isValid).toBe(false);
  });

  it('should return true when the date difference is within durationDays', () => {
    component.durationDays = 30;
    component.filterForm = component.fb.group({
      startDate: ['2024-01-01'],
      endDate: ['2024-01-15'],
    });

    const isValid = component.dateDurationValid();
    expect(isValid).toBe(true);
  });

});
