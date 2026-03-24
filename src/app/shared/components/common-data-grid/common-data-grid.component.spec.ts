import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CommonDataGridComponent } from './common-data-grid.component';
import { CUSTOM_ELEMENTS_SCHEMA, EventEmitter, SimpleChange, SimpleChanges, ViewContainerRef } from '@angular/core';
import { Column, ColumnApi, GridApi, MenuItemDef } from '@ag-grid-community/core';
import { MatCheckboxChange } from '@angular/material/checkbox';

describe('CommonDataGridComponent', () => {
  let component: CommonDataGridComponent;
  let fixture: ComponentFixture<CommonDataGridComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CommonDataGridComponent],
      providers: [ViewContainerRef],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(CommonDataGridComponent);
    component = fixture.componentInstance;

    component.gridApi = {
      exportDataAsExcel: jest.fn(),
    } as unknown as GridApi;

    fixture.detectChanges();
  });

  beforeEach(() => {
    component.columnApi = {
      getColumns: jest
        .fn()
        .mockReturnValue([{ getId: () => 'col1' }, { getId: () => 'col2' }]),
      autoSizeColumns: jest.fn(),
    } as any;

    component.checkboxOptionChanged = new EventEmitter<boolean>();

    //Excel Mock properties
    component.headerName = 'Test Header';
    component.columnsToExportRaw = ['col1', 'col2'];
    component.fieldMapping = {
      col1: 'mappedCol1',
    };

    // Mock gridApi
    component.gridApi = {
      exportDataAsExcel: jest.fn(),
    } as Partial<GridApi> as GridApi;

    // Mock columnApi and getAllGridColumns
    const mockCol = (field: string, exportToExcel = true): Partial<Column> => ({
      getColDef: () => ({
        field,
        exportToExcel,
      }),
      getColId: () => field,
    });

    component.columnApi = {
      getAllGridColumns: jest.fn(() => [
        mockCol('col1'),
        mockCol('col2'),
        mockCol('col3', false),
      ]) as unknown as Column[],
    } as unknown as Partial<ColumnApi> as ColumnApi;
  });

  afterEach(() => {
    jest.clearAllTimers();
    jest.useRealTimers();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with default values', () => {
    expect(component.dataCount).toBe(0);
    expect(component.openSearch).toBe(false);
    expect(component.selectedFilterOption).toBe('1');
    expect(component.rowSelection).toBe('single');
  });

  it('should emit gridReady on grid initialization', () => {
    const gridReadySpy = jest.spyOn(component.gridReady, 'emit');
    const mockParams = { api: {}, columnApi: {} };

    component.onGridReady(mockParams);

    expect(gridReadySpy).toHaveBeenCalledWith(mockParams);
    expect(component.gridApi).toBe(mockParams.api);
  });

  it('should emit onRowSelect with selected rows', () => {
    const onRowSelectSpy = jest.spyOn(component.onRowSelect, 'emit');
    const mockSelectedRows = [{ id: 1 }, { id: 2 }];
    component.gridApi = {
      getSelectedRows: jest.fn().mockReturnValue(mockSelectedRows),
    } as any;

    component.onSelectionChanged({});

    expect(onRowSelectSpy).toHaveBeenCalledWith(mockSelectedRows);
  });

  it('should set quick filter text when filter box changes', () => {
    const mockEvent = { currentTarget: { value: 'test' } };
    const setQuickFilterSpy = jest.fn();
    component.gridOptions.api = { setQuickFilter: setQuickFilterSpy } as any;

    component.onFilterTextBoxChanged(mockEvent);

    expect(setQuickFilterSpy).toHaveBeenCalledWith('test');
  });

  // it('should call exportDataAsExcel with correct parameters', () => {
  //   component.headerName = 'TestHeader';
  //   component.columnsToExportRaw = ['col1', 'col2'];
  //   component.fieldMapping = { col1: 'mappedCol1' };

  //   component.onBtExport();

  //   expect(component.gridApi?.exportDataAsExcel).toHaveBeenCalledWith(
  //     expect.objectContaining({
  //       fileName: 'TestHeader',
  //       sheetName: 'TestHeader',
  //       processCellCallback: expect.any(Function),
  //     })
  //   );
  // });

  it('should emit rowClicked when a row is clicked', () => {
    const rowClickedSpy = jest.spyOn(component.rowClicked, 'emit');
    const mockParams = { data: { id: 1 } };

    component.onRowClick(mockParams);

    expect(rowClickedSpy).toHaveBeenCalledWith(mockParams);
  });

  it('should emit filterOptionChanged when filter option changes', () => {
    const filterOptionChangedSpy = jest.spyOn(
      component.filterOptionChanged,
      'emit'
    );

    component.onFilterOptionChange('2');

    expect(component.selectedFilterOption).toBe('2');
    expect(filterOptionChangedSpy).toHaveBeenCalledWith('2');
  });

  it('should return dynamic height when viewPortHeight is set', () => {
    component.viewPortHeight = '100px';
    const result = component.getDynamicHeight();

    expect(result).toEqual({ height: 'calc(100vh - 100px)' });
  });

  it('should return null when viewPortHeight is not set', () => {
    component.viewPortHeight = '';
    const result = component.getDynamicHeight();

    expect(result).toBeNull();
  });

  it('should return custom menu items including default items', () => {
    const mockParams = {
      defaultItems: ['Copy', 'Paste'], // Example default items
      column: {
        getColId: jest.fn().mockReturnValue('testColumn'),
      },
      columnApi: {
        applyColumnState: jest.fn(),
      },
    };

    const result: any = component.getCustomMenuItems(mockParams);

    // Validate custom items
    expect(result[0].name).toBe('Sort Ascending');
    expect(typeof result[0].action).toBe('function');
    expect(result[1].name).toBe('Sort Descending');
    expect(typeof result[1].action).toBe('function');

    // Validate separator and default items
    expect(result[2]).toBe('separator');
    expect(result.slice(3)).toEqual(mockParams.defaultItems);

    // Test action functionality with safety check
    const sortAscAction = (result[0] as MenuItemDef).action;
    if (sortAscAction) {
      sortAscAction();
      expect(mockParams.columnApi.applyColumnState).toHaveBeenCalledWith({
        state: [{ colId: 'testColumn', sort: 'asc' }],
      });
    } else {
      fail('Sort Ascending action is undefined');
    }
  });

  it('should update isChecked and emit value on checkbox change', () => {
    const mockEvent: MatCheckboxChange = { checked: true } as MatCheckboxChange;
    const emitSpy = jest.spyOn(component.checkboxOptionChanged, 'emit');
    component.onCheckboxChange(mockEvent);
    expect(component.isChecked).toBe(true);
    expect(emitSpy).toHaveBeenCalledWith(true);
  });

  it('should emit event when addPMPlannerClick is called', () => {
    component.pmPlannerBtnClick = new EventEmitter<any>();
    const emitSpy = jest.spyOn(component.pmPlannerBtnClick, 'emit');
    const fakeEvent = { someData: 123 };
    component.addPMPlannerClick(fakeEvent);
    expect(emitSpy).toHaveBeenCalledWith(fakeEvent);
  });

  it('should call exportDataAsExcel with correct parameters', () => {
    const fakeColumn = { getColId: () => 'col1' };
    const fakeNode = {
      data: { mappedCol1: 'Mapped Value', col1: 'Raw Value' },
    };

    component.onBtExport();

    const exportParams = (component.gridApi.exportDataAsExcel as jest.Mock).mock
      .calls[0][0];

    expect(exportParams.fileName).toBe('Test Header');
    expect(exportParams.sheetName).toBe('Test Header');

    expect(exportParams.columnKeys).toEqual(['col1', 'col2']);

    const processedValue = exportParams.processCellCallback({
      column: fakeColumn,
      node: fakeNode,
      value: 'Original',
    });

    expect(processedValue).toBe('Mapped Value');
  });

  it('should return value if column is not in columnsToExportRaw', () => {
    const fakeColumn = { getColId: () => 'colX' };
    const fakeNode = { data: { colX: 'Some Value' } };

    component.onBtExport();

    const exportParams = (component.gridApi.exportDataAsExcel as jest.Mock).mock
      .calls[0][0];
    const result = exportParams.processCellCallback({
      column: fakeColumn,
      node: fakeNode,
      value: 'Fallback',
    });

    expect(result).toBe('Fallback');
  });

  it('should call autoSizeColumns when onFirstDataRendered is triggered', () => {
    const mockColumn1 = { getId: jest.fn().mockReturnValue('col1') };
    const mockColumn2 = { getId: jest.fn().mockReturnValue('col2') };
    const mockGetColumns = jest
      .fn()
      .mockReturnValue([mockColumn1, mockColumn2]);
    const mockAutoSizeColumns = jest.fn();

    component.columnApi = {
      getColumns: mockGetColumns,
      autoSizeColumns: mockAutoSizeColumns,
    } as any;

    component.autoSizeEnabled = true;

    const autoSizeSpy = jest.spyOn(component, 'autoSizeColumns');
    const mockParams = {};
    component.onFirstDataRendered(mockParams);
    expect(autoSizeSpy).toHaveBeenCalled();
    expect(mockGetColumns).toHaveBeenCalled();
    expect(mockAutoSizeColumns).toHaveBeenCalledWith(['col1', 'col2']);
  });

  it('should call columnApi.autoSizeColumns with all column IDs when enabled', () => {
    const mockColumn1 = { getId: jest.fn().mockReturnValue('col1') };
    const mockColumn2 = { getId: jest.fn().mockReturnValue('col2') };
    const mockGetColumns = jest
      .fn()
      .mockReturnValue([mockColumn1, mockColumn2]);
    const mockAutoSizeColumns = jest.fn();

    component.columnApi = {
      getColumns: mockGetColumns,
      autoSizeColumns: mockAutoSizeColumns,
    } as any;

    component.autoSizeEnabled = true;
    component.autoSizeColumns();
    expect(mockGetColumns).toHaveBeenCalled();
    expect(mockAutoSizeColumns).toHaveBeenCalledWith(['col1', 'col2']);
  });

  it('should not call autoSizeColumns if autoSizeEnabled is false', () => {
    const mockAutoSizeColumns = jest.fn();
    component.columnApi = {
      autoSizeColumns: mockAutoSizeColumns,
      getColumns: jest.fn(),
    } as any;

    component.autoSizeEnabled = false;
    component.autoSizeColumns();
    expect(mockAutoSizeColumns).not.toHaveBeenCalled();
  });

  //ngOnChanges
  it('should update groupRowRendererParams when isMeasurementViewReport changes', () => {
    component.groupRowRendererParams = { dummyKey: 'dummyValue' };
    component.isMeasurementViewReport = true;

    const changes: SimpleChanges = {
      isMeasurementViewReport: new SimpleChange(false, true, false),
    };
    component.ngOnChanges(changes);
    expect(component.groupRowRendererParams).toEqual({
      dummyKey: 'dummyValue',
      isMeasurementViewReport: true,
    });
  });

  it('should update groupRowRendererParams when isEquipmentStatusReport changes', () => {
    component.groupRowRendererParams = { dummyKey: 'dummyValue' };
    component.isEquipmentStatusReport = true;

    const changes: SimpleChanges = {
      isEquipmentStatusReport: new SimpleChange(false, true, false),
    };

    component.ngOnChanges(changes);
    expect(component.groupRowRendererParams).toEqual({
      dummyKey: 'dummyValue',
      isEquipmentStatusReport: true,
    });

  });

  it('should update both isMeasurementViewReport and isEquipmentStatusReport if both change', () => {
    component.groupRowRendererParams = { dummyKey: 'dummyValue' };
    component.isMeasurementViewReport = true;
    component.isEquipmentStatusReport = false;

    const changes: SimpleChanges = {
      isMeasurementViewReport: new SimpleChange(false, true, false),
      isEquipmentStatusReport: new SimpleChange(true, false, false),
    };

    component.ngOnChanges(changes);

    expect(component.groupRowRendererParams).toEqual({
      dummyKey: 'dummyValue',
      isMeasurementViewReport: true,
      isEquipmentStatusReport: false,
    });
  });

  it('should not update groupRowRendererParams if no relevant changes', () => {
    const initialParams = { dummyKey: 'dummyValue' };
    component.groupRowRendererParams = { ...initialParams };

    const changes: SimpleChanges = {
      someOtherInput: new SimpleChange('old', 'new', false),
    };
    component.ngOnChanges(changes);
    expect(component.groupRowRendererParams).toEqual(initialParams);
  });

});
