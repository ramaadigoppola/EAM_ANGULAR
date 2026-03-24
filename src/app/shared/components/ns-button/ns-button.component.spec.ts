import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NsButtonComponent } from './ns-button.component';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from '@angular/core';
import { ButtonStyleEnum } from './ns-button.interface';
import { By } from '@angular/platform-browser';

describe('NsButtonComponent', () => {
  let component: NsButtonComponent;
  let fixture: ComponentFixture<NsButtonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [NsButtonComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(NsButtonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the button with default properties', () => {
    const buttonElement = fixture.debugElement.query(By.css('button'));
    expect(buttonElement).toBeTruthy();
    expect(component.buttonStyle).toBe(ButtonStyleEnum.ACCENT);
    expect(component.disabled).toBe(false);
  });

  it('should bind the name input to the button text', () => {
    component.name = 'Test Button';
    fixture.detectChanges();
    const buttonElement = fixture.debugElement.query(By.css('button'));
    expect(buttonElement.nativeElement.textContent).toContain('Test Button');
  });

  it('should emit buttonClick event when button is clicked', () => {
    jest.spyOn(component.buttonClick, 'emit');

    const buttonElement = fixture.debugElement.query(By.css('button'));
    buttonElement.nativeElement.click();

    expect(component.buttonClick.emit).toHaveBeenCalled();
  });

  it('should call the custom click handler if provided', () => {
    const clickSpy = jest.fn();
    component.click = clickSpy;

    const buttonElement = fixture.debugElement.query(By.css('button'));
    buttonElement.nativeElement.click();

    expect(clickSpy).toHaveBeenCalled();
  });

  it('should apply disabled attribute based on the input', () => {
    component.disabled = true;
    fixture.detectChanges();

    const buttonElement = fixture.debugElement.query(By.css('button'));
    expect(buttonElement.nativeElement.disabled).toBe(true);
  });

  it('should handle customBtnDashboard input', () => {
    component.customBtnDashboard = true;
    fixture.detectChanges();

    // Add assertions here depending on what customBtnDashboard should change in the DOM
    expect(component.customBtnDashboard).toBe(true);
  });

});
