export class ColumnDef {
    headerName!: string;      
    field!: string;           
    minWidth?: number;  
    valueGetter?: (params: any) => any;
    cellClass?: string;
    headerClass?: string;
    cellRenderer?: (params: any) => any;
    cellStyle?: any;
  }