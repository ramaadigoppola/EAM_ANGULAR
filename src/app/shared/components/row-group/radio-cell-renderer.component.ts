import { Component } from '@angular/core';
import { ICellRendererAngularComp } from '@ag-grid-community/angular';

@Component({
  selector: 'app-radio-cell-renderer',
  template: `
    <mat-radio-button
      (click)="onRadioClicked($event)"
      [checked]="params?.node?.isSelected()">
    </mat-radio-button>
  `,
  styles: [`
    .mat-radio-button {
        margin: 0;
        padding: 0;
      }
    `,],
})
export class RadioCellRendererComponent implements ICellRendererAngularComp {
  params: any;
  selectedRow: number | null = null;

  agInit(params: any): void {
    this.params = params;
  }

  onRadioClicked(event: any): void {
    this.params?.node?.setSelected(true);
    this.params?.onClick(event, this.params.data);
  }

  refresh(params: any): boolean {
    this.params = params;
    return true;
  }
}
