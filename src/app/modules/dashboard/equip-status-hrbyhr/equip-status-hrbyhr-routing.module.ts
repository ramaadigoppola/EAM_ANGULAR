import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { EquipmentStatusHRByHRComponent } from './equip-status-hrbyhr.component';

const routes: Routes = [
  { path: '', component: EquipmentStatusHRByHRComponent}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class EquipmentStatusHRByHRRoutingModule { }
