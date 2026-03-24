import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { MeasurementsRoutingModule } from './measurements-routing.module';
import { SharedModule } from '../../shared/shared.module';
import { ListMeasurementComponent } from './list-measurement/list-measurement.component';
import { UpdateMeasurementComponent } from './update-measurement/update-measurement.component';


@NgModule({
  declarations: [
    ListMeasurementComponent,
    UpdateMeasurementComponent
  ],
  imports: [
    CommonModule,
    SharedModule,
    MeasurementsRoutingModule
  ]
})
export class MeasurementsModule { }
