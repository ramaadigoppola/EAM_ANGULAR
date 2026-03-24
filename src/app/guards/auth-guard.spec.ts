import { TestBed } from '@angular/core/testing';
import { Injector, runInInjectionContext } from '@angular/core';
import { Router } from '@angular/router';
import { lastValueFrom, Observable, of, Subject, throwError } from 'rxjs';
import { authGuardFn } from './auth.guard';
import { ManagerService } from '../services/manager.service';
import { CommonUtilitiesService } from '../shared/services/common-utilities.service';

describe('authGuardFn', () => {
  let mockManagerService: any;
  let mockUtilities: any;
  let mockRouter: any;
  let plantSubject$: Subject<any>;
  let injector: Injector;

  beforeEach(() => {
    // Mock ManagerService
    mockManagerService = {
      getUserDetails: jest.fn().mockReturnValue(of({ username: 'testUser' })),
    };

    plantSubject$ = new Subject();

    mockUtilities = {
      getUserInfo: jest.fn(),
      setUserInfo: jest.fn(),
      userInfoSubject: {
        next: jest.fn(),
      },
      plantSubject$: plantSubject$.asObservable(),
    };

    // Mock Router
    mockRouter = {
      navigate: jest.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        { provide: ManagerService, useValue: mockManagerService },
        { provide: CommonUtilitiesService, useValue: mockUtilities },
        { provide: Router, useValue: mockRouter },
      ],
    });

    // Get the Injector from TestBed
    injector = TestBed.inject(Injector);
  });

  function executeAuthGuard(route: any, segments: any[]) {
    return runInInjectionContext(injector, () => authGuardFn(route, segments));
  }

  it('should return true if userInfo is available and plantInfo is not required for home route', () => {
    mockUtilities.getUserInfo.mockReturnValue({ name: 'testUser' });
    const result = executeAuthGuard({ path: 'home' } as any, []);
    expect(result).toBe(true);
  });

  it('should navigate to home if userInfo is available but plantInfo is missing for non-home route', () => {
    mockUtilities.getUserInfo.mockReturnValue({ name: 'testUser' });
    plantSubject$.next(null); // No plantInfo
    const result = executeAuthGuard({ path: 'dashboard' } as any, []);
    expect(result).toBe(false);
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/home']);
  });

  it('should call managerService.getUserDetails if userInfo is not available', (done) => {
    mockUtilities.getUserInfo.mockReturnValue(null);
    const mockUserDetails = { name: 'testUser' };
    mockManagerService.getUserDetails.mockReturnValue(of(mockUserDetails));
    plantSubject$.next(null); // No plantInfo

    const result = executeAuthGuard({ path: 'dashboard' } as any, []);
    (result as Observable<boolean>).subscribe((value) => {
      expect(mockManagerService.getUserDetails).toHaveBeenCalled();
      expect(mockUtilities.setUserInfo).toHaveBeenCalledWith(mockUserDetails);
      expect(mockRouter.navigate).toHaveBeenCalledWith(['/home']);
      expect(value).toBe(false);
      done();
    });
  });

  
  it('should navigate to login on managerService.getUserDetails error', (done) => {
    mockUtilities.getUserInfo.mockReturnValue(null);
    mockManagerService.getUserDetails.mockReturnValue(throwError(() => new Error('Error')));
    const result = executeAuthGuard({ path: 'dashboard' } as any, []);
    (result as Observable<boolean>).subscribe((value) => {
      expect(mockRouter.navigate).toHaveBeenCalledWith(['/login']);
      expect(value).toBe(false);
      done();
    });
  });

  it('should return true when route.path is "home" and user details are fetched successfully', (done) => {
    mockUtilities.getUserInfo.mockReturnValue(null);
    const mockUserDetails = { name: 'testUser' };
    mockManagerService.getUserDetails.mockReturnValue(of(mockUserDetails));
    plantSubject$.next({ plantId: 123 });
    const result = executeAuthGuard({ path: 'home' } as any, []);
    (result as Observable<boolean>).subscribe((value) => {
      expect(mockUtilities.setUserInfo).toHaveBeenCalledWith(mockUserDetails);
      expect(mockUtilities.userInfoSubject.next).toHaveBeenCalledWith({ userInfo: mockUserDetails });
      expect(mockRouter.navigate).not.toHaveBeenCalled();
      expect(value).toBe(true);
      done();
    });

  });

  it('should update plantInfo when utilities.plantSubject$ emits a value', () => {
    let plantInfo: any;
    mockUtilities.plantSubject$.subscribe((result: any) => {
      plantInfo = result;
    });
    const mockResult = { plantName: 'TestPlant' };
    plantSubject$.next(mockResult);
    expect(plantInfo).toEqual(mockResult);
  });

});
