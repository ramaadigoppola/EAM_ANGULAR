import { Component, HostListener, Inject } from '@angular/core';
import { MatMenuTrigger } from '@angular/material/menu';
import { ICellRendererAngularComp } from '@ag-grid-community/angular';

@Component({
  selector: 'app-mat-menu-renderer',
  template: `
    <span>
      {{ truncatedValue }}
      <button
        class="more-text"
        *ngIf="isTruncated"
        mat-button
        [matMenuTriggerFor]="menu"
      >
        More
      </button>
      <mat-menu #menu="matMenu" class="menu-content">
        <span>{{ fullText }}</span>
      </mat-menu>
    </span>
  `,
  styles: [
    `.more-text {
        color: #0000ff !important;
        text-decoration: underline;
        cursor: pointer;
        margin-top: -5px;
      }
      .menu-content {
        white-space: pre-line; /* Makes sure new lines in the text are displayed properly */
      }
    `,
  ],
})
export class MatMenuRendererComponent implements ICellRendererAngularComp {
  params: any;
  fullText: string = '';
  truncatedValue: string = '';
  isTruncated: boolean = false;
  // This helps in preventing in navigating to update/backdate at equipment status screens
  @HostListener('click', ['$event'])
  onClick(event: MouseEvent) {
    event.stopPropagation();
  }
  agInit(params: any): void {
    this.params = params;
    this.fullText = params.value;
    this.isTruncated = params.value && params.value.length > 20;
    this.truncatedValue = this.isTruncated
      ? params.value.substring(0, 20) + '...'
      : params.value;
  }

  refresh(): boolean {
    return false;
  }
}
