import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ManagerWorkOrdersListComponent } from './manager-work-orders-list.component';

const routes: Routes = [{ path: '', component: ManagerWorkOrdersListComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ManagerWorkOrdersListRoutingModule { }
