import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ManagerDashboardComponent } from './manager-dashboard.component';
import { MatTabsModule } from '@angular/material/tabs';
import { RouterTestingModule } from '@angular/router/testing';
import { Router, NavigationEnd } from '@angular/router';
import { BehaviorSubject, Subject } from 'rxjs';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { By } from '@angular/platform-browser';

describe('ManagerDashboardComponent', () => {
  let component: ManagerDashboardComponent;
  let fixture: ComponentFixture<ManagerDashboardComponent>;
  let router: jest.Mocked<Router>;
  let routerEvents: Subject<any>;

  beforeEach(async () => {
    routerEvents = new Subject();

    const mockRouter = {
      events: routerEvents.asObservable(),
      navigate: jest.fn().mockResolvedValue(true),
      url: '/managerdashboard/terminal-dashboard'
    };

    await TestBed.configureTestingModule({
      declarations: [ManagerDashboardComponent],
      imports: [
        MatTabsModule,
        RouterTestingModule,
        NoopAnimationsModule
      ],
      providers: [
        { provide: Router, useValue: mockRouter }
      ]
    }).compileComponents();

    router = TestBed.inject(Router) as jest.Mocked<Router>;
    fixture = TestBed.createComponent(ManagerDashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with default tab index of 0', () => {
    expect(component.selectedTabIndex).toBe(0);
  });

  describe('tab navigation', () => {
    it.each([
      [0, 'terminal-dashboard'],
      [1, 'downtime-report'],
      [2, 'reports']
    ])('should navigate to correct route when tab %i is selected', (index, route) => {
      component.onTabChange({ index } as any);
      expect(router.navigate).toHaveBeenCalledWith([`/managerdashboard/${route}`]);
    });

    it('should not navigate for invalid tab index', () => {
      component.onTabChange({ index: -1 } as any);
      component.onTabChange({ index: 3 } as any);
      expect(router.navigate).not.toHaveBeenCalled();
    });
  });

  describe('URL-based tab selection', () => {
    it.each([
      ['terminal-dashboard', 0],
      ['downtime-report', 1],
      ['reports', 2]
    ])('should select correct tab for %s URL', (route, expectedIndex) => {
      routerEvents.next(new NavigationEnd(1, `/managerdashboard/${route}`, `/managerdashboard/${route}`));
      expect(component.selectedTabIndex).toBe(expectedIndex);
    });

    it('should not change tab index for unrelated URL', () => {
      component.selectedTabIndex = 1;
      routerEvents.next(new NavigationEnd(1, '/unrelated', '/unrelated'));
      expect(component.selectedTabIndex).toBe(1);
    });
  });

  describe('component cleanup', () => {
    it('should clean up subscriptions on destroy', () => {
      const nextSpy = jest.spyOn(Subject.prototype, 'next');
      const completeSpy = jest.spyOn(Subject.prototype, 'complete');
      
      component.ngOnDestroy();
      
      expect(nextSpy).toHaveBeenCalled();
      expect(completeSpy).toHaveBeenCalled();
    });
  });

  describe('template rendering', () => {
    it('should render all tabs with correct labels', () => {
      const expectedLabels = ['TERMINAL DASHBOARD', 'DOWNTIME REPORT', 'REPORTS'];
      const tabLabels = fixture.debugElement
        .queryAll(By.css('.mat-mdc-tab'))
        .map(tab => tab.nativeElement.textContent.trim());
      
      expect(tabLabels).toEqual(expectedLabels);
    });

    it('should have router outlet', () => {
      const outlet = fixture.debugElement.query(By.css('router-outlet'));
      expect(outlet).toBeTruthy();
    });
  });
});
