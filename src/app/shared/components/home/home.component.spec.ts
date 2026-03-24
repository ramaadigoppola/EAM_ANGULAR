import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HomeComponent } from './home.component';
import { CommonUtilitiesService } from '../../../shared/services/common-utilities.service';
import { MatDialog } from '@angular/material/dialog';
import { PlantLocationsComponent } from '../../../shared/components/plant-locations/plant-locations.component';
import { of } from 'rxjs';
import { Router } from '@angular/router';

describe('HomeComponent', () => {
  let component: HomeComponent;
  let fixture: ComponentFixture<HomeComponent>;
  let utilitiesService: jest.Mocked<CommonUtilitiesService>;
  let dialog: jest.Mocked<MatDialog>;
  let routerSpy: any;

  beforeEach(async () => {

    const plantSubjectMock = {
      next: jest.fn()
    };

    const utilitiesSpy = {
      getUserInfo: jest.fn(),
      tileInfoSubject: { next: jest.fn() },
      plantSubject: plantSubjectMock
    };

    const dialogSpy = {
      open: jest.fn().mockReturnValue({
        afterClosed: jest.fn().mockReturnValue(of(null)), // Mocking the afterClosed observable
      }),
    };

    routerSpy = {
      navigate: jest.fn()
    };

    await TestBed.configureTestingModule({
      declarations: [HomeComponent],
      providers: [
        { provide: CommonUtilitiesService, useValue: utilitiesSpy },
        { provide: MatDialog, useValue: dialogSpy },
        { provide: Router, useValue: routerSpy },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(HomeComponent);
    component = fixture.componentInstance;
    utilitiesService = TestBed.inject(CommonUtilitiesService) as jest.Mocked<CommonUtilitiesService>;
    dialog = TestBed.inject(MatDialog) as jest.Mocked<MatDialog>;
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should call getUserInfo on initialization', () => {
      jest.spyOn(component, 'getUserInfo');
      component.ngOnInit();
      expect(component.getUserInfo).toHaveBeenCalled();
    });
  });

  describe('getUserInfo', () => {
    it('should set showHomePage to true for Admin or Manager scopes', () => {
      utilitiesService.getUserInfo.mockReturnValue({ scopes: ['Admin'] });
      component.getUserInfo();
      expect(component.showHomePage).toBe(true);
    });

    it('should call openPlantLocations if user has no Admin or Manager scopes', () => {
      utilitiesService.getUserInfo.mockReturnValue({ scopes: ['User'] });
      jest.spyOn(component, 'openPlantLocations');
      component.getUserInfo();
      expect(component.openPlantLocations).toHaveBeenCalled();
    });

    it('should set showHomePage to false if there are no scopes', () => {
      utilitiesService.getUserInfo.mockReturnValue({ scopes: [] });
      component.getUserInfo();
      expect(component.showHomePage).toBe(false);
    });
  });

  describe('openPlantLocations', () => {
    it('should open PlantLocationsComponent dialog', () => {
      component.openPlantLocations();
      expect(dialog.open).toHaveBeenCalledWith(PlantLocationsComponent, {
        disableClose: true,
        maxHeight: '100vh',
        width: '330px',
      });
      expect(component.showHomePage).toBe(false);
    });
  });

  it('should open all plant locations and navigate to manager dashboard', () => {
    component.openAllPlantLocations();
    expect(component.showHomePage).toBe(false);
    expect(utilitiesService.plantSubject.next).toHaveBeenCalledWith({
      plantInfo: { Plant1: '*', Name1: 'ALL LOCATIONS' }
    });
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/managerdashboard']);
  });

});
