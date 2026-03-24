import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { InspectionWorkOrdersComponent } from './inspection-work-orders.component';

const routes: Routes = [
  {path: '', component: InspectionWorkOrdersComponent}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class InspectionWORoutingModule { }
