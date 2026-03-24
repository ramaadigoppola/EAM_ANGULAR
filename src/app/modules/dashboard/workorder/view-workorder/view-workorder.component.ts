import { Component } from '@angular/core';

@Component({
  selector: 'app-view-workorder',
  templateUrl: './view-workorder.component.html',
  styleUrl: './view-workorder.component.scss'
})
export class ViewWorkorderComponent {
selectedTab = 0;

onTabChange(event: any): void {
  this.selectedTab = event.index;
}
}
