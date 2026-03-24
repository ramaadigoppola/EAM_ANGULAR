import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RowGroupComponent } from './row-group.component';

describe('RowGroupComponent', () => {
  let component: RowGroupComponent;
  let fixture: ComponentFixture<RowGroupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RowGroupComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(RowGroupComponent);
    component = fixture.componentInstance;
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize for isEquipmentStatusReport', () => {
    const params = {
      isEquipmentStatusReport: true,
      node: {
        allLeafChildren: [
          {
            data: {
              WERKS: '1000',
              NAME1: 'Plant X',
            },
          },
        ],
      },
    };

    component.agInit(params);

    expect(component.plantName).toBe('1000');
    expect(component.plantData).toBe('Plant X');
  });

  it('should initialize for isMeasurementViewReport', () => {
    const params = {
      isMeasurementViewReport: true,
      node: {
        allLeafChildren: [
          {
            data: {
              Plant: '2000',
              Name1: 'Plant Y',
            },
          },
        ],
      },
    };

    component.agInit(params);

    expect(component.plantName).toBe('2000');
    expect(component.plantData).toBe('Plant Y');
  });

  it('should initialize default (non-report) case with header data', () => {
    const params = {
      node: {
        key: 'Plant A',
        allLeafChildren: [
          {
            data: {
              header: {
                Round1: '10',
                Round2: '20',
                LYRound1: '5',
                LYRound2: '15',
              },
            },
          },
        ],
      },
    };

    component.agInit(params);

    expect(component.plantName).toBe('Plant A');
    expect(component.plantData).toBe('Round1: 10, Round2: 20, LYRound1: 5, LYRound2: 15');
  });

  it('should handle missing header fields gracefully', () => {
    const params = {
      node: {
        key: 'Plant B',
        allLeafChildren: [
          {
            data: {
              header: {
                Round1: null,
                Round2: undefined,
                LYRound1: '0',
                LYRound2: '1',
              },
            },
          },
        ],
      },
    };

    component.agInit(params);

    expect(component.plantName).toBe('Plant B');
    expect(component.plantData).toBe('Round1: NaN, Round2: NaN, LYRound1: 0, LYRound2: 1');
  });

  it('should show "No round data available" if header is missing', () => {
    const params = {
      node: {
        key: 'Plant C',
        allLeafChildren: [
          {
            data: {}, // header missing
          },
        ],
      },
    };

    component.agInit(params);

    expect(component.plantName).toBe('Plant C');
    expect(component.plantData).toBe('No round data available');
  });

  it('should return false when refresh is called', () => {
    const result = component.refresh();
    expect(result).toBe(false);
  });
});
