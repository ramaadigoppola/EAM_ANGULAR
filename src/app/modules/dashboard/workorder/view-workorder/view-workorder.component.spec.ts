import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ViewWorkorderComponent } from './view-workorder.component';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('ViewWorkorderComponent', () => {
  let component: ViewWorkorderComponent;
  let fixture: ComponentFixture<ViewWorkorderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ViewWorkorderComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ViewWorkorderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have selectedTab initialized to 0', () => {
    expect(component.selectedTab).toBe(0);
  });

  it('should update selectedTab when onTabChange() is called', () => {
    const eventMock = { index: 2 };
    component.onTabChange(eventMock);
    expect(component.selectedTab).toBe(2);
  });


});
