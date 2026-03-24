import { Component, EventEmitter, Input, OnInit, Output, SimpleChanges, ViewChild, ViewContainerRef } from '@angular/core';
import { ClientSideRowModelModule } from "@ag-grid-community/client-side-row-model";
import { ModuleRegistry, ColDef, GridApi, GridOptions, MenuItemDef, IMenuFactory, ColumnApi } from "@ag-grid-community/core";
import { ExcelExportModule } from '@ag-grid-enterprise/excel-export';
import { RowGroupingModule } from "@ag-grid-enterprise/row-grouping";
//import { RowGroupingDisplayType } from 'ag-grid-community';
import { RowGroupComponent } from '../row-group/row-group.component';

import { ColumnsToolPanelModule } from "@ag-grid-enterprise/column-tool-panel";
import { FiltersToolPanelModule } from "@ag-grid-enterprise/filter-tool-panel";
import { MenuModule } from "@ag-grid-enterprise/menu";
import { SetFilterModule } from "@ag-grid-enterprise/set-filter";
import { RadioCellRendererComponent } from '../row-group/radio-cell-renderer.component';
import { ButtonStyleEnum } from '../ns-button/ns-button.interface';
import { LongTextToggleComponent } from '../row-group/long-text-toggle.component';
import { MatCheckboxChange } from '@angular/material/checkbox';

ModuleRegistry.registerModules([
  ClientSideRowModelModule,
  ExcelExportModule,
  RowGroupingModule,
  ColumnsToolPanelModule,
  FiltersToolPanelModule,
  MenuModule,
  SetFilterModule
]);

@Component({
  selector: 'app-common-data-grid',
  templateUrl: './common-data-grid.component.html',
  styleUrl: './common-data-grid.component.scss'
})
export class CommonDataGridComponent implements OnInit {
  gridApi!: GridApi<any>;
  columnApi!: ColumnApi;
  dataCount: number = 0;
  openSearch = false;
  selectedFilterOption: string = '1';  // Default to 'Open/In Progress'
  isChecked: boolean = true;  // Default to true

  @Input() showTitleIcons: boolean = true;
  @ViewChild('gridSearchFilter', { read: ViewContainerRef }) public input!: ViewContainerRef;

  @Input() key: string = '';
  @Input() headerName: string = '';
  @Input() gridData: any[] = [];
  @Input() columnDefinition: any[] = [];
  @Input() fileName = 'export';
  @Input() viewPortHeight: string = '';
  @Input() filterOpenComplete: boolean = false;
  @Input() showPMPlannerbtn: boolean = false;
  @Input() showToolbar = true;
  @Input() headerHeight = 46;
  @Input() showCheckbox: boolean = false;  // new input
  @Input() checkboxLabel: string = '';     // new input

  @Input() columnsToExportRaw: any[] = [];
  @Input() fieldMapping: { [key: string]: string } = {};
  @Input() autoSizeEnabled: boolean = true;
  @Input() isMeasurementViewReport = false;
  @Input() isEquipmentStatusReport = false;

  @Output() onRowSelect: EventEmitter<any> = new EventEmitter();
  @Output() gridReady: EventEmitter<any> = new EventEmitter();
  @Output() filterOptionChanged = new EventEmitter<string>();
  @Output() pmPlannerBtnClick = new EventEmitter<string>();
  @Output() rowClicked: EventEmitter<any> = new EventEmitter();
  @Output() checkboxOptionChanged = new EventEmitter<boolean>();
  

  rowSelection: "single" | "multiple" = "single";
  buttonStyle = ButtonStyleEnum;

  groupRowRendererParams: any = {
    suppressCount: true,
    innerRenderer: RowGroupComponent,
    isMeasurementViewReport: this.isMeasurementViewReport,
    isEquipmentStatusReport: this.isEquipmentStatusReport
  };

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['isMeasurementViewReport']) {
      this.groupRowRendererParams = {
        ...this.groupRowRendererParams,
        isMeasurementViewReport: this.isMeasurementViewReport,
      };
    }
    if (changes['isEquipmentStatusReport']) {
      this.groupRowRendererParams = {
        ...this.groupRowRendererParams,
        isEquipmentStatusReport: this.isEquipmentStatusReport
      };
    }
  }
  
  ngOnInit(): void {
    this.setColumnDefinitions();
  }

  getDynamicHeight() {
    if (this.viewPortHeight) {
      return { 'height': `calc(100vh - ${this.viewPortHeight})` };
    } else {
      return null;
    }
  }

  setColumnDefinitions() {
    //For future purpose
    this.columnDefinition = this.columnDefinition;
  }

  defaultColDef: ColDef = {
    flex: 1,
    sortable: true,
    resizable: true,
    filter: 'agTextColumnFilter',
    menuTabs: ['filterMenuTab', 'generalMenuTab', 'columnsMenuTab'],
    tooltipValueGetter: (params) => params.value
  };

  autoGroupColumnDef: ColDef = {
    headerName: 'Group',
    cellRenderer: 'agGroupCellRenderer',
    cellRendererParams: {
      suppressCount: true
    }
  };

  gridOptions: GridOptions = {
    groupDefaultExpanded: -1,
    groupDisplayType: 'groupRows',
    suppressRowClickSelection: true,
    suppressMenuHide: true,
    getMainMenuItems: this.getCustomMenuItems,
    rowSelection: 'single', // Single selection mode
    enableCellTextSelection: true,
    components: {
      radioCellRenderer: RadioCellRendererComponent,
      longTextToggle: LongTextToggleComponent
    },
  }

  getCustomMenuItems(params: any): (string | MenuItemDef)[] {
    const defaultItems = params.defaultItems;
    const customItems: MenuItemDef[] = [
      {
        name: 'Sort Ascending',
        action: () =>
          params.columnApi.applyColumnState({
            state: [{ colId: params.column.getColId(), sort: 'asc' }],
          }),
        icon: '<i class="custom-sort-asc"></i>', // Add custom icon
      },
      {
        name: 'Sort Descending',
        action: () =>
          params.columnApi.applyColumnState({
            state: [{ colId: params.column.getColId(), sort: 'desc' }],
          }),
        icon: '<i class="custom-sort-desc"></i>', // Add custom icon
      },
      'separator',
      ...defaultItems, // Add the default items after custom ones
    ];
    return customItems;
  }

  onBtExport() {
    const params: any = {
      fileName: this.headerName,
      sheetName: this.headerName,
      processCellCallback: (params: any) => {
        const columnsToExportRaw = this.columnsToExportRaw;
        const columnId = params.column.getColId();
        if (columnsToExportRaw.includes(columnId)) { //Long text show full date in excel
          if (this.fieldMapping && this.fieldMapping[columnId]) {
            return params.node.data[this.fieldMapping[columnId]];
          }
          return params.node.data[columnId];
        }
        return params.value;
      },
      columnKeys: this.getExportableColumns(),
    };
    this.gridApi.exportDataAsExcel(params);
  }

  getExportableColumns() {
    const allColumns = this.columnApi?.getAllGridColumns();
    return allColumns
      .filter(col => {
        const colDef: any = col.getColDef();
        return colDef.exportToExcel !== false;
      })
      .map(col => col.getColDef().field);
  }

  onGridReady(params: any) {
    this.gridApi = params.api;
    this.columnApi = params.columnApi;
    this.gridReady.emit(params);

    // Auto-size columns when the grid is ready
    setTimeout(() => {
      this.autoSizeColumns();
    }, 100);
  }

  onFirstDataRendered(params: any) {
    this.autoSizeColumns();
  }
  
  autoSizeColumns() {
    if (!this.columnApi || !this.autoSizeEnabled) return;
    const allColumnIds = this.columnApi?.getColumns()?.map((col: any) => col.getId()) || [];
    if (allColumnIds.length > 0) {
      this.columnApi.autoSizeColumns(allColumnIds);
    }
  }

  onFilterTextBoxChanged(event: any) {
    const value = event.currentTarget?.value;
    this.gridOptions.api?.setQuickFilter(value);
  }

  onSelectionChanged(event: any) {
    const selectedRows = this.gridApi.getSelectedRows();
    this.onRowSelect.emit(selectedRows);
  }

  getFocusOnSearchFilter() {
    setTimeout(() => {
      this.input.element.nativeElement.focus();
    }, 100);
  }

  onRowClick(params: any): void {
    //If any text selected the action will be blocked on row click
    if (window.getSelection()?.type !== 'Range'){
      this.rowClicked.emit(params);
    }
  }

  onFilterOptionChange(value: string) {
    this.selectedFilterOption = value; // Set the selected filter option
    this.filterOptionChanged.emit(this.selectedFilterOption); // Emit the selected option to parent
  }

  onCheckboxChange(event: MatCheckboxChange) {  // Properly typed event
    this.isChecked = event.checked;
    this.checkboxOptionChanged.emit(event.checked);
  }
  
  addPMPlannerClick(event: any){
    this.pmPlannerBtnClick.emit(event);
  }
  
}

