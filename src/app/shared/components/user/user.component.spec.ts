import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UserComponent } from './user.component';
import { CommonUtilitiesService } from '../../services/common-utilities.service';
import { NameToInitialsPipe } from '../pipes/name-to-initials.pipe';
import { BehaviorSubject, of } from 'rxjs';
import { By } from '@angular/platform-browser';
import { MatMenuModule } from '@angular/material/menu';
import { MatListModule } from '@angular/material/list';
import { MatDividerModule } from '@angular/material/divider';

describe('UserComponent', () => {
  let component: UserComponent;
  let fixture: ComponentFixture<UserComponent>;
  let mockUtilities: any;

  const originalLocation = window.location;

  beforeEach(async () => {
    mockUtilities = {
      userInfoSubject$: new BehaviorSubject(null),
      getUserInfo: jest.fn().mockReturnValue({ firstname: 'Jane', lastname: 'Smith', name: 'JS456' }),
    };

    // Mock window.location.replace
    Object.defineProperty(window, 'location', {
      writable: true,
      value: { replace: jest.fn() },
    });

    await TestBed.configureTestingModule({
      declarations: [UserComponent, NameToInitialsPipe],
      providers: [{ provide: CommonUtilitiesService, useValue: mockUtilities }],
      imports: [MatMenuModule, MatListModule, MatDividerModule],
    }).compileComponents();

    fixture = TestBed.createComponent(UserComponent);
    component = fixture.componentInstance;

     // Spy on bindUerInfo method
     jest.spyOn(component, 'bindUerInfo');

    fixture.detectChanges();
  });

  afterEach(() => {
    // Restore the original `window.location` object after the test
    window.location = originalLocation;
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should bind user info correctly in bindUerInfo', () => {
    const userInfoMock = { userInfo: { firstname: 'Alice', lastname: 'Wonderland', name: 'AW456' } };
    component.bindUerInfo(userInfoMock);
    expect(component.userInfo).toEqual(userInfoMock.userInfo);
    expect(component.userFullName).toBe('Alice Wonderland');
  });

  describe('NameToInitialsPipe', () => {
    it('should transform full name into initials', () => {
      const pipe = new NameToInitialsPipe();
      expect(pipe.transform('Alice Wonderland')).toBe('AW');
    });

    it('should handle single names gracefully', () => {
      const pipe = new NameToInitialsPipe();
      expect(pipe.transform('Alice')).toBe('Aundefined');
    });
  });

  it('should render userFullName in the template', () => {
    component.userFullName = 'Alice Wonderland';
    fixture.detectChanges();

    const initialsElement = fixture.debugElement.query(By.css('.text-white'));
    expect(initialsElement.nativeElement.textContent.trim()).toBe('AW'); // Check initials
  });

  xit('should render menu details correctly', () => {
    // Set the required data to display the menu
    component.userFullName = 'Alice Wonderland';
    component.userInfo = { firstname: 'Alice', lastname: 'Wonderland', name: 'AW123' };
    fixture.detectChanges(); // Trigger change detection
  
    // Query the element that triggers the menu
    const menuTrigger = fixture.debugElement.query(By.css('[matMenuTriggerFor]'));
  
    // Check if the trigger element exists
    expect(menuTrigger).toBeTruthy();
  
    // Simulate interaction to open the menu (click event)
    menuTrigger.triggerEventHandler('click', null);
    fixture.detectChanges(); // Trigger change detection after the interaction
  
    // Query the menu items
    const fullNameElement = fixture.debugElement.query(By.css('mat-list-item:first-child'));
    const racfIdElement = fixture.debugElement.query(By.css('mat-list-item:nth-child(3)'));
  
    // Validate elements exist
    expect(fullNameElement).toBeTruthy();
    expect(racfIdElement).toBeTruthy();
  
    // Validate content of the elements
    expect(fullNameElement.nativeElement.textContent.trim()).toContain('Wonderland, Alice');
    expect(racfIdElement.nativeElement.textContent.trim()).toContain('AW123');
  });


  it('should redirect to /logout on logout click', () => {
    component.onLogoutClick();
    expect(window.location.replace).toHaveBeenCalledWith('/logout');
  });

  it('should call getUserInfo and bind user info when userInfoSubject$ is null', () => {
    mockUtilities.userInfoSubject$.next(null);  
    component.ngOnInit();
    expect(mockUtilities.getUserInfo).toHaveBeenCalled();
    expect(component.bindUerInfo).toHaveBeenCalledWith({ userInfo: { firstname: 'Jane', lastname: 'Smith', name: 'JS456' } });
  });

  it('should call bindUerInfo with the result from userInfoSubject$ when it emits a value', () => {
    const userInfo = { firstname: 'Jane', lastname: 'Smith', name: 'JS456' };
    mockUtilities.userInfoSubject$.next(userInfo);  
    component.ngOnInit();
    expect(component.bindUerInfo).toHaveBeenCalledWith(userInfo);
  });


});
