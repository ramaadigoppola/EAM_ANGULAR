import { Component } from '@angular/core';
import { ICellRendererAngularComp } from "@ag-grid-community/angular";

@Component({
  selector: 'app-row-group',
  standalone: true,
  template: `<div>{{plantName}} - {{plantData}}</div>`
})
export class RowGroupComponent implements ICellRendererAngularComp {

  plantData: any;
  plantName: any;

  agInit(params: any): void {
    const firstLeafData = params.node.allLeafChildren?.[0]?.data;

    if (params.isEquipmentStatusReport) {
      this.plantName = firstLeafData?.WERKS;
      this.plantData = firstLeafData?.NAME1;
    
    } else if (params.isMeasurementViewReport) {
      this.plantName = firstLeafData?.Plant;
      this.plantData = firstLeafData?.Name1;
    
    } else {
      this.plantName = params.node?.key;
      const header = firstLeafData?.header;
    
      this.plantData = header
        ? `Round1: ${parseInt(header.Round1)}, Round2: ${parseInt(header.Round2)}, LYRound1: ${parseInt(header.LYRound1)}, LYRound2: ${parseInt(header.LYRound2)}`
        : 'No round data available';
    }
  }

  refresh(): boolean {
    return false;
  }

}
