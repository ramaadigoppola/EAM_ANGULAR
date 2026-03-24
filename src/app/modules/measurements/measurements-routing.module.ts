import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ListMeasurementComponent } from './list-measurement/list-measurement.component';
import { UpdateMeasurementComponent } from './update-measurement/update-measurement.component';

const routes: Routes = [
  { path: '', component: ListMeasurementComponent},
  { path: 'update', component: UpdateMeasurementComponent}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MeasurementsRoutingModule { }
