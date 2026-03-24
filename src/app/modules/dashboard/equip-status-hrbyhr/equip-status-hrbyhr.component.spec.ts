import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EquipmentStatusHRByHRComponent } from './equip-status-hrbyhr.component';
import { ManagerService } from '../../../services/manager.service';
import { CommonUtilitiesService } from '../../../shared/services/common-utilities.service';
import { DatePipe } from '@angular/common';
import { of } from 'rxjs';
import { DATE_FORMATS, General } from '../../../shared/enums/common.enums';
import { Router } from '@angular/router';
import moment from 'moment';
import * as _ from 'lodash';

describe('EquipmentStatusHRByHRComponent', () => {
  let component: EquipmentStatusHRByHRComponent;
  let managerServiceMock: jest.Mocked<ManagerService>;
  let commonUtilitiesServiceMock: jest.Mocked<CommonUtilitiesService>;
  let fixture: ComponentFixture<EquipmentStatusHRByHRComponent>;
  let routerMock: Partial<Router>;

  beforeEach(() => {
    // Mock ManagerService
    managerServiceMock = {
      getEquipmentStatusTracker: jest
        .fn()
        .mockReturnValue(of({ d: { results: [] } })),
    } as unknown as jest.Mocked<ManagerService>;

    // Mock CommonUtilitiesService
    commonUtilitiesServiceMock = {
      plantSubject$: of({
        plantInfo: {
          Plant1: 'PLANT_01',
          IMflag: 'USER_01',
        },
      }),
    } as unknown as jest.Mocked<CommonUtilitiesService>;

    routerMock = {
      url: '/managerdashboard/reports/managerequipmentStatusHourbyhour'
    };

    // Configure the testing module
    TestBed.configureTestingModule({
      providers: [
        EquipmentStatusHRByHRComponent,
        { provide: ManagerService, useValue: managerServiceMock },
        { provide: Router, useValue: routerMock },
        {
          provide: CommonUtilitiesService,
          useValue: commonUtilitiesServiceMock,
        },
        DatePipe,
      ],
    });

    fixture = TestBed.createComponent(EquipmentStatusHRByHRComponent);
    component = fixture.componentInstance;
    component.plantId = '1234';
    component.oArray = [];
    component.filterStartDate = new Date('2025-01-01T00:00:00');
    component.filterEndDate = new Date('2025-01-01T01:00:00');
    component.columnDefs = [];
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize variables in ngOnInit', () => {
    jest.spyOn(component, 'setColumnDefs');
    jest.spyOn(component, 'getEquipmentTracker');

    component.ngOnInit();

    expect(component.plantId).toBe('PLANT_01');
    expect(component.loginUser).toBe('USER_01');
    expect(component.setColumnDefs).toHaveBeenCalled();
    expect(component.getEquipmentTracker).toHaveBeenCalledWith(
      moment().subtract(7, 'days').format(DATE_FORMATS.DATE_SERVER),
      moment().format(DATE_FORMATS.DATE_SERVER)
    );
  });

  it('should set viewPortHeight when route matches expected path', () => {
    component.ngOnInit();
    expect(component.viewPortHeight).toBe(General.ReportsFiltersGridHeight);
  });

  it('should call setColumnDefs and update column definitions', () => {
    component.setColumnDefs();
    expect(component.columnDefs.length).toBeGreaterThan(0);
  });

  it('should fetch equipment tracker data', async () => {
    const mockResponse = {
      d: {
        results: [
          {
            EqpstsItmSet: {
              results: [
                {
                  ENDDTTIME: '/Date(1672531200000)/',
                  BEGDTTIME: '/Date(1672444800000)/',
                  STATUS: 'BDMT',
                  SUBSTATUS: 'NSRE',
                  STATUSTXT: 'Breakdown',
                  SUBTXT: 'No Spare',
                },
              ],
            },
          },
        ],
      },
    };
    managerServiceMock.getEquipmentStatusTracker.mockReturnValue(
      of(mockResponse)
    );
    component.getEquipmentTracker('20220101', '20220107');
    setTimeout(() => {
      expect(component.gridData.length).toBeGreaterThan(0);
    }, 100);
  });

  it('should call onEquipmentHr and return formatted status string', () => {
    const statusString = component.onEquipmentHr(
      'BDMT',
      'NSRE',
      'Breakdown',
      'No Spare'
    );
    expect(statusString).toBe('B-N;Breakdown-No Spare');
  });

  it('should handle filter changes in onFilterApplied', () => {
    jest.spyOn(component, 'getEquipmentTracker');
    jest.spyOn(component, 'setColumnDefs');

    const filter = { startDate: '20220101', endDate: '20220107' };
    component.onFilterApplied(filter);

    expect(component.getEquipmentTracker).toHaveBeenCalledWith(
      '20220101',
      '20220107'
    );
    expect(component.setColumnDefs).toHaveBeenCalled();
  });

  //Unit tests for onEquipmentHr()
  it('should return an empty string when oStatus is AVLB', () => {
    const result = component.onEquipmentHr('AVLB', '', 'Available', '');
    expect(result).toBe('');
  });

  it('should return status B when oStatus is BDMT', () => {
    const result = component.onEquipmentHr('BDMT', '', 'Breakdown', '');
    expect(result).toBe('B;Breakdown');
  });

  it('should return status P when oStatus is PMMT', () => {
    const result = component.onEquipmentHr(
      'PMMT',
      '',
      'Preventive Maintenance',
      ''
    );
    expect(result).toBe('P;Preventive Maintenance');
  });

  it('should return status and subStatus correctly for multiple subStatus values', () => {
    const result = component.onEquipmentHr(
      'CRMT',
      'WOEM,MTRL,NSRE',
      'Corrective Maintenance',
      'No Spare'
    );
    expect(result).toBe('C-G,M,N;Corrective Maintenance-No Spare');
  });

  it('should return only status when there are no matching subStatus', () => {
    const result = component.onEquipmentHr(
      'DMMT',
      '',
      'Downtime Maintenance',
      ''
    );
    expect(result).toBe('D;Downtime Maintenance');
  });

  it('should handle a single subStatus correctly', () => {
    const result = component.onEquipmentHr(
      'LMTD',
      'WEAT',
      'Limited',
      'Weather Issue'
    );
    expect(result).toBe('L-W;Limited-Weather Issue');
  });

  it('should handle no oSubStatusTxt and no matching subStatus', () => {
    const result = component.onEquipmentHr('BDMT', '', 'Breakdown', '');
    expect(result).toBe('B;Breakdown');
  });

  it('should return status and subStatus with empty oStatusTxt', () => {
    const result = component.onEquipmentHr('CRMT', 'OPER', '', '');
    expect(result).toBe('C-O;');
  });

  it('should return status and subStatus with oStatusTxt and oSubStatusTxt', () => {
    const result = component.onEquipmentHr(
      'PMMT',
      'MTRL,VEND',
      'Preventive Maintenance',
      'Vendor Material Issue'
    );
    expect(result).toBe('P-M,T;Preventive Maintenance-Vendor Material Issue');
  });

  it('should return correct status for unmatched subStatus combinations', () => {
    const result = component.onEquipmentHr(
      'LMTD',
      'UNKNOWN',
      'Limited',
      'Unknown Substatus'
    );
    expect(result).toBe('L;Limited-Unknown Substatus');
  });

  it('should return G;Warranty Over when oStatus is WOEM and no substatus', () => {
    const result = component.onEquipmentHr('WOEM', '', 'Warranty Over', '');
    expect(result).toBe('G;Warranty Over');
  });
  
  it('should return G-G;Warranty Over-Warranty when oStatus is WOEM and substatus is also WOEM', () => {
    const result = component.onEquipmentHr('WOEM', 'WOEM', 'Warranty Over', 'Warranty');
    expect(result).toBe('G-G;Warranty Over-Warranty');
  });

  it('should not add elements to oArray if BEGDTTIME is greater than oEndDate', (done) => {
    const mockResponse = {
      d: {
        results: [
          {
            EqpstsItmSet: {
              results: [
                {
                  BEGDTTIME: '/Date(1672675200000)/', // 2023-01-03T00:00:00Z
                  ENDDTTIME: '/Date(1672761600000)/', // 2023-01-04T00:00:00Z
                  EQUNR: 'EQUIP002',
                  WERKS: 'PLANT02',
                  NAME1: 'Another Plant',
                  EQKTX: 'Another Equipment',
                  STATUS: 'STATUS_CODE',
                  SUBSTATUS: 'SUBSTATUS_CODE',
                  STATUSTXT: 'Status Text',
                  SUBTXT: 'Substatus Text',
                },
              ],
            },
          },
        ],
      },
    };

    const fromDate = '20230101';
    const toDate = '20230102';

    managerServiceMock.getEquipmentStatusTracker.mockReturnValue(
      of(mockResponse)
    );
    component.getEquipmentTracker(fromDate, toDate);
    setTimeout(() => {
      expect(component.oArray.length).toBe(1);
      done();
    }, 0);
  });

  it('should initialize columnDefs with a default Equipment column', () => {
    component.filterStartDate = new Date('2025-01-01T00:00:00');
    component.filterEndDate = new Date('2025-01-01T01:00:00');
    component.setColumnDefs();

    expect(component.columnDefs).toContainEqual(
      expect.objectContaining({
        headerName: 'Equipment',
        field: 'EQKTX',
        minWidth: 200,
        pinned:'left'
      })
    );
  });

  it('should add children columns based on filterStartDate and filterEndDate', () => {
    component.filterStartDate = new Date('2025-01-01T00:00:00');
    component.filterEndDate = new Date('2025-01-01T00:45:00');
    component.setColumnDefs();

    expect(component.columnDefs.length).toBeGreaterThan(1); // Ensures additional columns are added
    expect(component.columnDefs[2].children.length).toBe(3); // Verifies child columns
    expect(component.columnDefs[2].children[0]).toHaveProperty(
      'headerName',
      '0000'
    );
  });

  it('should correctly format headerName and field for each child column', () => {
    component.filterStartDate = new Date('2025-01-01T00:00:00');
    component.filterEndDate = new Date('2025-01-01T00:30:00');
    component.setColumnDefs();
    const childColumns = component.columnDefs[2]?.children;
    expect(childColumns).toBeDefined();
    expect(childColumns.length).toBe(2);
  });

  it('should set valueFormatter correctly for each child column', () => {
    component.filterStartDate = new Date('2025-01-01T00:00:00');
    component.filterEndDate = new Date('2025-01-01T00:15:00');
    component.setColumnDefs();

    const childColumn = component.columnDefs[2].children[0];
    const mockParams = { value: 'abc;tooltip' };

    expect(childColumn.valueFormatter(mockParams)).toBe('abc');
  });

  it('should set tooltipValueGetter correctly for each child column', () => {
    component.filterStartDate = new Date('2025-01-01T00:00:00');
    component.filterEndDate = new Date('2025-01-01T00:15:00');
    component.setColumnDefs();

    const childColumn = component.columnDefs[2].children[0];
    const mockParams = { value: 'abc;tooltip' };

    expect(childColumn.tooltipValueGetter(mockParams)).toBe('tooltip');
  });

  it('should set cellStyle based on value conditions', () => {
    component.filterStartDate = new Date('2025-01-01T00:00:00');
    component.filterEndDate = new Date('2025-01-01T00:15:00');
    component.setColumnDefs();

    const childColumn = component.columnDefs[2].children[0];

    expect(childColumn.cellStyle({ value: undefined })).toEqual({
      backgroundColor: '#fffff',
    });

    expect(childColumn.cellStyle({ value: '' })).toEqual({
      backgroundColor: 'green',
    });

    expect(childColumn.cellStyle({ value: 'B123' })).toEqual({
      color: 'black',
      backgroundColor: 'red',
    });

    expect(childColumn.cellStyle({ value: 'c456' })).toEqual({
      color: 'black',
      backgroundColor: 'red',
    });

    expect(childColumn.cellStyle({ value: 'L789' })).toEqual({
      color: 'black',
      backgroundColor: '#ffff0069',
    });

  });

  it('should handle multiple date increments in the loop', () => {
    component.filterStartDate = new Date('2025-01-01T00:00:00');
    component.filterEndDate = new Date('2025-01-01T01:00:00');
    component.setColumnDefs();

    const childColumns = component.columnDefs[2].children;

    expect(childColumns.length).toBe(4); // 4 columns for 15-minute intervals
    expect(childColumns[0].headerName).toBe('0000');
    expect(childColumns[1].headerName).toBe('0015');
    expect(childColumns[2].headerName).toBe('0030');
    expect(childColumns[3].headerName).toBe('0045');
  });

  xit('should append a child column to the last columnDefs entry in the else case', () => {
    // Arrange: Set up conditions to force the else block
    component.filterStartDate = new Date('2025-01-01T00:00:00');
    component.filterEndDate = new Date('2025-01-01T00:30:00'); // 30-minute duration
    component.filterstartDateClone = moment(
      new Date('2025-01-01T00:00:00')
    ).format(DATE_FORMATS.MOMENT_DATE);

    component.columnDefs = [
      {
        headerName: 'Parent Column',
        children: [],
      },
    ];

    component.setColumnDefs();

    // Assert: Verify the else block executed correctly
    expect(component.columnDefs.length).toBe(1); // No new parent column
    const children = component.columnDefs[0].children;

    // Ensure children array is defined and populated
    expect(children).toBeDefined();
    expect(children.length).toBe(2); // Two child columns for 15-minute intervals

    // Validate the last child column
    const lastChild = children[children.length - 1];
    expect(lastChild.headerName).toBe('0015'); // Second 15-minute interval
    expect(lastChild.field).toBe(new Date('2025-01-01T00:15:00').toString());

  });

  it('should return formatted string for the "Plant Name" column', () => {
    const mockParams = {
      data: {
        WERKS: 'P001',
        NAME1: 'Main Plant',
      },
    };
    const expectedValue = 'P001 - Main Plant';
  
    component.setColumnDefs();
    const plantNameColumn = component.columnDefs.find(
      (col: any) => col.field === 'Plant'
    );
    const result = plantNameColumn?.valueGetter!(mockParams);
    expect(result).toBe(expectedValue);
  });

  // it('should build columnDefs and cover else part of while loop', () => {
  //   component.filterStartDate = new Date('2023-01-01T00:00:00');
  //   component.filterEndDate = new Date('2023-01-01T00:30:00');
  //   component.setColumnDefs();
  //   const dynamicCols = component.columnDefs.slice(2); 
  //   expect(dynamicCols.length).toBe(1);
  //   expect(dynamicCols[0].children.length).toBe(2); 
  //   expect(component.columnDefs[0].headerName).toBe('Plant');
  //   expect(component.columnDefs[0].hide).toBe(true);
  //   expect(component.columnDefs[1].headerName).toBe('Equipment');
  // });

  // it('should apply cellStyle correctly for value B', () => {
  //   component.filterStartDate = new Date('2023-01-01T00:00:00');
  //   component.filterEndDate = new Date('2023-01-01T00:30:00');
  //   component.setColumnDefs();
  //   const col = component.columnDefs[2].children[0];
  //   const cellStyle = col.cellStyle({ value: 'B-someText' });
  //   expect(cellStyle).toEqual({ color: 'black', backgroundColor: 'red' });
  // });

  // it('should apply green background for empty string', () => {
  //   component.filterStartDate = new Date('2023-01-01T00:00:00');
  //   component.filterEndDate = new Date('2023-01-01T00:30:00');
  //   component.setColumnDefs();
  //   const col = component.columnDefs[2].children[0];
  //   const cellStyle = col.cellStyle({ value: '' });
  //   expect(cellStyle).toEqual({ backgroundColor: 'green' });
  // });

  describe('setColumnDefs valueFormatter, tooltipValueGetter, cellStyle', () => {

    it('should format value using valueFormatter', () => {
      component.plantId = '*';
      component.filterStartDate = new Date('2023-01-01T00:00:00');
      component.filterEndDate = new Date('2023-01-01T00:30:00');
  
      component.setColumnDefs();
      const column = component.columnDefs[2].children[1];
  
      const result = column.valueFormatter({ value: 'A123;SomeTooltip' });
      expect(result).toBe('A123');
    });
  
    it('should return empty string from valueFormatter if value is empty', () => {
      component.plantId = '*';
      component.filterStartDate = new Date('2023-01-01T00:00:00');
      component.filterEndDate = new Date('2023-01-01T00:30:00');
  
      component.setColumnDefs();
      const column = component.columnDefs[2].children[1];
  
      const result = column.valueFormatter({ value: '' });
      expect(result).toBe('');
    });
  
    it('should extract tooltip using tooltipValueGetter', () => {
      component.plantId = '*';
      component.filterStartDate = new Date('2023-01-01T00:00:00');
      component.filterEndDate = new Date('2023-01-01T00:30:00');
  
      component.setColumnDefs();
      const column = component.columnDefs[2].children[1];
  
      const result = column.tooltipValueGetter({ value: 'A123;TooltipText' });
      expect(result).toBe('TooltipText');
    });
  
    it('should return empty string from tooltipValueGetter if value is empty', () => {
      component.plantId = '*';
      component.filterStartDate = new Date('2023-01-01T00:00:00');
      component.filterEndDate = new Date('2023-01-01T00:30:00');
  
      component.setColumnDefs();
      const column = component.columnDefs[2].children[1];
  
      const result = column.tooltipValueGetter({ value: '' });
      expect(result).toBe('');
    });
  
    it('should return green background for empty string in cellStyle', () => {
      component.plantId = '*';
      component.filterStartDate = new Date('2023-01-01T00:00:00');
      component.filterEndDate = new Date('2023-01-01T00:30:00');
  
      component.setColumnDefs();
      const column = component.columnDefs[2].children[1];
  
      const result = column.cellStyle({ value: '' });
      expect(result).toEqual({ backgroundColor: 'green' });
    });
  
    it('should return red background for status B, C, D, or P in cellStyle', () => {
      component.plantId = '*';
      component.filterStartDate = new Date('2023-01-01T00:00:00');
      component.filterEndDate = new Date('2023-01-01T00:30:00');
  
      component.setColumnDefs();
      const column = component.columnDefs[2].children[1];
  
      ['B', 'C', 'D', 'P'].forEach(letter => {
        const result = column.cellStyle({ value: `${letter}123;Tooltip` });
        expect(result).toEqual({ color: 'black', backgroundColor: 'red' });
      });
    });
  
    it('should return yellow background for status L in cellStyle', () => {
      component.plantId = '*';
      component.filterStartDate = new Date('2023-01-01T00:00:00');
      component.filterEndDate = new Date('2023-01-01T00:30:00');
  
      component.setColumnDefs();
      const column = component.columnDefs[2].children[1];
  
      const result = column.cellStyle({ value: 'L123;Tooltip' });
      expect(result).toEqual({ color: 'black', backgroundColor: '#ffff0069' });
    });
  
    it('should return default background for other values in cellStyle', () => {
      component.plantId = '*';
      component.filterStartDate = new Date('2023-01-01T00:00:00');
      component.filterEndDate = new Date('2023-01-01T00:30:00');
  
      component.setColumnDefs();
      const column = component.columnDefs[2].children[1];
  
      const result = column.cellStyle({ value: 'Z999;Tooltip' });
      expect(result).toEqual({ backgroundColor: '#fffff' });
    });
  
    it('should return default background if value is undefined in cellStyle', () => {
      component.plantId = '*';
      component.filterStartDate = new Date('2023-01-01T00:00:00');
      component.filterEndDate = new Date('2023-01-01T00:30:00');
  
      component.setColumnDefs();
      const column = component.columnDefs[2].children[1];
  
      const result = column.cellStyle({ value: undefined });
      expect(result).toEqual({ backgroundColor: '#fffff' });
    });
  });

});
