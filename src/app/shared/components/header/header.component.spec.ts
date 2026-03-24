import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HeaderComponent } from './header.component';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { Router } from '@angular/router';
import { CommonUtilitiesService } from '../../services/common-utilities.service';
import { RouterTestingModule } from '@angular/router/testing';

describe('HeaderComponent', () => {
  let component: HeaderComponent;
  let fixture: ComponentFixture<HeaderComponent>;

  let router: jest.Mocked<Router>;
  let commonUtilitiesService: jest.Mocked<CommonUtilitiesService>;

  beforeEach(async () => {

    commonUtilitiesService = {
    } as jest.Mocked<CommonUtilitiesService>;

    router = {
      navigate: jest.fn(),
    } as unknown as jest.Mocked<Router>;

    await TestBed.configureTestingModule({
      declarations: [HeaderComponent],
      imports: [RouterTestingModule], // Mock RouterModule
      providers: [
        { provide: CommonUtilitiesService, useValue: commonUtilitiesService },
        { provide: Router, useValue: router },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(HeaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should populate sideNavigationMenu on initialization', () => {
    component.ngOnInit();
    expect(component.sideNavigationMenu).toEqual([{ name: 'EAM FIELD EQUIPMENT' }]);
  });

  it('should navigate to the home screen when navigateHomeScreen is called', () => {
    component.navigateHomeScreen();
    expect(router.navigate).toHaveBeenCalledWith(['/home']);
  });

});
