import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { EquipmentStatusHRByHRRoutingModule } from './equip-status-hrbyhr-routing.module';
import { EquipmentStatusHRByHRComponent } from './equip-status-hrbyhr.component';
import { SharedModule } from '../../../shared/shared.module';


@NgModule({
  declarations: [
    EquipmentStatusHRByHRComponent
  ],
  imports: [
    CommonModule,
    SharedModule,
    EquipmentStatusHRByHRRoutingModule
  ]
})
export class EquipmentStatusHRByHRModule { }
