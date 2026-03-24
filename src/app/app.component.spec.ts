import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { of, Subject } from 'rxjs';
import { NavigationEnd, Router } from '@angular/router';
import { CommonUtilitiesService } from './shared/services/common-utilities.service';

describe('AppComponent', () => {

  let component: AppComponent;
  let fixture: ComponentFixture<AppComponent>;
  let mockRouter: any;
  let mockCommonUtilitiesService: any;
  let routerEventsSubject: Subject<any>;

  beforeEach(async () => {

    // Create a Subject for Router.events
    routerEventsSubject = new Subject<any>();

    // Mock Router and its events
    mockRouter = {
      events: routerEventsSubject.asObservable(),
    };

    // Mock CommonUtilitiesService (if required)
    mockCommonUtilitiesService = {};

    await TestBed.configureTestingModule({
      declarations: [AppComponent],
      providers: [
        { provide: Router, useValue: mockRouter },
        { provide: CommonUtilitiesService, useValue: mockCommonUtilitiesService },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(AppComponent);
    component = fixture.componentInstance;

  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should subscribe to router events and set showNavbar correctly', () => {
    component.ngOnInit();

    // Simulate home page route
    routerEventsSubject.next(new NavigationEnd(0, '/', '/'));
    fixture.detectChanges();
    expect(component.showNavbar).toBe(false);

    // Simulate non-home page route
    routerEventsSubject.next(new NavigationEnd(0, '/about', '/about'));
    fixture.detectChanges();
    expect(component.showNavbar).toBe(true);
  });

  it('should return correct class from drawerContentClass', () => {
    component.showNavbar = true;
    expect(component.drawerContentClass).toBe('mat-drawer-content-width');

    component.showNavbar = false;
    expect(component.drawerContentClass).toBe('mat-drawer-content-width-zero');
  });
  
});
