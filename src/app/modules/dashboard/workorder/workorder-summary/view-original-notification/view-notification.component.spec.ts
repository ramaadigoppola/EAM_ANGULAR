import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { ViewNotificationComponent } from './view-notification.component';
import { CommonUtilitiesService } from '../../../../../shared/services/common-utilities.service';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from '@angular/core';

describe('ViewNotificationComponent', () => {
  let component: ViewNotificationComponent;
  let fixture: ComponentFixture<ViewNotificationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ViewNotificationComponent],
      imports: [MatDialogModule],
      providers: [
        CommonUtilitiesService,
        {
          provide: MAT_DIALOG_DATA,
          useValue: {
            LongText: 'Sample Text\nAnother line of text'
          }
        },
        {
          provide: MatDialogRef,
          useValue: { close: jest.fn() }
        }
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ViewNotificationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize formData and additionalDetails on ngOnInit', () => {
    component.ngOnInit();
    expect(component.formData).toEqual({ LongText: 'Sample Text\nAnother line of text' });
    expect(component.additionalDetails).toEqual(['Sample Text', 'Another line of text']);
  });

  it('should display the correct priority class', () => {
    const priorityClass = component.getPriorityDisplay('Priority-High');
    expect(priorityClass).toBe('high-priority');
  });

  it('should close the dialog when close is called', () => {
    const closeSpy = jest.spyOn(component.dialog, 'close');
    component.close();
    expect(closeSpy).toHaveBeenCalled();
  });
});