import { TestBed, ComponentFixture } from '@angular/core/testing';
import { MessageDialogComponent } from './message-dialog.component';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { NO_ERRORS_SCHEMA } from '@angular/core';

describe('MessageDialogComponent', () => {
  let component: MessageDialogComponent;
  let fixture: ComponentFixture<MessageDialogComponent>;
  let mockDialogRef: jest.Mocked<MatDialogRef<MessageDialogComponent>>;
  let mockData: any;

  beforeEach(async () => {
    mockDialogRef = {
      close: jest.fn(),
    } as unknown as jest.Mocked<MatDialogRef<MessageDialogComponent>>;

    mockData = { content: 'Test Content', title: 'Test Title' };

    await TestBed.configureTestingModule({
      declarations: [MessageDialogComponent],
      providers: [
        { provide: MatDialogRef, useValue: mockDialogRef },
        { provide: MAT_DIALOG_DATA, useValue: mockData },
      ],
      schemas: [NO_ERRORS_SCHEMA], // Ignore unknown elements in the template
    }).compileComponents();

    fixture = TestBed.createComponent(MessageDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges(); // Trigger Angular's change detection
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with injected data', () => {
    expect(component.data).toEqual(mockData);
  });

  it('should close the dialog after 5 seconds', () => {
    jest.useFakeTimers(); // Mock timers

    component.ngOnInit();

    // Ensure close is not called immediately
    expect(mockDialogRef.close).not.toHaveBeenCalled();

    // Advance time by 5000ms
    jest.advanceTimersByTime(5000);

    // Verify the dialog is closed
    expect(mockDialogRef.close).toHaveBeenCalledTimes(1);

    jest.useRealTimers(); // Restore real timers
  });

  it('should allow setting @Input() properties', () => {
    component.title = 'Custom Title';
    component.content = 'Custom Content';

    fixture.detectChanges();

    expect(component.title).toBe('Custom Title');
    expect(component.content).toBe('Custom Content');
  });
});
