//Crated By: KTN8W (Bandaru)
//https://nscorp.atlassian.net/browse/EFEINT2-1417 - 09/27/2024
//Implementation of resuable component - button control

import { Component, EventEmitter, Input, Output, ViewEncapsulation } from '@angular/core';
import { ButtonStyleEnum } from './ns-button.interface';

@Component({
  selector: 'ns-button',
  templateUrl: './ns-button.component.html',
  styleUrl: './ns-button.component.scss',
  encapsulation: ViewEncapsulation.None
})
export class NsButtonComponent {
  @Input() name!: string;
  @Input() buttonStyle: ButtonStyleEnum = ButtonStyleEnum.ACCENT;
  @Input() disabled: boolean = false;
  @Input() click?: () => void;
  @Input() customBtnDashboard: boolean = false;

  @Output() buttonClick: EventEmitter<any> = new EventEmitter();


  constructor() {
    // This is intentional
  }

  ngOnInit() {
    // This is intentional
  }

  onClick() {
    if (this.click) {
      this.click();
    }
    this.buttonClick.emit();
  }
}
