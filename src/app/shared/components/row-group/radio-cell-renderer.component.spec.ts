import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RadioCellRendererComponent } from './radio-cell-renderer.component';
import { MatRadioModule } from '@angular/material/radio';
import { By } from '@angular/platform-browser';

describe('RadioCellRendererComponent', () => {
  let component: RadioCellRendererComponent;
  let fixture: ComponentFixture<RadioCellRendererComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RadioCellRendererComponent],
      imports: [MatRadioModule],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RadioCellRendererComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize params correctly', () => {
    const mockParams = {
      node: {
        isSelected: jest.fn().mockReturnValue(false),
        setSelected: jest.fn(),
      },
      data: { id: 1 },
      onClick: jest.fn(),
    };

    component.agInit(mockParams);
    expect(component.params).toEqual(mockParams); // Ensure params are correctly set
  });


  it('should call setSelected and onClick on radio button click', () => {
    const setSelectedMock = jest.fn();
    const onClickMock = jest.fn();
  
    const mockParams = {
      node: { 
        setSelected: setSelectedMock, 
        isSelected: jest.fn().mockReturnValue(false) 
      },
      onClick: onClickMock,
      data: { id: 1 },
    };
  
    component.agInit(mockParams); // Initialize component with mock params
    fixture.detectChanges();
  
    const radioButton = fixture.debugElement.query(By.css('mat-radio-button'));
    radioButton.triggerEventHandler('click', {}); // Simulate a click event
  
    expect(setSelectedMock).toHaveBeenCalledWith(true); // Ensure setSelected was called with true
    expect(onClickMock).toHaveBeenCalledWith({}, mockParams.data); // Ensure onClick was called
  });

  
  it('should update params on refresh', () => {
    const newParams = { node: {}, onClick: jest.fn(), data: {} };
    const previousParams = component.params;
  
    component.refresh(newParams); // Call refresh
  
    expect(component.params).toEqual(newParams); // Ensure params are updated
    expect(component.params).not.toBe(previousParams); // Ensure the old params are not retained
  });
  
  
});
