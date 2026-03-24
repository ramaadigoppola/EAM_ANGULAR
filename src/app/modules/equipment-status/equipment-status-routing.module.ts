import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { EquipmentStatusComponent } from './equipment-status.component';
import { EquipmentStatusUpdateComponent } from './equipment-status-update/equipment-status-update.component';

const routes: Routes = [
  { path: '', component: EquipmentStatusComponent},
  { path: 'update', component: EquipmentStatusUpdateComponent},
  { path: '**', redirectTo: '', pathMatch: 'full' }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class EquipmentStatusRoutingModule { }
