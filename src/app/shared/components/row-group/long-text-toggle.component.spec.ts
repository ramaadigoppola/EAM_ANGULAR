import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LongTextToggleComponent } from './long-text-toggle.component';
import { By } from '@angular/platform-browser';
import { MatTooltip, MatTooltipModule } from '@angular/material/tooltip';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

describe('LongTextToggleComponent', () => {
  let component: LongTextToggleComponent;
  let fixture: ComponentFixture<LongTextToggleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [LongTextToggleComponent],
      imports: [MatTooltipModule, NoopAnimationsModule],
    }).compileComponents();

    fixture = TestBed.createComponent(LongTextToggleComponent);
    component = fixture.componentInstance;
  });

  it('should initialize agInit with correct values', () => {
    const params = { value: 'This is a long text for testing' };
    component.agInit(params);

    expect(component.value).toBe(params.value);
    expect(component.showFullText).toBe(true);
    expect(component.truncatedText).toBe('This is a long text ...');
  });

  it('should render truncated text if value length exceeds 20', () => {
    component.value = 'This is a long text for testing';
    component.agInit({ value: component.value });
    fixture.detectChanges();

    const textSpan = fixture.debugElement.query(By.css('span')).nativeElement;
    expect(textSpan.textContent).toBe('This is a long text ...');
  });

  it('should render "More" button with tooltip', () => {
    component.value = 'This is a long text for testing';
    component.agInit({ value: component.value });
    fixture.detectChanges();
  
    const button = fixture.debugElement.query(By.css('button'));
    expect(button).toBeTruthy(); // Ensure the button is rendered
  
    const tooltipDirective = button.injector.get(MatTooltip);
    expect(tooltipDirective.message).toBe(component.value);
  });

  it('should toggle popover on toggleText call', () => {
    const popover = document.createElement('div');
    popover.id = 'popover';
    popover.style.display = 'none'; // Initial display style
    document.body.appendChild(popover);
  
    component.toggleText(); // First call
    expect(popover.style.display).toBe('block'); // Should now be visible
  
    component.toggleText(); // Second call
    expect(popover.style.display).toBe('none'); // Should now be hidden
  
    document.body.removeChild(popover);
  });

  it('should set value to empty string when params.value is null', () => {
    const params = { value: null };
    component.agInit(params);
    expect(component.value).toBe('');
    expect(component.showFullText).toBe(false);
    expect(component.truncatedText).toBe('');
  });
  
});
