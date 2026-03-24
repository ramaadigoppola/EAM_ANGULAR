import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatMenuRendererComponent } from './MatMenuRendererComponent';
import { MatMenuModule, MatMenuTrigger } from '@angular/material/menu';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { By } from '@angular/platform-browser';
import { DebugElement } from '@angular/core';
import { OverlayContainer } from '@angular/cdk/overlay';

describe('MatMenuRendererComponent', () => {
  let component: MatMenuRendererComponent;
  let fixture: ComponentFixture<MatMenuRendererComponent>;

  let overlayContainer: OverlayContainer;
  let overlayContainerElement: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MatMenuRendererComponent],
      imports: [MatMenuModule, NoopAnimationsModule]
    }).compileComponents();

    fixture = TestBed.createComponent(MatMenuRendererComponent);
    overlayContainer = TestBed.inject(OverlayContainer);
    overlayContainerElement = overlayContainer.getContainerElement();
    component = fixture.componentInstance;
  });

  afterEach(() => {
    overlayContainer.ngOnDestroy();
  });

  it('should initialize and not truncate when value length <= 20', () => {
    const shortText = 'Short Text';
    component.agInit({ value: shortText });
    expect(component.fullText).toBe(shortText);
    expect(component.truncatedValue).toBe(shortText);
    expect(component.isTruncated).toBe(false);
  });

  it('should truncate and show "More" button when value length > 20', () => {
    const longText = 'This is a long text that should be truncated';
    component.agInit({ value: longText });

    expect(component.fullText).toBe(longText);
    expect(component.truncatedValue).toBe(longText.substring(0, 20) + '...');
    expect(component.isTruncated).toBe(true);

    fixture.detectChanges();

    const moreButton = fixture.debugElement.query(By.css('.more-text'));
    expect(moreButton).toBeTruthy();
    expect(moreButton.nativeElement.textContent).toContain('More');
  });

  it('should not show "More" button when value is short', () => {
    component.agInit({ value: 'Short' });
    fixture.detectChanges();

    const moreButton = fixture.debugElement.query(By.css('.more-text'));
    expect(moreButton).toBeNull();
  });

  it('should render full text inside mat-menu after opening it', async () => {
    const value = 'Full content for menu';
    component = fixture.componentInstance;
    component.agInit({ value });
    fixture.detectChanges();

    // Trigger menu open
    const triggerEl = fixture.debugElement.query(By.directive(MatMenuTrigger));
    triggerEl.nativeElement.click(); // simulates the button click

    fixture.detectChanges();
    await fixture.whenStable(); // wait for menu animation

    const menuContent = overlayContainerElement.querySelector('.menu-content span');
    expect(menuContent?.textContent).toContain(value);
  });

  it('should stop click propagation', () => {
    const mockEvent = new MouseEvent('click');
    const stopPropagationSpy = jest.spyOn(mockEvent, 'stopPropagation');

    component.onClick(mockEvent);
    expect(stopPropagationSpy).toHaveBeenCalled();
  });

  it('should return false when refresh is called', () => {
    expect(component.refresh()).toBeFalsy(); 
  });

});
