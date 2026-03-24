import { Component } from '@angular/core';

@Component({
  selector: 'app-longtext-toggle',
  template: `
    <div>
      <span *ngIf="showFullText">{{ truncatedText }}</span>
      <!-- <span *ngIf="!showFullText">{{ value }}</span> -->

      <!-- <a *ngIf="showFullText" (click)="toggleText()" matToolTip = >More</a> -->
      <button *ngIf="showFullText"
        mat-raised-button
        matTooltip="{{ value }}"
        aria-label="longText value">
        More
      </button>
    </div>
  `,
  styles: [
    `
      div {
        display: flex;
        align-items: center;
        gap: 8px;
      }

      button {
        background: none;
        color: #0000ff;
        outline: none;
        padding: 0;
        text-decoration: none;
        background-color: transparent;
        border: none;
        box-shadow: none;
      }
    `,
  ],
})
export class LongTextToggleComponent {
  public value: string = '';
  public truncatedText: string = '';
  public showFullText: boolean = false;
  public showPopOver: boolean = false;

  // Called when the cell is initialized
  agInit(params: any): void {
    this.value = params.value || '';
    this.showFullText = this.value.length > 20 ? true : false;
    this.truncatedText =
      this.value.substring(0, 20) + (this.value.length > 20 ? '...' : '');
  }

  toggleText(): void {
    this.showPopOver = true;
    let popover: any = document.getElementById('popover');
    // Toggle the popover's display style
    if (popover.style.display === 'block') {
      popover.style.display = 'none';
    } else {
      popover.style.display = 'block';
    }
  }
}
